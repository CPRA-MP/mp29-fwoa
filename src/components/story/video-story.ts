import { animate, scrollInfo } from "motion";
import { RESTING_BOTTOM_OFFSET_PX } from "./constants";

/** How quickly the video's playhead catches up to the scroll position, in
 * seconds (time constant of an exponential ease). Stands in for GSAP's
 * `scrub: 0.5`: ~98% caught up after 4x this. */
const SCRUB_TAU_S = 0.12;

/** Don't issue a seek for a change smaller than this (seconds). */
const MIN_SEEK_S = 0.005;

/** How long the ▲/▼ buttons take to scroll to the neighboring card. The same
 * in both directions and every browser, unlike `behavior: "smooth"`. */
const STEP_SCROLL_S = 1.1;

type Label = { el: HTMLElement; start: number; end: number; pan: boolean };

function setUpStory(root: HTMLElement) {
  const video = root.querySelector("video")!;
  const fps = Number(root.dataset.fps ?? 10);
  const labels: Label[] = [
    ...root.querySelectorAll<HTMLElement>("[data-story-label]"),
  ].map((el) => ({
    el,
    start: Number(el.dataset.startFrame),
    end: Number(el.dataset.endFrame),
    pan: el.dataset.pan != null,
  }));

  // ---- Labels -------------------------------------------------------------

  function updateLabels(time: number) {
    const frame = time * fps;
    for (const label of labels) {
      label.el.style.display =
        frame >= label.start && frame < label.end ? "" : "none";
    }
  }

  // ---- Centering + first page sizing -------------------------------------

  // The video is wider than the viewport on portrait screens; center it.
  const centerVideo = () => {
    video.style.marginLeft = `${(window.innerWidth - video.offsetWidth) / 2}px`;
  };

  // The `first` page's sticky wrapper is sized so the card, centered in the
  // window below the navbar, starts scrolling away immediately (see StoryPage).
  const firstPage = root.querySelector<HTMLElement>("[data-story-page][data-first]");
  const firstWrapper = firstPage?.querySelector<HTMLElement>("[data-first-wrapper]");
  const firstBox = firstPage?.querySelector<HTMLElement>("[data-sticky-box]");
  const sizeFirstPage = () => {
    if (!firstPage || !firstWrapper || !firstBox) return;
    const docTop = firstPage.getBoundingClientRect().top + window.scrollY;
    const headerHeight =
      document.querySelector<HTMLElement>("header.header")?.offsetHeight ?? 0;
    const center = (window.innerHeight + headerHeight) / 2;
    firstWrapper.style.height = `${center - docTop + firstBox.offsetHeight}px`;
  };

  const layout = () => {
    centerVideo();
    sizeFirstPage();
  };
  layout();
  window.addEventListener("resize", layout);
  new ResizeObserver(layout).observe(video);
  if (firstBox) new ResizeObserver(sizeFirstPage).observe(firstBox);

  // ---- Scrub ----------------------------------------------------------------

  let targetTime = 0;
  let current = 0;
  let raf = 0;
  let last = 0;

  function tick(now: number) {
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const target = targetTime;
    current += (target - current) * (1 - Math.exp(-dt / SCRUB_TAU_S));
    if (Math.abs(target - current) < 0.001) current = target;

    // Coalesce seeks: while the decoder is still busy with the last one,
    // skip; the next frame will seek straight to the newer position.
    if (!video.seeking && Math.abs(video.currentTime - current) > MIN_SEEK_S) {
      video.currentTime = current;
    }
    updateLabels(current);

    if (current !== target || video.seeking) raf = requestAnimationFrame(tick);
    else {
      raf = 0;
      last = 0;
    }
  }

  const update = () => {
    if (!video.duration) return;
    const anchors = frameAnchors(root, video.duration * fps);
    targetTime = frameAt(window.scrollY, anchors) / fps;
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // Runs on scroll and whenever the page's height changes (StoryPage heights
  // settling, images loading...). update() bails until the video's metadata
  // arrives, then runs once more, so a #deep-link load still seeks to the
  // right frame. scrollInfo rather than scroll(): its options type includes
  // trackContentSize (scroll() passes it through untyped).
  scrollInfo(update, { target: root, trackContentSize: true });
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) update();
  else video.addEventListener("loadedmetadata", update, { once: true });

  // iOS won't render a seeked frame until the video has been played once.
  document.documentElement.addEventListener(
    "touchstart",
    () => {
      video.play().then(() => video.pause(), () => {});
    },
    { once: true },
  );

  // ---- Previous / next buttons ----------------------------------------------

  // Each card's ▲/▼ (and the title page's ↓) scrolls to its neighbor's last
  // frame (see settledScrollTop).
  let stepScroll: ReturnType<typeof animate> | undefined;
  root.addEventListener("click", (e) => {
    const button = (e.target as Element).closest<HTMLElement>("[data-story-step]");
    const page = button?.closest<HTMLElement>("[data-story-page]");
    if (!button || !page) return;
    const stops = storyStops(root);
    const next = stops[stops.indexOf(page) + Number(button.dataset.storyStep)];
    if (!next) return;
    const top = settledScrollTop(next);
    stepScroll?.stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top, behavior: "instant" });
      return;
    }
    stepScroll = animate(window.scrollY, top, {
      duration: STEP_SCROLL_S,
      ease: "easeInOut",
      onUpdate: (y) => window.scrollTo({ top: y, behavior: "instant" }),
    });
  });
  // Let the reader take over mid-scroll.
  for (const type of ["wheel", "touchstart", "keydown"]) {
    window.addEventListener(type, () => stepScroll?.stop(), { passive: true });
  }

  // ---- Drag to pan ------------------------------------------------------------

  let panOffset = 0;
  let isDown = false;
  let startX = 0;
  let startOffset = 0;
  root.addEventListener("pointerdown", (e) => {
    isDown = true;
    startX = e.pageX;
    startOffset = panOffset;
  });
  const endDrag = () => {
    isDown = false;
    root.style.cursor = "";
  };
  root.addEventListener("pointerup", endDrag);
  root.addEventListener("pointercancel", endDrag);
  root.addEventListener("pointermove", (e) => {
    const change = e.pageX - startX;
    if (!isDown || Math.abs(change) < 5) return;
    root.style.cursor = "grabbing";
    panOffset = startOffset + change;
    video.style.transform = `translateX(${panOffset}px)`;
    for (const label of labels) {
      if (label.pan) label.el.style.transform = `translateX(${panOffset}px)`;
    }
  });
}

/** The story's cards, then the call to action (data-story-stop). */
const storyStops = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>("[data-story-page], [data-story-stop]"),
];

const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

/** Where a card's page comes to rest (see StoryPage). */
const restingScrollTop = (page: HTMLElement) =>
  docTop(page) - (window.innerHeight - RESTING_BOTTOM_OFFSET_PX);

/** The last moment a card sits at rest, just before it starts to scroll
 * away: its sticky box reaches the end of its page's content box (the page's
 * bottom padding is the hand-off to the next card). */
function leavingScrollTop(page: HTMLElement) {
  const card = page.querySelector<HTMLElement>("[data-sticky-card]");
  const contentBottom =
    docTop(page) + page.offsetHeight - parseFloat(getComputedStyle(page).paddingBottom);
  const left =
    contentBottom - (card?.offsetHeight ?? 0) - (window.innerHeight - RESTING_BOTTOM_OFFSET_PX);
  return Math.max(restingScrollTop(page), left);
}

/** [scroll position, frame] pairs the playhead interpolates between. Each
 * card shows its startFrame as it comes to rest and its last frame
 * (endFrame - 1) as it starts to leave, so the step to the next card's
 * startFrame plays during the hand-off between the two. */
function frameAnchors(root: HTMLElement, totalFrames: number) {
  const anchors: [number, number][] = [[Math.max(0, docTop(root)), 0]];
  const pages = root.querySelectorAll<HTMLElement>("[data-story-page]:not([data-first])");
  for (const page of pages) {
    if (!page.dataset.startFrame || !page.dataset.endFrame) continue;
    const start = Number(page.dataset.startFrame);
    const end = Number(page.dataset.endFrame);
    anchors.push([restingScrollTop(page), start], [leavingScrollTop(page), Math.max(start, end - 1)]);
  }
  anchors.push([docTop(root) + root.offsetHeight - window.innerHeight, totalFrames]);
  return anchors;
}

/** Piecewise-linear frame at scroll position `y`. */
function frameAt(y: number, anchors: [number, number][]) {
  if (y <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [y1, f1] = anchors[i];
    if (y > y1) continue;
    const [y0, f0] = anchors[i - 1];
    return y1 > y0 ? f0 + ((f1 - f0) * (y - y0)) / (y1 - y0) : f1;
  }
  return anchors[anchors.length - 1][1];
}

/** Scroll position to show `stop` at: for a story card, the last moment it
 * sits at rest, which is its section's last frame (see frameAnchors), with
 * the previous card long gone. The story itself and its title card go to the
 * top; anything else (the call to action) is centered, or top-aligned under
 * the navbar if it's taller than the window. */
function settledScrollTop(stop: HTMLElement) {
  if (stop.matches("[data-video-story], [data-story-page][data-first]")) return 0;
  if (stop.matches("[data-story-page]")) return leavingScrollTop(stop);
  const rect = stop.getBoundingClientRect();
  const headerHeight =
    document.querySelector<HTMLElement>("header.header")?.offsetHeight ?? 0;
  return rect.height > window.innerHeight
    ? docTop(stop) - headerHeight
    : docTop(stop) + rect.height / 2 - window.innerHeight / 2;
}

/** Scroll a `#hash` target to its section's last frame, rather than wherever
 * the heading sits mid-transition (the browser's own fragment scroll). */
function scrollToHashCard() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target || !target.closest("[data-video-story]")) return;
  const stop = target.closest<HTMLElement>("[data-story-page], [data-story-stop]");
  window.scrollTo({ top: settledScrollTop(stop ?? target), behavior: "instant" });
}

export function initVideoStories() {
  document
    .querySelectorAll<HTMLElement>("[data-video-story]")
    .forEach(setUpStory);

  // Two rAFs: let the first page's measured height land before measuring.
  requestAnimationFrame(() => requestAnimationFrame(scrollToHashCard));
  window.addEventListener("hashchange", scrollToHashCard);
}

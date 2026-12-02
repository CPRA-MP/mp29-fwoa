import { scrollInfo } from "motion";
import { RESTING_BOTTOM_OFFSET_PX } from "./constants";

/** How quickly the video's playhead catches up to the scroll position, in
 * seconds (time constant of an exponential ease). Stands in for GSAP's
 * `scrub: 0.5`: ~98% caught up after 4x this. */
const SCRUB_TAU_S = 0.12;

/** Don't issue a seek for a change smaller than this (seconds). */
const MIN_SEEK_S = 0.005;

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

  // The `first` page's sticky wrapper is sized so the centered card starts
  // scrolling away immediately (see StoryPage).
  const firstPage = root.querySelector<HTMLElement>("[data-story-page][data-first]");
  const firstWrapper = firstPage?.querySelector<HTMLElement>("[data-first-wrapper]");
  const firstBox = firstPage?.querySelector<HTMLElement>("[data-sticky-box]");
  const sizeFirstPage = () => {
    if (!firstPage || !firstWrapper || !firstBox) return;
    const docTop = firstPage.getBoundingClientRect().top + window.scrollY;
    firstWrapper.style.height = `${window.innerHeight / 2 - docTop + firstBox.offsetHeight}px`;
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

  let progress = 0;
  let current = 0;
  let raf = 0;
  let last = 0;

  const targetTime = () => progress * (video.duration || 0);

  function tick(now: number) {
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const target = targetTime();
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

  const kick = () => {
    if (!raf && video.duration) raf = requestAnimationFrame(tick);
  };

  // Progress is stored even before metadata arrives, so a #deep-link load
  // whose metadata lands late still seeks to the right frame (the GSAP version
  // needed ScrollTrigger.refresh() for this). trackContentSize re-measures when
  // the page's height changes (StoryPage heights settling, MiniPortal loads...).
  // scrollInfo rather than scroll(): same tracking, but its options type
  // includes trackContentSize (scroll() passes it through untyped).
  scrollInfo(
    (info) => {
      progress = info.y.progress;
      kick();
    },
    { target: root, offset: ["start start", "end end"], trackContentSize: true },
  );
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) kick();
  else video.addEventListener("loadedmetadata", kick, { once: true });

  // iOS won't render a seeked frame until the video has been played once.
  document.documentElement.addEventListener(
    "touchstart",
    () => {
      video.play().then(() => video.pause(), () => {});
    },
    { once: true },
  );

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

/** Scroll a `#hash` target to where its story card pins, rather than wherever
 * the heading sits mid-transition (the browser's own fragment scroll). Content
 * outside a card is centered, or top-aligned if it's taller than the window. */
function scrollToHashCard() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target || !target.closest("[data-video-story]")) return;
  const card = target.closest<HTMLElement>("[data-story-page]");
  const rect = (card ?? target).getBoundingClientRect();
  const docTop = rect.top + window.scrollY;
  const headerHeight =
    document.querySelector<HTMLElement>("header.header")?.offsetHeight ?? 0;
  const top = card
    ? docTop - (window.innerHeight - RESTING_BOTTOM_OFFSET_PX)
    : rect.height > window.innerHeight
      ? docTop - headerHeight
      : docTop + rect.height / 2 - window.innerHeight / 2;
  window.scrollTo({ top, behavior: "instant" });
}

export function initVideoStories() {
  document
    .querySelectorAll<HTMLElement>("[data-video-story]")
    .forEach(setUpStory);

  // Two rAFs: let the first page's measured height land before measuring.
  requestAnimationFrame(() => requestAnimationFrame(scrollToHashCard));
  window.addEventListener("hashchange", scrollToHashCard);
}

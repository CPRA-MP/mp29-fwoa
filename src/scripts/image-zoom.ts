/** Full-screen pinch-zoom viewer for content figures marked
 * `<figure class="zoomable">`. PhotoSwipe loads only when a figure is opened.
 *
 * The figure's image opens on click or tap; an "Enlarge" button in its corner
 * does the same for keyboard users, so the image keeps its own alt text. */

// SCAPE's diagrams are vector, so they stay sharp well past their nominal
// size. Zoom levels are relative to fitting the screen.
const SECONDARY_ZOOM = 3; // click / double-tap
const MAX_ZOOM = 10; // pinch / wheel

// PhotoSwipe never enlarges an image past the size it's given, so give vector
// images a size large enough to fill any screen. Dev serves SVGs as
// `_image/?…&f=svg`; builds as `….svg`.
const VECTOR_SCALE = 4;
const isVector = (src: string) => /\.svg(\?|$)|[?&]f=svg\b/.test(src);

async function open(img: HTMLImageElement) {
  const [{ default: PhotoSwipe }] = await Promise.all([
    import("photoswipe"),
    import("photoswipe/style.css"),
  ]);
  const src = img.currentSrc || img.src;
  // Astro's width/height attributes, not naturalWidth: an SVG with only a
  // viewBox reports the browser's 300 × 150 default.
  const scale = isVector(src) ? VECTOR_SCALE : 1;
  const pswp = new PhotoSwipe({
    dataSource: [
      {
        src,
        width: (Number(img.getAttribute("width")) || img.naturalWidth) * scale,
        height:
          (Number(img.getAttribute("height")) || img.naturalHeight) * scale,
        alt: img.alt,
      },
    ],
    bgOpacity: 0.95,
    showHideAnimationType: "fade",
    initialZoomLevel: "fit",
    secondaryZoomLevel: (zoom) => zoom.fit * SECONDARY_ZOOM,
    maxZoomLevel: (zoom) => zoom.fit * MAX_ZOOM,
    closeTitle: "Close (Esc)",
    zoomTitle: "Zoom",
  });
  // Return focus to the figure's button when the viewer closes.
  pswp.on("destroy", () =>
    img
      .closest("figure")
      ?.querySelector<HTMLElement>(".zoomable-button")
      ?.focus(),
  );
  pswp.init();
}

for (const figure of document.querySelectorAll<HTMLElement>(
  "figure.zoomable",
)) {
  const img = figure.querySelector("img");
  if (!img) continue;

  const frame = document.createElement("div");
  frame.className = "zoomable-frame";
  img.replaceWith(frame);
  frame.append(img);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "zoomable-button";
  button.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg><span>Enlarge</span>';
  frame.append(button);

  img.addEventListener("click", () => open(img));
  button.addEventListener("click", () => open(img));
}

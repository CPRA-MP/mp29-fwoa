/** Fallback for `--frames-per-page-height` when the story doesn't set one. See
 * VideoStory's `framesPerPageHeight` prop for how to pick a value. */
export const DEFAULT_FRAMES_PER_PAGE_HEIGHT = 10;

/** Length of a StoryPage that has no startFrame/endFrame, in page-heights. */
export const UNFRAMED_PAGE_HEIGHTS = 2;

/** Where a (non-`first`) page's card rests while pinned: its bottom edge this many
 * pixels above the bottom of the window. */
export const RESTING_BOTTOM_OFFSET_PX = 100;

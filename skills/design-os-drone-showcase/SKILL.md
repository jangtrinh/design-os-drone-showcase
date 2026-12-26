---
name: design-os-drone-showcase
description: "Use when building a scroll-scrubbed product page: turning a clip into WebP frames, driving film scenes with the scroll, adding part callouts to an exploded view, or giving such scenes a reduced-motion version. Works from the OPAH ONE demo page."
---

# Scroll-scrubbed product page (`design-os-drone-showcase`)

The OPAH ONE page is a working example of a static product page whose film scenes follow the scroll. Reuse its files; do not rebuild the engine from memory.

OPAH ONE is a fictional drone. Never quote its numbers as facts, and never carry them into the user's page.

## Get the files

If `site/scrub-section.js` is not in the current checkout, clone the repository into a temporary folder and copy from there:

```bash
git clone --depth 1 https://github.com/jangtrinh/design-os-drone-showcase.git
```

| Need | File |
| :--- | :--- |
| Clip to frames | `pipeline/extract-frames.sh` |
| Scene engine and its layout | `site/scrub-section.js`, `site/scrub-section.css` |
| Scene setup, part callouts, stills for reduced motion | `site/page.js`, `site/anno.css` |
| Reveals for static sections | `site/motion.js` |
| Phone and reduced-motion layout rules | `site/scrub-type.css` |

## Build a scene

1. Extract the frames: `pipeline/extract-frames.sh clip.mp4 site/assets <scene>`. It writes `assets/<scene>/` (1600 px) and `assets/<scene>-lq/` (480 px), and prints the frame count. It needs `ffmpeg` and `cwebp`, and runs on macOS.
2. Add an empty `<section>` with a text equivalent in an `.sr-only` element.
3. Mount it. Ranges are frame indexes counted from 0, and the steps share the scroll evenly:

   ```js
   const unmount = mountScrubSection(section, {
     frames: 'assets/hero/', framesLQ: 'assets/hero-lq/', frameCount: 96,
     beats: [{ title: 'First step', range: [0, 50] }, { title: 'Second step', range: [50, 95] }],
   });
   ```

4. Leave the engine file unchanged. Everything specific to the page belongs next to it, as in `site/page.js`.

## Rules that are easy to miss

- **Reduced motion:** the engine then loads no film and keeps the first frame. Give every step its own still (one per scene where the copy is stacked below it), as `showStills()` does, or the exploded view never appears.
- **Callouts** are placed in percent of the 16:9 frame, for one frame only. Show them only while that frame is on screen.
- **Rebuilding on a breakpoint:** call every teardown first, including the ones for what you added.
- **Lists taller than the screen:** a reveal that waits for a share of the element may never fire. See `isIn()` in `site/motion.js`.

## Before you say it is done

Open the page and check, on a desktop size and a phone size: the first and last frame of every scene, Tab through the callouts, and the whole page with reduced motion on. In this repository also run `python3 scripts/self_check.py` and `node --test`.

## When not to use

- The reader needs to turn the object: use a real 3D viewer.
- One good photo tells the story: each scene costs 1 to 8 MB of frames.

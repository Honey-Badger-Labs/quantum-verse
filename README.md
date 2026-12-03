# Quantum Verse

A psychedelic, scientifically grounded dive from your fingertip to the Planck length. One particle body travels through thirteen stages, from a fingertip and a hair, past red blood cells, a virus, DNA and an atom, through three short lessons from the quantum rulebook (superposition, tunnelling and entanglement), then down into the nucleus, a proton, quantum fields and the Planck scale. Every stage compares real things at that size, says how scientists see them, explains the rules in plain terms, carries an evidence label and cites its sources.

## Run it

```sh
npm run serve        # then open http://localhost:8000
npm test             # checks the Atlas
```

Jump to a stage with a hash: `#hair`, `#atom`, `#superposition`, `#proton`, `#planck`, or `#t850` for stage 8.5 (halfway through a dive). Space plays and pauses, M turns sound on and off, the arrow keys step, and dragging turns the view.

## How it is built

- **`index.html`** is the whole renderer: one WebGL2 particle system, no build step, no dependencies. Each stage is a shape function in the vertex shader. A **zoom** draws two scenes: the one you leave flies past while the next grows out of the point you aim at, at a steady number of powers of ten per second. A **morph** moves each particle from one shape to the next.
- **The scale readout** (top left) shows the frame's height at every moment and how fast it is shrinking. **The ruler** (right, on wide screens) places real things on every power of ten from a metre to the Planck length; the empty stretch below the quark is compressed and marked.
- **`audio.js`** is the soundtrack: one live-generated voice per stage (Web Audio, no audio files), crossfaded by the journey, with a rush of air on every dive. The pitch climbs as the scale shrinks, an artistic echo of a real rule: shorter waves, higher frequencies.
- **`data/stages.json`** is the Quantum Atlas. One record per stage: title, evidence label, scale, note, three detail panels (compare, how we see it, the rules here), what is procedural, sources, camera, voice and how the journey leaves it. The page reads all its text from here.
- **`data/sources.json`** lists every source, with the claim it supports.
- **`tests/atlas.test.mjs`** fails the build if a stage is missing, unsourced, mislabelled, out of scale order, out of step with the renderer, or if a ruler number disagrees with its cited constant.

## The scientific contract

Every stage is labelled **Observed**, **Model-dependent** or **Artistic interpretation**, and says what is procedural. See [docs/science-policy.md](docs/science-policy.md). The show is made with AI (Claude).

## Companion

[Higher Dimensions](https://github.com/Honey-Badger-Labs/higher-dimensions) picks up at the Planck length, where extra dimensions are thought to hide, and climbs from a point to the eleven of M-theory.

## Adding a stage

1. Add a shape function, a branch in `shape()`, and raise `SHAPE_COUNT`.
2. Add a stage to `data/stages.json` with its sources.
3. Run `npm test`.

## Film

`tools/film.mjs` records the journey to an MP4 with its soundtrack, frame by frame, so nothing is dropped however slow the machine. Run the **Film** workflow from the Actions tab and download the result from the run's Artifacts (a full film takes a few hours), or run it locally: see the notes at the top of the file (needs Chrome and ffmpeg; no web server). `--from` and `--to` film part of the journey, which is handy for checking one move.

## Licence

The code (`index.html`, `audio.js`, `tests/`, `.github/`, `package.json`) is free for noncommercial use under the [PolyForm Noncommercial License 1.0.0](LICENSE); commercial use needs a licence from the copyright holder (open an issue to ask). The content (the Atlas text, docs, the name and media made from the experience) is all rights reserved; see [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

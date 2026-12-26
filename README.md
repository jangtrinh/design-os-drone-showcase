# DESIGN:OS OPAH ONE Drone Showcase (`design-os-drone-showcase`)

**A scroll-scrubbed product page for a drone called OPAH ONE, built end to end with [DESIGN:OS](https://github.com/jangtrinh/design-os).**

Three film scenes play as you scroll, an exploded view opens into six part callouts, and every color and size is compiled from one token file. It is a static page: no build step, nothing to install.

> [!NOTE]
> **OPAH ONE is not a real drone.** Every number on the page (249 g, 31 minutes, 10 km) was written for this demo, so please do not cite them. The footage is AI-generated video made by the author. The frame pipeline, the scroll engine and the checks are real.

<p align="center">
  <img src="site/images/cover.png" alt="Line drawing of a quadcopter on a mounting plate" width="840">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-PolyForm_Shield_1.0.0-202020?style=flat-square&labelColor=202020&color=444444" alt="PolyForm Shield 1.0.0 License"></a>
  <img src="https://img.shields.io/badge/Claude_Code_%C2%B7_Codex_%C2%B7_Gemini_%C2%B7_Antigravity-skill-202020?style=flat-square&labelColor=202020&color=444444" alt="Compatible agents">
  <a href="commands/doctor.md"><img src="https://img.shields.io/badge/diagnostics-doctor-202020?style=flat-square&labelColor=202020&color=444444" alt="Doctor command"></a>
  <a href="https://jangtrinh.github.io/design-os-drone-showcase/"><img src="https://img.shields.io/badge/live_docs-GitHub_Pages-202020?style=flat-square&labelColor=202020&color=444444" alt="Live GitHub Pages"></a>
  <a href="https://buymeacoffee.com/jangtrinh"><img src="https://img.shields.io/badge/Buy_Me_a_Coffee-FFDD00?style=flat-square&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee"></a>
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> · <a href="#what-it-makes">What it makes</a> · <a href="#installation">Install</a> · <a href="#how-it-works">How it works</a> · <a href="#commands--diagnostics">Commands</a> · <a href="#quality-bar--limitations">Limits</a>
</p>

---

## Why this exists

Product pages that move with the scroll usually mean a heavy 3D bundle or a video that cannot be scrubbed smoothly. This page shows a lighter way: WebP frames drawn to a canvas by one 298-line engine that never touches the rest of the page.

| Question | What this page does |
| :--- | :--- |
| **How much does it load?** | Two sizes per frame. The 480 px one paints first, the 1600 px one replaces it, and only frames near the current scroll position are fetched. Phones get the small size only. |
| **What if someone turns motion off?** | Each step of a scene shows one sharp still instead of the film (on a phone, one still per scene). Nothing moves by itself. |
| **Can search engines and screen readers use it?** | The specs are a real HTML table, the scenes have text equivalents, and the callouts are real buttons. |
| **Does it track anyone?** | The skill and scripts send no data ([`PRIVACY.md`](PRIVACY.md)). The live page loads one third-party script, the Buy Me a Coffee button. |

---

## Quickstart

### 1. Open the page or install the plugin

**See it:** [jangtrinh.github.io/design-os-drone-showcase](https://jangtrinh.github.io/design-os-drone-showcase/)

**Run it locally:**

```bash
git clone https://github.com/jangtrinh/design-os-drone-showcase.git
cd design-os-drone-showcase
python3 -m http.server 4312 --bind 127.0.0.1 --directory site
```

Then open `http://127.0.0.1:4312`.

**Install the skill in Claude Code:**

```text
/plugin marketplace add jangtrinh/design-os-drone-showcase
/plugin install design-os-drone-showcase@design-os-drone-showcase
```

### 2. Ask in plain English

Open your project in your AI coding agent and describe what you need:

> "Turn this product clip into a scroll-scrubbed scene, the way the OPAH ONE page does it."

> "Add part callouts to the last frame of my exploded view, with keyboard support."

> "Give my scroll scenes a proper prefers-reduced-motion version."

### 3. Verify your setup

```bash
python3 scripts/self_check.py
node --test
```

---

## What it makes

<p align="center">
  <img src="docs/demo.gif" alt="Scrolling through the OPAH ONE page: film scenes, an exploded view with part callouts, and static sections" width="840"><br>
  <sub>Full-quality recording: <a href="docs/demo.mp4">docs/demo.mp4</a></sub>
</p>

| Part you can reuse | Where it lives | How it is checked |
| :--- | :--- | :--- |
| **Scroll-scrubbed scene** from any clip | `pipeline/extract-frames.sh`, `site/scrub-section.js`, `site/scrub-section.css` | Self-check counts every frame in both sizes |
| **Part callouts** on the final frame | `site/page.js`, `site/anno.css` | Tests cover when they appear, with and without motion |
| **Stills for reduced motion** | `site/page.js` | Tests cover every step on a wide screen and the single still on a phone |
| **Reveals for static sections** | `site/motion.js` (GSAP and IntersectionObserver) | Tests cover short, tall and zoomed screens |

---

## Installation

Choose the setup that matches your AI coding agent. Every option installs the same skill (`skills/design-os-drone-showcase/SKILL.md`). It works from the files in this repository and clones it when they are not at hand.

### Claude Code

Run these two commands inside Claude Code:

```text
/plugin marketplace add jangtrinh/design-os-drone-showcase
/plugin install design-os-drone-showcase@design-os-drone-showcase
```

### OpenAI Codex

Install to your personal Codex skills directory:

```bash
git clone https://github.com/jangtrinh/design-os-drone-showcase.git /tmp/design-os-drone-showcase
mkdir -p ~/.codex/skills/design-os-drone-showcase ~/.codex/prompts
cp -R /tmp/design-os-drone-showcase/skills/design-os-drone-showcase/* ~/.codex/skills/design-os-drone-showcase/
cp /tmp/design-os-drone-showcase/prompts/doctor.md ~/.codex/prompts/design-os-drone-showcase-doctor.md
rm -rf /tmp/design-os-drone-showcase
```

### Gemini CLI & Google Antigravity

```bash
git clone https://github.com/jangtrinh/design-os-drone-showcase.git /tmp/design-os-drone-showcase
mkdir -p ~/.gemini/skills/design-os-drone-showcase
cp -R /tmp/design-os-drone-showcase/skills/design-os-drone-showcase/* ~/.gemini/skills/design-os-drone-showcase/
rm -rf /tmp/design-os-drone-showcase
```

### OpenCode, Cursor, Windsurf & Other Agent Harnesses

```bash
git clone https://github.com/jangtrinh/design-os-drone-showcase.git /tmp/design-os-drone-showcase
mkdir -p ~/.agents/skills/design-os-drone-showcase
cp -R /tmp/design-os-drone-showcase/skills/design-os-drone-showcase/* ~/.agents/skills/design-os-drone-showcase/
rm -rf /tmp/design-os-drone-showcase
```

<details>
<summary>Verify or uninstall</summary>

**Verify installation:**

```bash
python3 scripts/self_check.py
```

Or run `/design-os-drone-showcase:doctor` in Claude Code, or `/prompts:design-os-drone-showcase-doctor` in Codex.

**Uninstall:**

```bash
rm -rf ~/.claude/skills/design-os-drone-showcase ~/.codex/skills/design-os-drone-showcase ~/.gemini/skills/design-os-drone-showcase ~/.agents/skills/design-os-drone-showcase
```

</details>

---

## Usage & Prompt Cookbook

Once installed, the skill activates when your prompt matches its description. [`docs/cookbook.md`](docs/cookbook.md) has prompts to copy.

> "Turn this product clip into a scroll-scrubbed scene, the way the OPAH ONE page does it."

> "Add part callouts to the last frame of my exploded view, with keyboard support."

> "Give my scroll scenes a proper prefers-reduced-motion version."

---

## Commands & Diagnostics

| Command | Where | What it does |
| :--- | :--- | :--- |
| `/design-os-drone-showcase:doctor` | Claude Code | Read-only check of the installed skill, manifests and page |
| `/prompts:design-os-drone-showcase-doctor` | Codex | The same check |
| `python3 scripts/self_check.py` | Terminal, CI | Checks the page's files, links and frame counts, the manifests and this README's links |
| `node --test` | Terminal, CI | Tests the scenes, the reveals and the self-check itself |
| `pipeline/extract-frames.sh clip.mp4 site/assets hero` | Terminal (macOS) | Splits a clip into both frame sizes. Needs `ffmpeg` and `cwebp` |

---

## How it works

| Step | Tool | What it does |
| :--- | :--- | :--- |
| Frames | `pipeline/extract-frames.sh` | Splits each clip into 1600 px and 480 px WebP frames, 343 per size |
| Color | `ui color` | Derives the accent from the drone's interior in the footage |
| Tokens | `ui tokens compile` | Compiles `design/tokens.json` to `site/tokens.css` |
| Scroll engine | `ui tenant-scaffold` | Emits the engine unchanged. It reads the page only through its own bounding box |
| Motion | GSAP 3 and IntersectionObserver | Static sections only; the scenes belong to the engine and CSS |

The `ui` commands come with DESIGN:OS: `npm install -g ease-design`.

---

## File structure

```text
design-os-drone-showcase/
├── .claude-plugin/
│   ├── plugin.json                 # Claude Code plugin manifest
│   └── marketplace.json            # Claude Code marketplace catalog
├── .codex-plugin/
│   └── plugin.json                 # OpenAI Codex plugin & interface manifest
├── .agents/
│   └── plugins/marketplace.json    # Cross-agent local plugin registry
├── .factory-plugin/
│   ├── plugin.json                 # Factory / Droid plugin manifest
│   └── marketplace.json            # Factory marketplace metadata
├── skills/
│   └── design-os-drone-showcase/
│       └── SKILL.md                # Canonical agent skill entrypoint
├── commands/
│   └── doctor.md                   # Read-only diagnostic command
├── prompts/
│   └── doctor.md                   # Codex diagnostic prompt mirror
├── scripts/
│   └── self_check.py               # Offline check of the page, frames and manifests
├── tests/                          # node --test, no dependencies
├── site/                           # The deployed page: HTML, CSS, JS, frames, fonts, GSAP
├── design/
│   └── tokens.json                 # Source of every color and size
├── pipeline/
│   └── extract-frames.sh           # Clip to WebP frames
├── docs/                           # Prompts, art direction, build and mobile specs, demo recording
├── licenses/                       # Third-party license texts
├── PRIVACY.md                      # Zero-telemetry & local-first privacy commitment
├── SECURITY.md                     # Vulnerability disclosure & security policy
├── CONTRIBUTING.md                 # Contribution workflow & verification rules
├── CODE_OF_CONDUCT.md              # Contributor Covenant code of conduct
├── CHANGELOG.md                    # Release history
├── llms.txt                        # Root LLM indexing manifest
├── LICENSE                         # PolyForm Shield 1.0.0
└── README.md
```

---

## Quality bar & Limitations

### It's working if...

- `python3 scripts/self_check.py` ends with `ok: design-os-drone-showcase self-check passed`.
- `node --test` reports no failures.
- With reduced motion switched on, the exploded view still appears and nothing moves by itself.

### Limits

- The scene engine keeps asking for a frame that fails to load, so serve the frames from a host you trust.
- `extract-frames.sh` uses `sysctl` and is written for macOS.

### When not to use

- A product you can show in one good photo. Scroll scenes cost 1 to 8 MB of frames each.
- An interactive 3D viewer. These are frames, so the reader cannot turn the object.

---

## DESIGN:OS Ecosystem

`design-os-drone-showcase` is one of the 13 source-available engines in the **`DESIGN:OS`** ecosystem:

| Engine | Live Docs | Repository | Layer |
| :--- | :--- | :--- | :--- |
| **DESIGN:OS CLI** | [jangtrinh.github.io/design-os](https://jangtrinh.github.io/design-os/) | [`jangtrinh/design-os`](https://github.com/jangtrinh/design-os) | `cli` |
| **Knowledge Builder** | [jangtrinh.github.io/design-os-knowledge-builder](https://jangtrinh.github.io/design-os-knowledge-builder/) | [`jangtrinh/design-os-knowledge-builder`](https://github.com/jangtrinh/design-os-knowledge-builder) | `compiler` |
| **Figma Plugin & CLI** | [jangtrinh.github.io/design-os-figma-plugin](https://jangtrinh.github.io/design-os-figma-plugin/) | [`jangtrinh/design-os-figma-plugin`](https://github.com/jangtrinh/design-os-figma-plugin) | `plugin` |
| **SVG Animation Engine** | [jangtrinh.github.io/design-os-svg-animation](https://jangtrinh.github.io/design-os-svg-animation/) | [`jangtrinh/design-os-svg-animation`](https://github.com/jangtrinh/design-os-svg-animation) | `engine` |
| **3D Blender Agent** | [jangtrinh.github.io/design-os-3d-blender](https://jangtrinh.github.io/design-os-3d-blender/) | [`jangtrinh/design-os-3d-blender`](https://github.com/jangtrinh/design-os-3d-blender) | `3d / cad` |
| **OPAH ONE Drone** | [jangtrinh.github.io/design-os-drone-showcase](https://jangtrinh.github.io/design-os-drone-showcase/) | [`jangtrinh/design-os-drone-showcase`](https://github.com/jangtrinh/design-os-drone-showcase) | `hardware` |
| **GitHub Pages Engine** | [jangtrinh.github.io/design-os-github-page](https://jangtrinh.github.io/design-os-github-page/) | [`jangtrinh/design-os-github-page`](https://github.com/jangtrinh/design-os-github-page) | `pages` |
| **Apple Design OS** | [jangtrinh.github.io/design-os-apple](https://jangtrinh.github.io/design-os-apple/) | [`jangtrinh/design-os-apple`](https://github.com/jangtrinh/design-os-apple) | `swiftui` |
| **Agent Teacher** | [jangtrinh.github.io/design-os-pedagogy](https://jangtrinh.github.io/design-os-pedagogy/) | [`jangtrinh/design-os-pedagogy`](https://github.com/jangtrinh/design-os-pedagogy) | `pedagogy` |
| **Origami CAD** | [jangtrinh.github.io/design-os-origami](https://jangtrinh.github.io/design-os-origami/) | [`jangtrinh/design-os-origami`](https://github.com/jangtrinh/design-os-origami) | `packaging` |
| **Voice UX Architecture** | [jangtrinh.github.io/design-os-voice-ux](https://jangtrinh.github.io/design-os-voice-ux/) | [`jangtrinh/design-os-voice-ux`](https://github.com/jangtrinh/design-os-voice-ux) | `voice-ai` |
| **Code2Flow** | [jangtrinh.github.io/design-os-code2flow](https://jangtrinh.github.io/design-os-code2flow/) | [`jangtrinh/design-os-code2flow`](https://github.com/jangtrinh/design-os-code2flow) | `ast / audit` |
| **Generative UI** | [jangtrinh.github.io/design-os-generative-ui](https://jangtrinh.github.io/design-os-generative-ui/) | [`jangtrinh/design-os-generative-ui`](https://github.com/jangtrinh/design-os-generative-ui) | `runtime` |

---

## Author

Built by [Jang Trịnh](https://www.jang.work/?utm_source=github&utm_medium=readme&utm_campaign=design-os-drone-showcase). More projects, case studies and writing at [jang.work](https://www.jang.work/?utm_source=github&utm_medium=readme&utm_campaign=design-os-drone-showcase).

---

## Third-party

| What | License |
| :--- | :--- |
| [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro) | SIL Open Font License 1.1, [`licenses/BE-VIETNAM-PRO-OFL.txt`](licenses/BE-VIETNAM-PRO-OFL.txt) |
| [Phosphor Icons](https://github.com/phosphor-icons/core) | MIT, [`licenses/PHOSPHOR-MIT.txt`](licenses/PHOSPHOR-MIT.txt) |
| [GSAP](https://gsap.com) | [GreenSock Standard License](https://gsap.com/standard-license); the header is kept in the minified file |

This repository's own license covers its code and copy, not the assets above and not the AI-generated footage.

---

## Contributing, Governance & License

- **Contributing**: See [`CONTRIBUTING.md`](CONTRIBUTING.md) for pull request guidelines and checks (`python3 scripts/self_check.py` and `node --test`).
- **Code of Conduct**: Governed by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- **Security & Privacy**: the skill and scripts send no data — see [`SECURITY.md`](SECURITY.md) and [`PRIVACY.md`](PRIVACY.md).
- **Changelog & LLM Index**: Track releases in [`CHANGELOG.md`](CHANGELOG.md) and machine-readable index in [`llms.txt`](llms.txt).
- **License**: [PolyForm Shield 1.0.0](LICENSE) © [Jang Trinh](https://github.com/jangtrinh). Free to use and modify, including for paid client work; you may not resell it or build a competing product from it.

---

If `design-os-drone-showcase` saves you time, a star on GitHub helps other engineers and AI agents find it.

<p align="left">
  <a href="https://buymeacoffee.com/jangtrinh">
    <img src="https://img.shields.io/badge/Buy_Me_a_Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee">
  </a>
</p>

# Changelog (`design-os-drone-showcase`)

All notable changes to `design-os-drone-showcase` are documented in this file.

## [Unreleased]

### Fixed
- With reduced motion on, every scene step now shows its own sharp still. The exploded view used to stay closed with its callouts pointing at empty space, and phones ended each scene in blank screens.
- List rows stay on screen until you have scrolled past them, and appear on short or heavily zoomed screens where they never did.
- Rows that have not appeared yet can be found with find-in-page and by screen readers.
- Rotating a phone no longer adds per-frame work each time.
- A frame that is missing is asked for once each time its scene comes on screen, not on every animation frame.

### Changed
- The self-check now covers the page, its frames, links and manifests. It runs with the new tests on pull requests and before each deploy.
- The README, skill, prompts and `llms.txt` describe what the repository contains, and say again that OPAH ONE is fictional.

## [1.0.0] - 2026-10-14

### Added
- Standardized **AI-Ready Repository Delivery Package** (`.claude-plugin`, `.codex-plugin`, `.agents/plugins`, `.factory-plugin`).
- Added `/doctor` diagnostic command (`commands/doctor.md`, `prompts/doctor.md`) and offline `scripts/self_check.py`.
- Added 12-Section Editorial `README.md`, `PRIVACY.md`, `docs/cookbook.md`, and 13-engine `DESIGN:OS` ecosystem cross-links.

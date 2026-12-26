# Privacy Policy (`design-os-drone-showcase`)

`design-os-drone-showcase` (`DESIGN:OS OPAH ONE Drone Showcase`) is a local-first, source-available engineering tool and AI agent skill in the **DESIGN:OS** ecosystem.

## Zero Telemetry Guarantee

- **No network calls by the skill or CLI**: `design-os-drone-showcase` does not phone home, collect analytics, or transmit source code, prompts, or generated artifacts to any external server.
- **No third-party tracking**: There are no embedded telemetry beacons, crash reporters, or usage trackers in `skills/`, `scripts/`, or plugin manifests.
- **100% local execution**: All file reads, validations, and builds happen inside your local workspace and under your active AI coding agent's permission model.
- **Auditable source**: Every script and prompt in this repository is plain-text Markdown, Python, or JavaScript/Swift under the [PolyForm Shield License 1.0.0](LICENSE).

## The live page

The demo at [jangtrinh.github.io/design-os-drone-showcase](https://jangtrinh.github.io/design-os-drone-showcase/) is hosted by GitHub Pages and loads one third-party script, the Buy Me a Coffee button from `cdnjs.buymeacoffee.com`. Everything else on it, including fonts and GSAP, is served from this repository. To run the page without that request, delete the last `<script>` in `site/index.html`.

## Contact

For privacy or security questions, see [`SECURITY.md`](SECURITY.md) or open an issue on [`jangtrinh/design-os-drone-showcase`](https://github.com/jangtrinh/design-os-drone-showcase).

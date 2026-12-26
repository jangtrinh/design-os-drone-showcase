# Prompts for `design-os-drone-showcase`

Copy one into your coding agent with the skill installed. The skill itself is in [`skills/design-os-drone-showcase/SKILL.md`](../skills/design-os-drone-showcase/SKILL.md).

## Build

> "Turn this product clip into a scroll-scrubbed scene, the way the OPAH ONE page does it."

> "Add part callouts to the last frame of my exploded view, with keyboard support."

## Fix

> "Give my scroll scenes a proper prefers-reduced-motion version."

> "My scroll scene stutters on phones. Compare its setup with the OPAH ONE page."

## Check

```bash
python3 scripts/self_check.py   # files, links, frame counts, manifests
node --test                     # scenes, reveals, and the self-check itself
```

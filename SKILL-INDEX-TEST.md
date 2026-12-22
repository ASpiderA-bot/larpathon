# LARPATHON skill-index test

The supplied `skills-index.md` was a catalogue pointing to Mac-local OpenCode/agent skills. Those full skill files were not available on the cloud computer, so this tests routing and the workflow implied by the descriptions, not execution of all 60 installed skills.

| Route | Evidence |
|---|---|
| hackathon / hackathon-rules | Read Devpost rules and reconciled conflicting deadlines with the latest supplied official Discord announcement: game, public repo after kickoff, public playable URL, 60–90 second demo, two-sentence story. |
| hackathon-problem / hackathon-product | Compared options and obtained explicit approval for the focused Deadline Dungeon game loop, mechanics and visual direction. |
| hackathon-tool-profile | No sponsor API required; chose self-contained classical search-based AI rather than a rate-limited LLM. |
| hackathon-build / code-quality | Small dependency-free browser app with engine separated from UI. |
| backend-rules | Not applicable; no backend or secrets. |
| frontend-taste / frontend-review | Retro classroom visual identity; responsive touch and keyboard controls, clear goals and loss/win feedback. |
| hackathon-testing / boundary-review | 60 seeded wins, 90 selected safe disruptions, 1,852 candidates examined; explicit invalid-action and loss-path tests. |
| hackathon-validation | No human-user study was conducted or claimed. |
| hackathon-judge / hackathon-demo | Demonstrate actual movement, AI disruption validation, completion, and mode switching; describe planner accurately. |
| github-root-safety | Confirmed exact target repository, public visibility, blank state and connector write permission before upload; only project files, no secrets. Full Mac safety skill unavailable. |
| hackathon-submit | Live link, repo, demo, screenshots and write-up must be reviewed by the project owner before final submission. |

**Catalogue issue:** a path-only index is not portable across devices. Add a safe exported skill bundle, version/hash, prerequisites, expected artifacts/acceptance criteria and route-specific fallback guidance to make remote testing reproducible.

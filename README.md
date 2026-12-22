# Deadline Dungeon: The Last Bell

**LARPATHON 2026 · 22 December 2026**

A nostalgic handheld-style campus adventure about racing overlapping academic deadlines. An adaptive, search-based AI game director introduces disruptions and validates whether a winning route still exists.

**Play:** https://deadline-dungeon-last-bell.floralpassionflower256.chatgpt.site

## Run locally

Open `index.html` in a modern browser, or run `python3 -m http.server 8000` in this folder. The game has no build step, external runtime API calls, sign-in or server. Start a game to activate the original Web Audio soundtrack (browser gesture requirement).

## Controls and rules (redesigned edition)

- **Arrows/WASD** or D-pad: move. Each tile costs one game minute; holding a direction walks quickly.
- **E / A button**: interact at a room. Collect the lab record from the library, deliver it to the computer lab by its specific deadline. Print the report at either printer and submit it to the faculty room by 16:00. Both required.
- **Shift + direction / B toggle**: two clear tiles in one minute, spending one of two sprint charges. Chai restores one charge once per run, at the cost of three minutes.
- **J / Journal**: objectives, exact deadlines, controls, and AI decision evidence. The compass indicates the direction of the next objective, not its route.
- Campus Sprint: one adaptive disruption. Chaos Mode: earlier lab deadline and up to two disruptions. New Day rearranges the campus; Restart retries the same seed.
- Two stars for completing both submissions; +1 for finishing by 15:50; +1 for attending the optional classroom meeting. Best score saved locally.

## Visual and sound design

Original pixel-art campus, 17 × 13 tiles. Only a small 240 × 160 pixel character-following viewport is visible on desktop (192 × 180 on mobile), with rapid camera tweening and pixelated rendering. The GBA-inspired title screen, room portraits, beveled dialogue boxes and original synthesized chiptune distinguish this version from the initial board-game interface. Library, lab, classroom, print shop, chai, faculty room, sprint and victory all have separate musical cues; closures and printer failures use an alarm, music ducking and a visual warning. Sound can be muted. No Pokémon sprites, sound recordings, music or other game assets are used.

Typography: Tiny5 by the Tiny5 Project Authors, under SIL Open Font License 1.1. Original font from Google Fonts, subset and embedded locally as WOFF in `style.css`. See `OFL-Tiny5.txt` and https://github.com/Gissio/font_tiny5. The supplied reference was a legacy Windows `.FON` without a clear redistribution license; Tiny5 is the licensed web-font alternative.

## AI architecture

`engine.js`: deterministic rules, procedural level generator, uniform-cost state-space search and adaptive director. Each disruption candidate (including candidate blocks on the player's optimal route) is simulated from the actual current state; impossible candidates are excluded. The director scores viable choices by predicted route disruption, remaining time, mode and sprint usage. The journal shows candidate counts and chosen event. This is classical symbolic AI, not an LLM wrapper.

`world.js`: original pixel-art renderer, partial viewport and camera. `sound.js`: original two-voice 16-bar loop, locally synthesized motifs and alarm. `app.js`: gameplay controls, state feedback, dialogue, objective compass, mode management and local score. `index.html`, `style.css`: game UI. `test.cjs`: seeded solver tests.

## Tests

Run `node test.cjs`. The redesigned engine passed 60 seeded games, 90 selected safe disruptions and 1,215 candidate disruption checks plus losing-path and printer-jam boundary tests. The live browser preview completed deliveries after an AI corridor closure, verified sound context activation, and checked Chaos Mode, journal and mute controls.

## Limits

Finite single-player puzzle with two modes and no online accounts, server, third-party model or multiplayer. AI validates feasibility at a disruption point; future player decisions can make the puzzle unwinnable. The fictional campus does not represent a real institution or named person. Audio and artwork original. Developed with AI coding assistance during LARPATHON.

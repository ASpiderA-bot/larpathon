# Deadline Dungeon: The Last Bell

**LARPATHON 2026 · 22 December 2026**

A student has one hour to deliver two submissions before college closes. The campus is a small maze, and unexpected obligations force genuine trade-offs between time, routes, and energy. The project turns the real experience of balancing academic work and last-minute commitments into a playable strategy puzzle.

## Play

**Live game:** https://deadline-dungeon-last-bell.floralpassionflower256.chatgpt.site

Open `index.html` in a modern browser (or serve this folder with `python3 -m http.server 8000`). No build, login, payment, external network or API key required.

- Arrows / WASD, adjacent map tile, or on-screen D-pad: move (2 game minutes).
- E / Interact / tap your current room: perform room action.
- Shift + direction or Sprint toggle: move two clear tiles in one turn, spending one charge.
- Chai restores one sprint charge once per run, at the cost of four minutes.
- Deliver the library record to the lab by the displayed lab deadline, and the printed report to the faculty room by 16:00. Both submissions are required to win.
- Two stars for both deliveries; +1 for finishing by 15:50; +1 for an optional surprise meeting.
- Campus Sprint: one adaptive disruption. Chaos Mode: tighter lab deadline and up to two disruptions. Restart retries the same seed; New Day changes the map seed and may rearrange rooms. Local best score is saved in browser storage.

## Where AI matters

The game uses a self-contained **search-based AI planning agent**, not an LLM wrapper. The director simulates possible changes to the current world (corridor closures, printer failures or an optional meeting) and runs a uniform-cost search for every candidate. Expanded search state includes location, task completion, sprint resource and chai usage; deadlines and movement/interactions are enforced by the actual game rules. Candidates without a winning path are removed. The director scores remaining candidates on how much they affect the optimal route, remaining slack, game mode and the player's sprint use. An in-game panel reports the evaluated and feasible candidate counts, chosen disruption and optimal delay.

The same solver checks each generated layout before the run starts. Earlier arrival with equivalent state dominates later arrival because disruptions persist and all deadlines are upper bounds. A generated event leaves a feasible route from the player's state at that moment; subsequent mistakes can still lose the game. If a player is already unable to win, the director adds no new disruption.

## Architecture

- `engine.js`: deterministic state transitions, procedural layout, uniform-cost planning, adaptive AI director.
- `app.js`: UI, input, game feedback, lightweight synthesized audio, local best scores.
- `index.html`, `style.css`: accessible responsive retro pixel-art interface. Artwork is original SVG/CSS, no external assets.
- `test.cjs`: reproducible Node assertions for seeds and state boundaries.

## Verify

```sh
node test.cjs
```

Verified run: 60 seeded games completed successfully, 90 selected disruptions stayed solvable, and 1,852 candidate disruptions were evaluated. The browser interface also completed both submissions, and the public deployment responded to movement controls.

The tests simulate an optimal route through 30 seeds per mode, replan after each director decision, confirm actual submissions complete within deadlines and check failure/invalid-action paths. Initial layouts and selected disruptions are validated by executing the same state transitions used by the UI.

## Limits

This is a finite, two-objective puzzle game, not a full campus simulation. Search is classical symbolic AI; no generative model/API, persistent server, multiplayer or unverified claims of user testing. Daily seeds use ISO date and game number. A solver-feasible puzzle may still be challenging for a human. The game is fiction; it does not represent any real institution or named person.

Built from scratch during LARPATHON using AI coding assistance.

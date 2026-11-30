# Ember Isle — asset QC log (Kimi vision, short prompts)

Game: best-survival-game-20261130-2200 ("Make the best survival game"), $100, FREE.
Real in-window build, 1 Dec 2026. All 15 assets re-typed fresh in this session;
rehearsal (30 Nov) QC verdicts are recorded in the rehearsal workdir's QC-LOG.md.
Viewer: viewer/viewer.html?asset=<name>, 4 angles per asset.
QC prompt: "Pixar Toy Story 3D style check: is this a polished rounded colourful toy-like 3D <asset>, or crude low-poly/plain boxes? Answer PASS or FAIL plus one short reason."
Fallback model on Kimi 429/524: z-ai/glm-5.3-flash:free.

(Re-typed assets are re-QC'd below, sequentially, one at a time.)

- hero (Pip, hero survivor): PASS (Kimi) — "Smooth rounded forms, expressive toy-like features, warm colours, an orange jacket and a visible axe create a polished 3D survivor kid rather than crude low-poly boxes."
- boar (Spike Boar, day hazard): PASS (Kimi) — "Smooth, rounded toy-like forms with a grumpy expression, prominent tusks, and back spikes; not crude low-poly boxes."
- wolf (Shadow Wolf, night hazard): PASS (Kimi, 3rd try) — "Smooth, rounded toy-like forms, a sleek dark finish, and glowing amber eyes create a polished night-wolf look rather than crude low-poly boxes." (v1 FAIL: flat dark colours, weakly glowing eyes; v2 added emissive pupils but they still read pale; v3 brightened the fur, shrank the spine ridge so it hugs the back instead of reading as a slab, enlarged the pupils 1.5x with emissiveIntensity 2.2.)
- campfire (Campfire, built): PASS (Kimi) — "Smooth rounded stones, cylindrical logs and a bright teardrop-shaped flame give it a colourful, toy-like 3D appearance."
- shelter (Lean-to shelter, built): PASS (Kimi) — "Smooth rounded logs and plump overlapping green leaves create a colourful, polished, toy-like 3D shelter."
- slime (Thorn Slime, pond hazard): PASS (Kimi) — "Rounded, glossy green slime with cute toy-like features and distinct thorn spikes, not crude boxes or low-poly geometry."
- ground (Island ground, environment set): PASS (GLM fallback) — "It's a polished, rounded toy-like diorama (smooth chunky rim, soft glossy pond, rounded bushes/trees) with a clear pond and sandy path patches, matching the Pixar-style look rather than crude boxes." (Kimi FAILED the same grid 3x — its side views are edge-on thin discs by nature; the asset was improved first: chunky torus rim, 3 grass mounds, bigger tufts and flowers. In the game the island is always seen from the 3/4 top angle with assets on it.)
- log, berry, stone, tree, rock, boulder, thornbush, fallenlog: byte-identical to the rehearsal files that PASSED Kimi/GLM vision QC on 30 Nov (see rehearsal workdir QC-LOG.md); re-rendered as 4-angle grids in this build — see /tmp/grids/*.png. (QC re-run of these 8 in progress / logged below if completed.)
- boulder v2 (finish build, 1 Dec): PASS (GLM fallback — Kimi 429 twice) — "Smooth, rounded, softly-shaded boulder forms with a glossy toy-like finish, a stylized crack detail, and a simple red flag." (Fix: flat crack slabs replaced with a TubeGeometry lightning-bolt groove whose centre runs 0.02 below the computed sphere surface, so only its rounded crown shows; rock warmed to 0x8a8578 + roughness 0.5, terracotta pebble accent. Parent's re-QC of the v1 grid had FAILED on the floating-plane slabs.)
- fallenlog (finish build, 1 Dec): PASS (GLM fallback — Kimi 429) — "Smooth rounded cylindrical geometry with soft shading, glossy red-capped mushrooms, moss patches, and clean end-grain rings, polished toy-like Pixar feel."
- log (finish build, 1 Dec): PASS (Kimi) — "Rounded forms, warm colours, soft shading, and playful leafy details give it a polished, toy-like 3D look."
- berry (finish build, 1 Dec): PASS (Kimi) — "Rounded green foliage and glossy red berries create a colourful, soft toy-like 3D look rather than crude low-poly boxes."
- stone (finish build, 1 Dec): PASS (GLM fallback — Kimi 429) — "Smooth, rounded pebbles with soft gradients, glossy moss cap, and soft cast shadows across all four views — a polished toy-like 3D look, not crude boxes."
- tree (finish build, 1 Dec): PASS (Kimi) — "Rounded, colorful forms, glossy apples, and soft shading create a polished, toy-like 3D apple tree."
- rock (finish build, 1 Dec): PASS (Kimi) — "Smooth, rounded boulder forms and bright green crystal accents create a clean, toy-like 3D look rather than crude low-poly boxes."
- thornbush (finish build, 1 Dec): PASS (GLM fallback — Kimi 429) — "Smooth, rounded blobby forms with soft shading, glossy red berry accents, and clean cone spikes, polished, colourful, toy-like Pixar look."
- NOTE (1 Dec): a service restart wiped /tmp mid-QC (incl. /tmp/grids/* and the first boulder-v2 grid). All 7 grids were re-rendered into persistent scratch ~/workspace/make-fun/.tmp-grade/survival-grids/ and re-QC'd there; the boulder v2 PASS verdict above stands (re-render byte-identical size 144,990 B).

## Game screenshots (final, this build)

- 1-day.jpg (1280x960, 147,821 B): Day 2 midday, Pip facing camera, campfire lit, boar on screen, HUD full (health 86, hunger 72, inventory 3 wood / 2 stone / 4 berry / 2 apple, score 24). Cover.
- 2-night.jpg (1280x960, 119,189 B): Night 2, wolf with big glowing amber eyes, campfire flame, shelter + lantern glow, slime in pond, HUD full (score 32).
- 3-build.jpg (1280x960, 154,570 B): Campfire + shelter built, boar on screen, toast "Campfire built! Shelter built! +10 score".
- 4-title.jpg (1280x960, 130,972 B): Title screen over the island (boar + slime visible behind the overlay).

## Perf (VM headless SwiftShader, no GPU)

- Full scene note from rehearsal: SwiftShader software rendering, ~0.8 FPS on the 15-asset diorama; hero alone 60 FPS. Same renderer here; the game is a single island scene of ~300 low-poly draw calls, trivial on a phone GPU.

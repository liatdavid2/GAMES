# KIDS SPACE — Neon Galaxy / AR WORLD + DRAW WORLD edition

A private, static browser playground with ten games and integrated learning. No account, application backend, database server, API keys or advertising. The supplied AR WORLD uses MediaPipe and downloads tracking models.

## Run locally

Extract the ZIP, open a terminal in the folder containing index.html, and run:

```cmd
python -m http.server 8080
```

Open http://localhost:8080. Camera access and the parental PIN require HTTPS or localhost.

## Deploy to GitHub Pages

Copy all extracted files into the published directory (for example, GAMES/kids-space/). Keep index.html at that directory's root. For a new repository, enable Settings → Pages → Deploy from a branch → main → / (root). If Pages is already configured, no additional build step is required.

## Play and learn

- Open any of the ten games. Math and English exercises are enabled by default, alternating after each correctly answered exercise.
- One age-appropriate math or English exercise appears before each game starts (including when opening an AR World page or Draw World). A correct answer unlocks the game and resets the counter. Another exercise appears after every 5 minutes of active play. In mixed mode, math and English alternate. The global and per-game parent opt-outs still apply.
- Parent Settings is protected by a locally stored PIN. Parents can turn all exercises off for a profile, or choose Math, English, both, or no exercises per game. Children cannot disable exercises from the game screen.
- Set a child's age (3–12), difficulty, daily playtime, and allowed games. Children can select an existing player from the header without a PIN. Up to four profiles can be created on each device.
- Math questions are visual, with no instructions or narration: ages 3–4 count pictures or trace and recognize numbers; ages 5–6 add and subtract (to 10 or 20); ages 7–8 multiply and divide using exact whole-number answers (up to 5 or 10 tables); older children practice larger arithmetic and percentages. English progresses from finger/mouse letter tracing and recognition (ages 3–4), missing first letters and matching words to starting letters (ages 5–6), to picture vocabulary/definitions (ages 7–9) and sentence completion (ages 10–12). Tracing is optional practice; selecting the correct answer unlocks the game. No read-aloud or speech services. All built-in interface labels and questions are in English. Parent-entered names and custom questions remain as entered.
- Parents may add custom multiple-choice questions.
- The timer counts game time while the tab is visible, including time in the AR World selector and quiz time for the daily limit. The learning countdown pauses during a question, when leaving the game or when learning is disabled. Parent settings and the game launcher do not consume the daily game allowance.
- Games: integrated AR WORLD, Diamond Quest, Memory Match, Snake, Pattern Magic, Draw World, Bubble World, Robot Jump, Adventure World and Monster Truck.
- All 363 supplied AR asset files are included unchanged, including the original Neon Galaxy background and world illustrations. No new image assets were created.
- AR WORLD provides eight worlds, accessory tracking, animated avatars / available 2D and 3D modes, makeup effects and capture. The original AR World opens by a regular link as a top-level page (no iframe). A slim Kids Space bar provides the remaining time and a return link; its former independent challenge timer is replaced by the common five-minute learning timer. The original standalone hunt riddles are not used in this integration.
- When a quiz starts, the daily limit expires, the tab is hidden, or the player leaves AR, the standalone AR controller stops camera and microphone streams and stops any active recording. After the quiz the child can restart the camera manually. Direct opening of AR pages uses the active Kids Space profile and redirects to Kids Space when no valid profile or playtime is available. These are household controls, not a security boundary.
- DRAW WORLD opens as its own page through a normal link, like AR WORLD. Choose Color by Number, Color by Letter (English A–F), or Free Drawing. Six original Canvas coloring templates are included: butterfly, rocket, flower, fish, castle and rainbow. The palette gives color names; matching the correct region fills it and awards stars on completion. Free Drawing supports brush widths, colors, eraser and undo. All modes support PNG download. Artwork and undo history are saved locally in IndexedDB after each completed stroke, correct fill, undo or clear. My Gallery lists only the active profile’s pictures; Continue restores the editable artwork, Download exports PNG, and Delete removes the record. Save to My Gallery marks a draft as saved. Up to 50 pictures per profile; download a PNG or delete a picture when the gallery is full. The original galaxy background is reused; no new image files are included. The same local daily time and learning counter apply, and parents control Draw World independently.
- The AR model files and MediaPipe runtime are downloaded from jsDelivr and Google-hosted model endpoints, as in the supplied original project. They may require internet access and those hosts may receive ordinary request metadata. Frames are processed on the device. No application server is needed. Photos and recordings download to the device. The basic games and learning engine use no third-party runtime.
- A service worker caches the static site after its first successful load. This release uses a new cache version to refresh the English interface.

- The four new games are original Canvas games with keyboard and on-screen touch controls, no image downloads, and stars awarded to the current profile. Bubble World is a match-three bubble shooter; Robot Jump is a platformer; Adventure World is a key-collecting platform adventure; Monster Truck is a hill-driving challenge. Each has multiple replayable levels.

## My Progress
- My Progress on the home screen and game cards show the active child's saved progress. Parent Settings adds game progress and learning statistics (first-attempt correct answers and solved questions, grouped by topic).
- Diamond Quest, Bubble World, Robot Jump, Adventure World and Monster Truck resume from the beginning of the highest unlocked level/track, including when the last level was completed but Next was not pressed. Partial positions and board states are not saved. Memory Match tracks completed rounds, Snake tracks the best number of apples collected, and Pattern Magic continues its cumulative correct count and corresponding difficulty. AR World and Draw World have no numbered levels; visits and game stars are recorded, and drawing gallery editing works as before.
- Data is stored in each local profile, not shared between siblings. Learning statistics are cumulative from this release onward; pre-existing stars and drawings are preserved. Resetting daily time does not clear cumulative progress. There is no remote parent control or cross-device synchronization in this release.

- Snake replaces Bubble Pop; collect apples and avoid walls and your own tail with arrow keys, swipe, or the on-screen directional pad. The best apple score is saved per child. Existing Bubble Pop scores are not transferred to the new game; learning and allowed-game settings migrate. Home game cards are now compact, retaining level/score labels.

## Updating an existing GitHub Pages deployment
- Extract this ZIP over the existing published directory and commit/push all changed files. The footer now shows **v21 · Refresh**. Snake replaces Bubble Pop.
- If an old game launcher remains visible, open the same site's `refresh.html?v=21`, click Refresh to v21, and then reopen the site. This unregisters only the service worker for this site and clears only its cached website files; local profiles, drawings and stage progress are untouched. Versioned JavaScript/CSS URLs and network-first fetching avoid stale files.
- If refresh.html returns 404, inspect the deployment branch/folder and wait for the successful GitHub Pages deployment. Do not clear all site data; that would erase local saves.

## Testing

```cmd
node tests/questions.cjs
node tests/learning-timer.cjs
node tests/ar-bridge.cjs
# Optional development-only Canvas test (requires @napi-rs/canvas):
node tests/draw-world.cjs
node tests/adventure-games.cjs
node tests/visual-learning.cjs
node tests/progress.cjs
node tests/snake.cjs
node tests/update-cache.cjs
```

The question generator, five-minute timer, standalone AR/Draw World controllers and drawing-region matching are tested with Node.js and simulated browser objects. The Draw World development test uses a native Canvas package; the shipped website has no dependency on it. Static HTML file references and preservation of the supplied assets were verified. Full browser, model-loading and real-camera tests remain necessary.

## Privacy and limitations

Profile settings, PIN hash, game time and progress are stored in this browser only. No syncing or server-side user accounts. Hosting providers may log normal traffic, such as IP addresses. Parental controls are not tamper-proof: clearing browser storage, changing devices or changing the device clock can bypass restrictions. Children can switch freely between existing profiles using the player selector on the home screen; creating/deleting profiles and modifying settings still require the parent PIN. Each profile has its own gallery, progress and daily timer, but free switching means a sibling can select another profile, see that profile’s drawings, and use its time allowance. There is no child authentication or encryption. Browser storage deletion, private browsing, device changes and different site URLs can cause gallery loss; download important drawings as PNG backups. Deleting a profile or all data removes its local drawings. If the PIN is lost, clearing local site data resets all profiles and settings. Existing user-entered names and questions may be in another language; updating from v1 retains explicit per-game opt-outs, changes the previous default child-choice mode to mixed learning, and applies a fixed five-minute interval.

## Mobile layout (v14)
- In-game controls use one compact horizontal menu on narrow screens: Home, time left, Practice (if enabled), and a fullscreen toggle when supported by the browser.
- Game canvases retain their aspect ratio for accurate touch controls. Layouts use the dynamic viewport height and adapt to portrait and landscape; content can scroll when necessary to keep controls accessible.
- AR World and Draw World remain standalone pages with the same compact navigation. In Draw World, **Save to Gallery** and its status appear above the drawing canvas; My Gallery still uses the existing per-player local storage.
- The browser's own address bar may remain visible on devices without the Fullscreen API.

## One-tap learning (v15)
In all games, including AR World and Draw World, a correct answer immediately closes the exercise and starts/resumes the game. Wrong answers stay open for another attempt. The same behavior applies to initial, periodic, and manually requested exercises; no separate Continue button is needed.

## Licenses and commercial release review (v16)

- Home and AR World now link to `licenses.html`. Keep that page, `THIRD_PARTY_NOTICES.txt`, and `licenses/Apache-2.0.txt` in the published package.
- MediaPipe Tasks Vision 0.10.21 and the four remotely loaded model families are documented in the notices, with model cards and license links. The library is not bundled; the exact dependency notices for its WASM builds and binary model metadata remain to be checked before redistributing them. The hair model uses a mutable latest URL.
- All bundled images are confirmed by the project owner to have been generated with ChatGPT for this project. `ASSET_INVENTORY.csv` records their paths and SHA-256 hashes. The unused video with no confirmed origin was removed, along with unused legacy branded earring identifiers. No new images were generated.
- Before a commercial launch, visually review artwork for recognizable protected characters, logos, likenesses, and any applicable usage rights. AI generation alone is not a clearance guarantee.
- Review Google's current MediaPipe privacy notice and verify network behavior of the exact pinned SDK on target devices. Google's documentation describes performance/usage metrics; confirm applicable parental consent and children's privacy requirements before launch. This notice page does not implement a consent flow or constitute legal clearance.

## Creative Worlds (v17)
- **DIY World**: interactive block builder, recipe-based pizza/cupcake/ice-cream cooking, and a nail polish/sticker design studio.
- **Science World**: simplified paint-color mixing, magnetic material sorting, and a virtual closed circuit challenge.
- The 12 launcher entries share the existing profile, daily play limit, learning preferences, entry and five-minute exercises. Completing activities earns stars and stores cumulative completion counts per profile. Creations themselves are session-only; no separate DIY gallery.
- All new content is built using HTML/CSS and JavaScript, without new external images, libraries or services.

## World launcher (v18)
The home page now contains five worlds: AR World, Draw World, DIY World, Science World, and Adventure World. The Adventure World collection contains Bubble Match (formerly Bubble World), Robot Jump, Island Quest (formerly Adventure World), Monster Truck, Diamond Quest, Memory Match, Snake, and Pattern Magic. The collection does not count as active play. Entry exercises, parent controls, timers and progression remain per game, with original saved game IDs preserved.

## Career and Building worlds (v19)
- DIY World is renamed Career World (existing internal ID and saved progress retained). It now includes a pretend doctor checkup, cooking as a chef, and nail art.
- Building World includes three separate modular assembly activities: palace, car and robot. Choose and match the parts, customize their colors, and earn stars upon completion. Creations are session-only, but cumulative completion counts and stars persist.
- Older DIY learning and lock settings are copied to Building World on first migration. The six-world launcher and all eight Adventure games remain.

## v20
The six home world cards are arranged in two equal rows of three; small screens use compact centered tiles. Adventure game menus are unchanged.

## v21 — Visual-first games
Game interfaces use large pictogram controls, visual targets, symbolic objectives and compact feedback, including Draw and AR activity controls. Original labels remain available to assistive technology. Age-five addition and subtraction include visual counters; all language-learning letters and words remain available. Parent settings are unchanged. No new image assets or speech services were added.

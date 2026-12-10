# AR WORLD — Birthday Party Edition (English)

A standalone, browser-based AR playground for a birthday party. The Neon Galaxy home page contains all eight worlds. There are no math questions, timed challenges, age selection, sign-in, or play-time limits.

## Run it on GitHub Pages

1. Extract the ZIP into a separate directory, e.g. `ar-world-birthday`, in your GitHub repository. Do not overwrite the regular AR WORLD edition.
2. Upload all files and directories, including `.nojekyll` and `index.html`.
3. Open the published HTTPS page and select a world. Allow camera access. Some avatar and video features also require microphone permission.

For local testing, run `python -m http.server 8000` in the extracted directory and open `http://localhost:8000/`.

## Features

- English interface in all eight worlds, including accessory names, makeup controls, animated characters, camera and recording messages.
- Responsive Neon Galaxy layout (four columns on desktop, three on tablet, two on mobile).
- Same original filters, makeup engine, animated characters and tracking assets as the previous edition.
- Super Powers (⚡ in each world’s accessory studio): 27 palm effects including 20 new delicate variations, plus 6 independently selectable Magic Fingers effects. Open a palm to charge animated effects over about two seconds; close your fist to shrink them. Track up to two hands. No persistent trails. Effects are included in saved photos and videos.
- Photos and videos are saved only to the device; no accounts, social feed or built-in sharing.
- Videos: high-quality 480p, up to 30 fps, up to five minutes. No application-imposed file-size limit.
- All processing is client-side. Internet access is required to load the existing tracking models from their CDNs. Camera footage is processed locally.
- No math/learning timer or age-selection state is loaded.

Camera, microphone, and real-device layout should be checked on the party phones/tablets before the event. The archive does not deploy anything automatically.

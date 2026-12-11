# AR WORLD — Birthday Party Edition (English)

A standalone, browser-based AR playground for a birthday party. The Neon Galaxy home page contains all ten worlds. There are no math questions, timed challenges, age selection, sign-in, or play-time limits.

## Run it on GitHub Pages

1. Extract the ZIP into a separate directory, e.g. `ar-world-birthday`, in your GitHub repository. Do not overwrite the regular AR WORLD edition.
2. Upload all files and directories, including `.nojekyll` and `index.html`.
3. Open the published HTTPS page and select a world. Allow camera access. Some avatar and video features also require microphone permission.

For local testing, run `python -m http.server 8000` in the extracted directory and open `http://localhost:8000/`.

## Features

- English interface in all ten worlds, including accessory names, makeup controls, animated characters, camera and recording messages.
- Responsive Neon Galaxy layout (four columns on desktop, three on tablet, two on mobile).
- Same original filters, makeup engine, animated characters and tracking assets as the previous edition.
- Dedicated Super Powers world and Animal Kingdom with animated ears, animal noses and whiskers. No belts in any world.
- Magic Fingers: 16 independent fingertip effects, automatic motion-responsive growth, screen-spanning elemental streams and branching lightning, without palm effects or manual size controls.
- Photos and videos are saved only to the device; no accounts, social feed or built-in sharing.
- Videos: high-quality 720p, up to 30 fps, up to five minutes. No application-imposed file-size limit.
- All processing is client-side. Internet access is required to load the existing tracking models from their CDNs. Camera footage is processed locally.
- No math/learning timer or age-selection state is loaded.

Camera, microphone, and real-device layout should be checked on the party phones/tablets before the event. The archive does not deploy anything automatically.

## Dance Studio
Open Dance Studio from home. Connect a projector, start camera, select 1–6 dancers (default 4), then Full Screen. Seven movement-only effects using the classic Canvas glow renderer with thicker light trails; no wings or shoe effects, local photo and video capture. Real-world multi-person tracking performance depends on the device and camera view.

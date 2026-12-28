# IKIRU — Brand New Day

A bilingual, browser-local daily planner with recurring time blocks, study sessions, breaks, music, manual sleep logs and weekly progress.

## Run and deploy

Run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080. No build step or API key is required. Publish the **contents of dist** on an HTTPS static host. Keep assets in the assets directory. To refresh offline files on future releases, change the cache version in dist/sw.js.

## Daily use

Edit a block with the three-dot button. Recurring changes apply from the selected day. An overlap warning prevents double booking. Use Study to start the timer, or choose a duration before starting. A paused timer must be resumed or reset before changing activities. Five-minute breaks earn no study credit.

Select the profile button to switch language, set a name, or export a JSON backup. Import replaces the current browser data after confirmation. Backups include sleep and activity history. Keep them private. Data is stored per browser and site address. Local music files need to be selected again after a refresh.

## Verification

Run `node check.cjs` for the calendar, conflict, XP, resume and storage tests. To verify offline support, load over HTTPS, wait for service worker installation and reload offline. Installation support varies by browser. Sleep logs estimate time in bed from entered clock times. The app has no cloud sync or payment service.

## 3D skyline

Today and Zen share a Three.js renderer. Moving across the scene changes the viewing angle. More routine completions illuminate more windows. View 2D restores the illustrated background. Reduced-motion settings hold the camera still. The app uses a local copy of Three.js r180 from the official mrdoob/three.js release, with its MIT license in dist/vendor/LICENSE. No CDN or build command is required.
Browsers without WebGL 2 use the same Three.js perspective camera with a simpler Canvas 2D renderer at up to 15 fps. If graphics initialization fails, the original illustration remains.
Routine activity shows the last 365 local dates, with 0, 1, 2, 3 or 4+ routine completions per square. Use arrow keys or select a day to read its count.

## Focus
Study starts at 25 minutes and Work at 50. Change the duration before starting, or launch a session from a study or work block. Timed breaks restore the previous goal and duration. Daily totals use completed sessions only. Earlier sessions without mode information count as Study.
Focus and Zen use the supplied still wallpapers in dist/assets/study.webp and dist/assets/work.webp. Zen remembers its skyline setting independently of Today.

## Landing page
The root opens the monochrome scroll experience. app.html opens Today directly. The katana uses Three.js transforms and perspective projection with a Canvas 2D ink renderer. It redraws on scroll and resize. Motion off switches between still poses. Installed shortcuts open the dashboard.

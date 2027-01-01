# Civic screen: handoff, 1 January 2027

**For the Claude reading this:** the user is moving this project here from another Claude account. Read this file first, then `design/launcher-plan.md`. `reference/original-handoff.md` is the first brief, with the panel's details and photos. Where they differ, this file is newer.

## What the user asked you to do now
1. Put this folder in a repo on the user's own GitHub.
2. Host it on the user's own Vercel.
3. Help them test it properly.

Confirm the GitHub and Vercel accounts, the repo name and private or public before creating anything. Suggest a **private** repo.

## What this is
A custom home screen for the aftermarket Android panel in the user's white 2013 Honda Civic Rebirth. A web page (this design) will run inside a thin Android launcher app that becomes the panel's default home app. **The design works as a preview. The launcher is not built. Nothing has run on the panel.**

## How to work with this user
- Short, simple, direct answers. No long tables or jargon. Give clickable links.
- **Everything must be free.** Name every limitation. Warn before any step that could cost money.
- They review visually and want it to look like real Apple iOS 26, not "AI generated". Check every screen yourself before showing it.
- Never submit, publish, send or accept terms for them without a clear yes. Passwords are theirs to type.

## Files
- `design/prototype/` is the finished static site. This is what gets hosted. No build is needed.
- `design/home6.js` generates `prototype/index.html`: run `node home6.js` inside `design/`. **Do not edit index.html by hand.** It chains home5.js, home3.js and app.js, with screens in `ios.js` and icons in `icons6.js`. `urls*.json`, `assets/`, `project/` and `local/` only keep that old chain working.
- Edit these directly: `prototype/ios.css`, `proto.css`, `run.js` (renderer, page buttons, app swiping), `car3d.js` (3D car, lights, wheels), `glass.js` (glass effect). Run home6.js afterwards so their `?v=` changes.
- `vercel.json` serves `design/prototype` and asks search engines not to list it.
- `panel-test/` is a small Android app that checks what the panel allows. `.github/workflows/panel-test.yml` builds it free on GitHub.
- `reference/` is for you only. `.gitignore` keeps it out of the repo.
- Local preview: `python serve.py .` inside `design/`, then http://localhost:8771/prototype/

## What works in the preview
- Start: the 3D car turns fully while a female voice says "Hey Ansab, we're ready to take off. Please fasten your seatbelt", then the home screen appears. No greeting text, by request.
- Home: trip time and distance card, and a bar with Navigation, iPhone, Apps, music, Call, Settings, Screen off. Any tap wakes the screen.
- Day and night follow Pakistan time: 6:00 to 18:00 day, otherwise night with lights on.
- The car changes view every 45 seconds. Wheels turn only when the speed is above zero.
- iPhone opens a CarPlay sample with a floating Home button. Apps opens a swipeable grid. The trip card opens car information.
- With the iPhone disconnected, the home screen stays the same and only phone features show a message.
- The Android bar is hidden and the design fills 1024x600.
- Preview buttons (day, night, drive, disconnect iPhone) appear when the **mouse** reaches the bottom edge. They cannot be reached by touch.

**All data is sample data:** songs, contacts, apps, places, routes and car readings.

## Firm decisions
- Background: the NASA hangar photo. Lahore road photos were tried and rejected. Do not change it.
- iOS 26 glass icons. Earlier "stylish" icons were rejected. Bar and trip card corners stay less rounded.
- No Android launcher or bars visible. Our app is the default home app; the user will grant "display over other apps".
- **CarPlay already works on this panel** through DiPlay (github.com/shihabal3amri/DiPlay, free, separate app), which the user set up through the paid Ignis app. Leave it installed and its settings alone. Our iPhone button only opens it.
- Navigation, Call and Music keep our own designs. CarPlay is only the backup if the panel blocks one.
- Do not repeat what the car's meter already shows. Wheels may use speed without showing it.
- Car data is read only. Never clear fault codes, never cut the engine.

## Hooks the launcher must provide
`Car.openSettings()`, `Car.openApps()`, `Car.openCarPlay()` on `window.Car`, and calls to `window.carData({speed, temp, volt, load, air, kml, codes})`. Without them the page shows its own samples. `codes` is a list. Connected or not is set with `phone(true/false)` on the app object.

## Hosting notes
- The link would be open to anyone who has it, and the greeting says the user's name. Tell them. A login is needed before any live location is added.
- Test the hosted page for the 3D car, the voice (browsers need one tap first and voices differ by device), day and night, every button, and a phone.
- The 3D car needs internet and loads from Sketchfab's viewer, whose labels and icons may appear. That is their credit: do not cover it.
- Keep the credits: 3D car Nieve5677 (CC BY), car photo NaBUru38 (CC BY 3.0), hangar NASA Goddard (CC BY 2.0), map OpenStreetMap. They currently sit in the preview buttons bar, so give them a permanent place, such as the car information page.

## Panel test app
The code is written but has **never been compiled or run**. Expect to fix small build errors. It has no internet permission and changes no settings. Build it with the workflow, give the user the APK, and have them run tests 1 to 6 while parked and send photos. This decides which designs can become real.

## Still to do
1. Host and test.
2. Build and run the panel test app. Also get a photo of the panel's app list (for DiPlay's exact package name).
3. Store the 3D car on the panel: the user downloads the free model from Sketchfab, signed in as themselves. Model id a74958d963c34845908a2ce893f68937. This also removes Sketchfab's labels.
4. Lighter version. The panel is a slow quad A7, 32-bit, 1024x600, probably Android 9, so live 3D and blur are probably too heavy. Likely answer: pre-rendered frames and pre-blurred images, working offline.
5. Launcher app, built on GitHub Actions: default home, starts at boot, hides bars, floating Home button, app list, crash-safe way back to the original launcher.
6. Real data: Bluetooth calls, contacts and music; installed apps; GPS; ELM327 scanner. Navigation needs free map, search and routing, without live traffic.
7. More natural greeting voice. Option discussed: Kokoro (free, about 120 MB) to make one audio file.
8. Car tracker on a web dashboard behind a login, read only. Company unknown. Credentials only in Vercel environment variables.

Ideas suggested but not agreed: find my car, service reminders, battery and engine warnings, Home and Work buttons, trip history. The user may also send photos of their own car for a closer 3D model.

## Never do on the panel
Do not press "default settings", "Android upgrade" or "MCU upgrade", and do not guess factory codes.

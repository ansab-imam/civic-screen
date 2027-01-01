# Car app (launcher) requirements
- Our app is the panel's default home app and starts at boot. No Android launcher shows.
- Android status and navigation bars stay hidden (immersive, re-hidden whenever they appear). No swipe-down bar in our design.
- The owner will grant "display over other apps": use it for a small Home button on top of other apps, so there is a way back without Android's bar.
- Hooks: Car.openSettings(), Car.openApps() (list installed apps with their own icons, tap to open), window.carData({...}).
- Keep a way out: Settings must stay reachable so the original launcher can be chosen again.
- Check in the car: whether the panel allows hiding its bar; reverse camera and volume pop-up belong to the panel, do not block them.
- Never press "default settings", "Android upgrade" or "MCU upgrade"; never guess factory codes.

## Phone on the panel (how Ignis does it)
- Ignis does not include this. It opens DiPlay (github.com/shihabal3amri/DiPlay, package com.shihab.diplay): free, GPL-3.0, CarPlay receiver, no dongle. Keep it a separate app that our iPhone button opens.
- Android 7+. Wired is the safe choice; wireless uses Bluetooth plus the panel's hotspot and varies by panel. Made for BYD cars; others unsupported. Not Apple certified: an iOS update could stop it.
- CONFIRMED by the owner on 2027-01-01: it already works on this panel through Ignis. Leave it installed and its settings alone; our iPhone button only opens it (Car.openCarPlay()). First check in the car: its exact package name.
- Our floating Home button must show on top of it.
- CarPlay shows CarPlay apps only. It is not a full copy of the phone screen.

## Decision, 2027-01-01
- Navigation, Call and Music keep our own designs. CarPlay is only the backup, per feature, if the panel blocks ours.
- Call and Music: test whether the panel lets our app read contacts, place calls and control songs over Bluetooth.
- Navigation: our own map needs free map data, search and routing. No free live traffic; tell the owner.

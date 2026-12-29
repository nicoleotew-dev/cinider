# Cinider Android TV v1.0.3

- Release date: 2026-12-29
- `versionName`: 1.0.3
- `versionCode`: 4
- Package: `com.cinider.app`
- Signing: release-signed

## Changes

- Added native WebView host filtering, user-initiated external browser handoff, popup suppression, and redirect/ad request blocking.
- Added a native retry dialog for main-app load errors and reload-on-reconnect handling.
- Improved Android TV remote focus/back behavior, including return-to-section scroll restoration, direct sidebar navigation, and episode/server panel focus.
- Hiding the player bar now focuses the embed; Android remote commands can reach the focused embed controls.
- Reduced home hero and poster shelf heights for denser browsing.
- Disabled the app's ad banners and sponsored smartlink card in the native Android build.

## Android TV navigation and network policy

The app's native origin is derived from Capacitor's Android scheme and hostname: `https://localhost`. Allowed external resource hosts are exact matches for:

- `api.themoviedb.org`, `image.tmdb.org`
- `fonts.googleapis.com`, `fonts.gstatic.com`
- `ntfy.sh`, `iptv-org.github.io`
- `pipedapi.kavin.rocks`, `pipedapi.adminforge.de`, `api.piped.private.coffee`, `pipedapi.reallyaweso.me`
- `www.youtube-nocookie.com`, `img.youtube.com`
- `api.qrserver.com`, `static.wixstatic.com`
- `vidzen.fun`, `cinesrc.st`, `vidy.st`, `vidlink.pro`, `embedmaster.link`, `anigato.lol`
- The currently selected player host, registered by the app for the active embed only

The app's known advertising hosts `bancadeltempoidea.org` and `directyp.org` (including their subdomains) are blocked. Other unlisted resource hosts are blocked and logged; a user-triggered external HTTP(S) link opens in the system browser instead of navigating the WebView.

## Install

Install with Android Debug Bridge:

```sh
adb install -r Cinider-Android-TV-v1.0.3.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Verification and limitations

- The Android web bundle, signed release APK, and release AAB were built.
- APK signature, package/version metadata, Leanback category, and Android TV banner were checked.
- No Android TV device or emulator was available, so remote-control behavior and playback were not physically exercised.
- Strict host filtering can prevent a player or custom IPTV playlist from loading media hosted on a third-party CDN that is not listed above. The currently selected embed host itself is allowed.
- This build environment has no Base44 app ID or backend URL configured; features requiring that backend were not verified.

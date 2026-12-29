# Cinider Android TV v1.0.5

- Release date: 2026-12-29
- `versionName`: 1.0.5
- `versionCode`: 6
- Package: `com.cinider.app`
- Signing: release-signed

## Changes

- Added four isolated native ad placements across a responsive footer on app pages and enabled third-party cookies for ad delivery. Children profiles remain ad-free.
- Kept banner clicks user-triggered and constrained by the native navigation policy; popups remain disabled.
- Added the saved “My server” option to the in-player server picker and tightened custom server URL validation to HTTPS.
- Added Previous episode navigation, including moving to the previous season's final episode.
- Changed BACK at Home to show the exit confirmation; other pages return to their prior in-app history entry, with Home as the fallback.
- Retained player-frame navigation restrictions for the selected provider: `vidzen.fun`, `cinesrc.st`, `vidy.st`, `vidlink.pro`, `embedmaster.link`, and `anigato.lol`.
- Retained native main-app host filtering, external-link handoff, offline retry, and reload-on-reconnect behavior.
- The branded splash remains exactly six seconds on its first display per session; route data loading continues behind it.
- Retained Android TV remote focus/back improvements, direct sidebar navigation, episode/server focus, and embed control focus.

## Android TV navigation and network policy

The app's native origin is derived from Capacitor's Android scheme and hostname: `https://localhost`. Allowed external resource hosts are exact matches for:

- `api.themoviedb.org`, `image.tmdb.org`
- `fonts.googleapis.com`, `fonts.gstatic.com`
- `ntfy.sh`, `iptv-org.github.io`
- `pipedapi.kavin.rocks`, `pipedapi.adminforge.de`, `api.piped.private.coffee`, `pipedapi.reallyaweso.me`
- `www.youtube-nocookie.com`, `img.youtube.com`
- `api.qrserver.com`, `static.wixstatic.com`
- `vidzen.fun`, `cinesrc.st`, `vidy.st`, `vidlink.pro`, `embedmaster.link`, `anigato.lol`
- `bancadeltempoidea.org` and its subdomains, for ad resources
- The selected player's host and subdomains, for its media resources
- The currently selected player host, registered by the app for the active embed only

`directyp.org` and its subdomains remain blocked from WebView resources and navigation. Other unlisted resource hosts are blocked and logged; user-triggered external HTTP(S) links open in the system browser instead of navigating the WebView. Player-frame navigation is limited to the currently selected provider.

## Install

Install with Android Debug Bridge:

```sh
adb install -r Cinider-Android-TV-v1.0.5.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Verification and limitations

- The Android web bundle, signed release APK, and release AAB were built.
- APK signature, package/version metadata, Leanback category, Android TV banner, and AAB structure were checked.
- No Android TV device or emulator was available, so app launch, ad display, remote-control behavior, and playback were not physically exercised. The configured ad script endpoint returned no content (HTTP 403 with Android-browser headers) during build-environment checks; actual ad fill depends on the provider restoring access and was not verified.
- Strict host filtering can prevent a player or custom IPTV playlist from loading media hosted on a third-party CDN that is not listed above.
- This build environment has no Base44 app ID or backend URL configured; features requiring that backend were not verified.

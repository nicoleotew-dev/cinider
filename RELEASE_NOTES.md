# Cinider Android TV v1.0.4

- Release date: 2026-12-29
- `versionName`: 1.0.4
- `versionCode`: 5
- Package: `com.cinider.app`
- Signing: release-signed

## Changes

- Re-enabled the in-app banner placements and sponsored card on Android; children profiles remain ad-free.
- Ad assets load from the configured ad script host. Tapping the sponsored link opens it in the system browser rather than replacing Cinider.
- Restricted player-frame navigation to the selected embed provider. Supported providers: `vidzen.fun`, `cinesrc.st`, `vidy.st`, `vidlink.pro`, `embedmaster.link`, and `anigato.lol`.
- Kept popup/new-window suppression without replacing Capacitor's WebChromeClient; document-start guard setup failures are logged without preventing app startup.
- Retained native main-app host filtering, external-link handoff, offline retry, and reload-on-reconnect behavior.
- Retained Android TV remote focus/back improvements, including return-to-section scroll restoration, direct sidebar navigation, episode/server focus, and embed control focus.
- Retained compact home hero and poster shelves.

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
- The currently selected player host, registered by the app for the active embed only

`directyp.org` and its subdomains remain blocked from WebView resources and navigation. Other unlisted resource hosts are blocked and logged; user-triggered external HTTP(S) links open in the system browser instead of navigating the WebView. Player-frame navigation is limited to the currently selected provider.

## Install

Install with Android Debug Bridge:

```sh
adb install -r Cinider-Android-TV-v1.0.4.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Verification and limitations

- The Android web bundle, signed release APK, and release AAB were built.
- APK signature, package/version metadata, Leanback category, Android TV banner, and AAB structure were checked.
- No Android TV device or emulator was available, so app launch, ad display, remote-control behavior, and playback were not physically exercised.
- Strict host filtering can prevent a player or custom IPTV playlist from loading media hosted on a third-party CDN that is not listed above.
- This build environment has no Base44 app ID or backend URL configured; features requiring that backend were not verified.

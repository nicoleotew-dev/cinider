# Cinider Android TV v1.0.6

- Release date: 2026-12-29
- `versionName`: 1.0.6
- `versionCode`: 7
- Package: `com.cinider.app`
- Signing: release-signed

## Changes

- Added a native TV-friendly permission prompt for cross-origin top-level navigation, external schemes, and popup creation. Allow/deny choices can be remembered per host.
- Allowed ordinary WebView redirects and external resource requests; no host allowlist or ad-host request block remains.
- Added a child WebView for approved popups; BACK closes prompts/popups first and returns from external pages through WebView history.
- Kept same-origin Cinider navigation silent and preserved the native offline retry behavior.
- Retained four responsive, isolated ad placements on app-page footers and third-party cookie support; children profiles remain ad-free.
- Retained custom server selection, previous-episode controls, Home exit confirmation, six-second first-session splash, and Android TV remote improvements.
- Fixed the Android WebView asset base path and kept internal Capacitor navigation in the app.
- Replaced the placeholder logo in app branding, PWA icons, Android launcher/adaptive icons, TV banner, and splash artwork.

## Navigation permission behavior

- Same-origin navigation within Cinider proceeds without a prompt.
- Cross-origin top-level HTTP(S) links and automatic redirects show a native Allow/Deny dialog. Allow loads the URL in the WebView; Deny leaves the current page open.
- Non-HTTP(S) top-level links ask before opening through Android `ACTION_VIEW`.
- Popups ask before a child WebView is created. Its subsequent cross-origin top-level navigation is gated separately.
- “Remember for host” persists the chosen allow/deny decision in private app preferences.
- Cross-origin subframe/resource requests are allowed so player embeds and ad creatives can load. Android WebView does not expose a frame handle that can be resumed after an asynchronous dialog, so those subframe navigations are not individually gated.

## Install

Install with Android Debug Bridge:

```sh
adb install -r Cinider-Android-TV-v1.0.6.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Verification and limitations

- The Android web bundle, signed release APK, and release AAB were built.
- APK signature, package/version metadata, Leanback category, Android TV banner, and AAB structure were checked.
- Both release downloads were checked over HTTP.
- No Android TV device or emulator was available, so the permission dialog, popup window, ad display, and remote-control behavior were not physically exercised.
- The configured ad script endpoint returned no content (HTTP 403 with Android-browser headers) in build-environment checks; actual ad fill depends on the provider restoring access and was not verified.
- This build environment has no Base44 app ID or backend URL configured; features requiring that backend were not verified.

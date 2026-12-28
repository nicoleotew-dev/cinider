# Cinider Android TV v1.0.0

- Release date: 2026-12-28
- First public release
- `versionName`: 1.0.0
- `versionCode`: 1
- Package: `com.cinider.app`

## Included

- Existing Cinider web application packaged in the Capacitor Android wrapper.
- Android TV Leanback launcher category and D-pad navigation support.
- TV remote BACK/exit handling and player media-key controls.
- Release APK and Android App Bundle signed with the Cinider release certificate.

## Install

Install with Android Debug Bridge:

```sh
adb install Cinider-Android-TV-v1.0.0.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Known limitations and verification

- The APK and AAB were built and signed locally; APK signature, package ID, version, Leanback category, and banner manifest metadata were checked.
- No physical Android TV device test was available.
- The project has no Base44 app ID or backend URL configured in this build environment. Features requiring the Base44 backend may not work until the app is built with its deployment configuration.
- The official uploaded Cinider logo was not available as a workspace file during this release. The Android TV banner currently references the existing launcher icon; branding artwork should be replaced when the official asset is supplied.
- Release minification is disabled to keep Android release packaging stable in the constrained build environment; this does not remove application functionality.

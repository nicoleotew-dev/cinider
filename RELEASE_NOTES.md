# Cinider Android TV v1.0.2

- Release date: 2026-12-28
- Blank-screen and branding hotfix
- `versionName`: 1.0.2
- `versionCode`: 3
- Package: `com.cinider.app`

## Changes

- Fixed the Android WebView asset base path so the application JavaScript and styles load from the packaged asset root.
- Use hash-based client routing in the native Capacitor app so internal navigation stays in the app.
- Replaced the placeholder logo with the supplied Cinider logo in app branding, PWA icons, Android launcher/adaptive icons, TV banner, and native splash artwork.
- Put the React Query provider above the app's AuthProvider, which uses React Query hooks during initial render.

## Install

Install with Android Debug Bridge:

```sh
adb install -r Cinider-Android-TV-v1.0.2.apk
```

Alternatively, transfer the APK to the Android TV device and install it through a sideloading file manager after enabling installation from unknown sources.

## Verification and limitations

- The native web bundle was built with root-relative asset URLs and synced into Capacitor.
- The signed APK and AAB were built; APK signature, package/version, Leanback category, and banner resource were checked.
- Both release downloads were checked over HTTP.
- No physical Android TV device was available for hands-on testing.
- Base44 app credentials/backend configuration are not present in this workspace; backend-dependent features require the app's configured Base44 deployment.

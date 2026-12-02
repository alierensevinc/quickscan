# QR Code Scanner

A fast, compact QR code scanner for iOS using native SF Pro typography, built with **Expo SDK 58**, **React Native 0.88**, and **React 19**.

## Features

- **Scan** QR codes with the camera (pinch to zoom, flashlight) or from a photo in the gallery.
- **Smart actions & safety**: open links (with warnings for HTTP, shortened, and suspicious URLs), copy Wi‑Fi passwords, call, email, SMS, open locations in Maps, contact cards, or search plain text.
- **History** of every scan, stored locally with MMKV v4 (Nitro Modules). Rescanning a code moves it to the top instead of duplicating it.
- **Search & favorites**: filter history by content or name, pin favorites to the top.
- **Create & share** your own QR codes, rename items, copy or share their content.
- **Settings & Dark Mode**: System / Light / Dark theme selector, haptic feedback toggle, clear scan history, and native App Store review prompt.

## Running on iPhone (Standalone, without Metro)

The Xcode scheme is preconfigured to launch in **Release** mode so the JavaScript bundle is embedded inside the app and runs standalone without Metro (even after unplugging the cable).

### Option 1 — Xcode (recommended)
```bash
npm install
npm run ios:xcode
```
Connect your iPhone, select it as the destination in Xcode, and press **Run (`⌘R`)**.

### Option 2 — CLI
```bash
npm install
npm run ios:device
```

If you change native dependencies or `app.json`, regenerate the iOS project:
```bash
npm run ios:prebuild:clean
```

## Project structure

```
App.js                     Navigation, theme provider, splash screen
plugins/                   Expo config plugins (Release launch scheme)
src/screens/               HomeScreen, OnboardingScreen, SettingsScreen
src/components/            CameraScanner, modals, action sheet, UI primitives
src/hooks/                 useScanHistory (state, search, favorites, MMKV sync)
src/utils/storage.js       MMKV v4 persistence (history, theme, haptics, review)
src/utils/parseQR.js       QR content parser & unsafe URL detector
src/utils/qrActions.js     Clipboard, haptics, and safe URL confirmation helpers
src/utils/storeReview.js   App Store review prompt logic
```

## Checks

```bash
npm run check
npm run lint
```

## Roadmap

See [ROADMAP.md](./ROADMAP.md).

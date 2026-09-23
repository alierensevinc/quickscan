# QR Code Scanner

A fast, minimal QR code scanner for iOS, built with **Expo SDK 57**, **React Native 0.86** and **React 19**.

## Features

- **Scan** QR codes with the camera (pinch to zoom, flashlight) or from a photo in the gallery.
- **Smart actions** based on the content: open links, copy Wi‑Fi passwords, call, email, SMS, open locations in Maps, contact cards, or search plain text.
- **History** of every scan, stored locally with MMKV. Rescanning a code moves it to the top instead of duplicating it.
- **Search & favorites**: filter history by content or name, pin favorites to the top.
- **Create & share** your own QR codes, rename items, copy or share their content.

## Getting started

```bash
npm install
npx expo run:ios --device
```

The app uses a development build (`expo-dev-client`), not Expo Go. Once installed, start Metro with:

```bash
npx expo start --dev-client
```

You can also open `ios/QRCodeScanner.xcworkspace` in Xcode and run from there while Metro is running. The camera only works on a real device.

## Project structure

```
App.js                  Navigation, providers, font loading
src/screens/            HomeScreen (camera + history), OnboardingScreen
src/components/         UI components (see COMPONENTS.md)
src/utils/storage.js    Scan history in MMKV
src/utils/parseQR.js    Detects QR content type and its action
src/i18n/               Translations (en, tr)
```

## Checks

```bash
node scripts/check-parseQR.mjs
```

## Roadmap

See [ROADMAP.md](./ROADMAP.md).

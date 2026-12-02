# Quick Scan — QR Code Scanner

Fast, compact iOS QR code scanner using native **SF Pro** typography, built with **Expo SDK 58**, **React Native 0.88**, and **React 19**.

- **App Store:** [Quick Scan - Safe QR Scanner](https://apps.apple.com/us/app/quick-scan-safe-qr-scanner/id6758727796)
- **Bundle ID:** `com.sevincaeren.qrcodescanner`
- **Current Version:** `1.3.0` (Build `5`)

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run xcode` | Opens `ios/QRCodeScanner.xcworkspace` in Xcode |
| `npm run ios:device` | Builds & installs standalone Release (no Metro) directly onto a connected iPhone |
| `npm run ios:prebuild` | Cleanly regenerates `ios/`, runs CocoaPods, and sets Xcode Launch scheme to `Release` |
| `npm run check` | Runs QR parser & unsafe URL checks (`scripts/check-parseQR.mjs`) |
| `npm run lint` | Runs ESLint |
| `npm run format` | Formats all files with Prettier |

---

## Running on iPhone (Standalone — No Metro)

The Xcode scheme is preconfigured to launch in **Release** mode (`plugins/withReleaseLaunchScheme.js`), embedding the JS bundle inside the `.app` so it runs completely without Metro — even after unplugging the cable.

**Option 1 — Xcode (recommended):**
```bash
npm run xcode
```
Select your connected iPhone and press **Run (`⌘R`)**.

**Option 2 — Terminal:**
```bash
npm run ios:device
```

---

## Adding or Updating Packages

1. **Install Expo/RN packages via Expo CLI** so versions match Expo SDK 58:
   ```bash
   npx expo install <package-name>
   ```
   *(For pure JS packages, `npm install <package-name>` is fine.)*
2. **If the package includes native iOS code or an `app.json` plugin:**
   - Add its plugin config (if any) to `app.json`.
   - Regenerate the iOS project and Pods:
     ```bash
     npm run ios:prebuild
     ```
   - `plugins/withReleaseLaunchScheme.js` automatically keeps Xcode's `LaunchAction` set to `Release`.
3. **Verify before running:**
   ```bash
   npm run check && npm run lint
   ```

---

## New Release / Xcode Archive Checklist

Update and check these items **before** archiving in Xcode for TestFlight / App Store Connect:

1. **Bump version & build number:**
   - `app.json`: increment `expo.ios.buildNumber` on every upload (e.g. `"5"` → `"6"`) and update `expo.version` if shipping a new version (e.g. `"1.3.0"` → `"1.3.1"`).
   - `package.json`: keep `"version"` matched with `app.json`.
2. **Switch AdMob to production ads (`src/config/ads.js`):**
   - Set `export const USE_TEST_ADS = false;` before archiving.
   - Keep `USE_TEST_ADS = true` while testing locally on your own iPhone to prevent invalid-traffic clicks on live units.
3. **Regenerate native iOS project (required after any `app.json` or native package edit):**
   ```bash
   npm run ios:prebuild
   ```
4. **Run checks:**
   ```bash
   npm run check && npm run lint
   ```
5. **Archive & Upload via Xcode:**
   - Run `npm run xcode`.
   - Select **Any iOS Device (arm64)** as the destination.
   - Click **Product → Archive** → **Distribute App → App Store Connect**.
6. **App Store Connect (when permissions/SDKs change):**
   - Confirm **App Privacy** matches active SDKs (Google AdMob: `Device ID` + `Advertising Data`, `Used for Tracking = Yes`).
   - Confirm **Privacy Policy URL** (`https://alierensevinc.github.io/quickscan/privacy-policy`) and AdMob **GDPR/UMP** message are published.

---

## Project Structure

```text
App.js                         Navigation, ThemeProvider, AdsProvider, splash screen
app.json                       Expo config, version/buildNumber, permissions, AdMob plugin
plugins/
  withReleaseLaunchScheme.js   Forces Xcode LaunchAction to Release on prebuild
src/
  config/ads.js                AdMob unit IDs, USE_TEST_ADS toggle, interstitial cooldown rules
  context/
    AdsContext.js              Google UMP (GDPR) -> iOS ATT -> Mobile Ads SDK init
    ThemeContext.js            System / Light / Dark mode persisted in MMKV
  screens/
    HomeScreen.jsx             Camera scanner, history sheet, banner & interstitial ads
    OnboardingScreen.jsx       First-launch onboarding & camera permission
    SettingsScreen.jsx         Theme, haptics, clear history, rate app, ad privacy
  components/
    AdBanner.jsx               Collapsible AdMob Banner / MREC wrapper
    CameraScanner.jsx          CameraView, pinch-to-zoom, flash, gallery & settings controls
    ModalCard.jsx              Shared modal container
    ScanResultModal.jsx        Parsed QR details, unsafe URL alert, MREC ad
    CreateQRModal.jsx          Create custom QR code
    ShareQRModal.jsx           Display & share QR code (Skia)
    EditNameModal.jsx          Rename saved history item
    ItemActionSheet.jsx        History item actions bottom sheet
  hooks/
    useScanHistory.js          MMKV-synced scan history, search & favorites
    useInterstitialAd.js       Preloaded interstitial with MMKV cooldown & camera lock
  utils/
    parseQR.js                 QR content parser & unsafe URL detector
    qrActions.js               Clipboard, haptics, unsafe link confirmation alert
    storage.js                 MMKV v4 persistence helpers
    storeReview.js             Auto review prompt (5 scans) & direct App Store review link
scripts/
  check-parseQR.mjs            Parser & unsafe URL verification script
```

## Roadmap

See [ROADMAP.md](./ROADMAP.md).

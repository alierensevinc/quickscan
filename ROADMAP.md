# Roadmap

Current: v1.1.0 (3) — Expo SDK 57 / RN 0.86. QR only (no barcodes, by design).

## Done

- [x] Upgrade to Expo SDK 57 / RN 0.86, fix black camera preview
- [x] Deduplicate scans — rescanning moves the existing item to the top
- [x] README rewritten for the app
- [x] Smart result types — Wi‑Fi, URL, email, phone, SMS, location, contact (vCard/MeCard), text search
- [x] History search
- [x] Favorites, pinned to the top of history
- [x] Removed barcode wording (onboarding, camera permission text)

## Next

- [ ] **Merge `chore/expo-sdk-57-upgrade`** after a TestFlight build.
- [ ] **Join Wi‑Fi directly** — needs a native module (`NEHotspotConfiguration`); today only the password is copied.
- [ ] **Add contact to Contacts** — needs `expo-contacts`; today a contact QR offers Call / Email.
- [ ] **Unsafe URL warning** — show the full domain and ask before opening non‑HTTPS / shortened links.

## Ideas (unscheduled)

- Export history as CSV via share sheet.
- Swipe to delete + undo toast.
- Home screen widget for "scan" / last item (`@niondigital/widgets-expo-config-plugin` is already installed).
- Custom QR styling (colors, logo) in the create screen — `react-native-qrcode-skia` supports it.
- Use the existing i18n setup (en/tr) in the screens — texts are hardcoded English today.
- Android release.
- Ask for a store review after N successful scans (`expo-store-review` is installed).

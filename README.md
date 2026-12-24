# Vue Telegram Mini App reference

This repository is a Vue 3 demo of the official [Telegram Mini Apps](https://core.telegram.org/bots/webapps) JavaScript API (`Telegram.WebApp`). It is meant to be read as a small, current reference: capability checks, native controls, storage, device APIs, and browser fallbacks.

The Mini App loads the official SDK from Telegram:

```html
<script src="https://telegram.org/js/telegram-web-app.js?65"></script>
```

## What the demo covers

| Area | APIs |
| --- | --- |
| Runtime | `version`, `platform`, `isVersionAtLeast`, `initData` / `initDataUnsafe`, `isActive` |
| Viewport | `expand`, `close`, viewport heights, fullscreen, orientation lock, vertical swipes, closing confirmation |
| Safe area | `safeAreaInset`, `contentSafeAreaInset`, matching CSS variables |
| Theme | `themeParams`, `setHeaderColor`, `setBackgroundColor`, `setBottomBarColor` |
| Buttons | `MainButton`, `SecondaryButton`, `BackButton`, `SettingsButton` |
| Haptics | `impactOccurred`, `notificationOccurred`, `selectionChanged` |
| Dialogs | `showAlert`, `showConfirm`, `showPopup`, QR scanner, clipboard, `hideKeyboard` |
| Storage | `CloudStorage`, `DeviceStorage`, `SecureStorage` |
| Sharing | links, invoices, stories, file download, prepared messages, emoji status, write access, contact, inline query, `sendData` |
| Device | home screen shortcut, `BiometricManager`, `LocationManager`, accelerometer, gyroscope, orientation |

When the page is opened outside Telegram, or on an older client, unsupported native calls stay disabled or fall back to browser equivalents such as `window.alert`, `localStorage`, and the Clipboard API. Native Telegram behavior still needs a real Mini App launch.

`initDataUnsafe` is displayed for debugging only. Validate `initData` on the bot server before trusting user or chat fields.

Some methods need extra bot-side setup:

- `sendData` works only when the Mini App is opened from a `KeyboardButton`
- `readTextFromClipboard` works only for attachment-menu launches
- `openInvoice` needs a real invoice link
- `shareMessage` needs an id from `savePreparedInlineMessage`
- `requestChat` needs an id from `savePreparedKeyboardButton`
- `setEmojiStatus` needs a custom emoji identifier
- `Telegram.WebApp.Serverless` is available only for Mini Apps hosted on Telegram Serverless, so this static demo does not call it

## Requirements

- Node.js 20.19+ or 22.12+. This repository pins Node.js 26 in `.nvmrc`.
- A Telegram bot if you want to launch the Mini App inside Telegram.

## Run locally

```bash
git clone https://github.com/MBoretto/telegram-bot-vue-wep-app.git
cd telegram-bot-vue-wep-app/
npm install
npm run dev
```

Then open the Vite URL in a browser to inspect layout and fallbacks. To exercise native APIs, point a bot Mini App URL at a public HTTPS tunnel or deployment of that same app.

Production build:

```bash
npm run build
npm run preview
```

GitHub Pages builds with a repository base path:

```bash
npm run build -- --base=/telegram-bot-vue-wep-app/
```

Netlify and other root hosts should keep the default Vite base (`/`). Do not commit bot tokens or `.env` files.

## Launch from a bot

1. Create a bot with [@BotFather](https://t.me/botfather) and host this app on HTTPS.
2. Set the Mini App URL in BotFather (`/newapp`, menu button, or Main Mini App), or send an inline `web_app` button that points at the deployed URL.
3. Open the bot in Telegram and launch the Mini App.

The sample launcher in `web-app-launcher.py` still shows the older inline-button flow. Replace `TOKEN` with your bot token and `URL` with the deployed Mini App address. Never commit a real token.

Useful BotFather / Bot API launch options:

- Menu button: `/setmenubutton`
- Main Mini App: `https://t.me/<bot>?startapp`
- Direct link: `https://t.me/<bot>/<appname>`
- Compact sheet: append `mode=compact`

## Test native features

Use a current Telegram mobile client for haptics, fullscreen, QR scanning, biometrics, location, sensors, and home-screen shortcuts. Desktop and web clients support a smaller subset.

Debug tools from the official docs:

- Android: enable WebView debugging, then open `chrome://inspect`
- iOS: enable Web View inspection, then use Safari Develop
- Telegram Desktop beta: enable webview inspection

The in-app event log records `onEvent` traffic such as `themeChanged`, `viewportChanged`, button clicks, and fullscreen results.

Each production build also prints a footer in the form `Build: <short-sha> · <timestamp>`. Vite injects the short commit SHA from `VERCEL_GIT_COMMIT_SHA`, Netlify `COMMIT_REF`, `GITHUB_SHA`, or `git rev-parse --short HEAD`, plus the build time. Use that footer to confirm a Telegram Mini App launch has picked up a new deploy.

## Deploy

The `master` branch can be published with GitHub Pages. In repository settings, set Pages to GitHub Actions. After the workflow runs, update the bot Mini App URL to the Pages address.

The default Vite build also works on Netlify: build command `npm run build`, publish directory `dist`, Node version from `.nvmrc`.

## Project layout

- `src/telegram/client.js` — SDK access, version checks, dialog fallbacks
- `src/telegram/storage.js` — Cloud / Device / Secure storage with browser fallbacks
- `src/composables/createMiniApp.js` — reactive snapshot and event log
- `src/sections/` — one demo panel per API area
- `vite.config.js` — injects the build SHA and timestamp shown in the page footer

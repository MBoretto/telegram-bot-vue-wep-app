const CLOUD_KEY_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

export const FEATURE_VERSIONS = [
  { id: 'theme', label: 'Theme and header colors', version: '6.1' },
  { id: 'buttons', label: 'BackButton and HapticFeedback', version: '6.1' },
  { id: 'popups', label: 'Popups and closing confirmation', version: '6.2' },
  { id: 'qr', label: 'QR scanner and clipboard', version: '6.4' },
  { id: 'inline', label: 'switchInlineQuery', version: '6.7' },
  { id: 'cloud', label: 'CloudStorage, write access, contact', version: '6.9' },
  { id: 'settings', label: 'SettingsButton', version: '7.0' },
  { id: 'biometrics', label: 'BiometricManager', version: '7.2' },
  { id: 'swipes', label: 'Vertical swipe control', version: '7.7' },
  { id: 'story', label: 'shareToStory', version: '7.8' },
  { id: 'secondary', label: 'SecondaryButton and bottom bar', version: '7.10' },
  { id: 'fullscreen', label: 'Fullscreen, safe area, sensors', version: '8.0' },
  { id: 'deviceStorage', label: 'DeviceStorage and SecureStorage', version: '9.0' },
  { id: 'keyboard', label: 'hideKeyboard', version: '9.1' },
  { id: 'emojiIcon', label: 'Bottom button custom emoji icon', version: '9.5' },
  { id: 'requestChat', label: 'requestChat', version: '9.6' },
]

export function getWebApp() {
  return window.Telegram?.WebApp ?? null
}

export function detectInsideTelegram(webApp = getWebApp()) {
  if (!webApp) {
    return false
  }

  if (typeof webApp.initData === 'string' && webApp.initData.length > 0) {
    return true
  }

  if (webApp.platform && webApp.platform !== 'unknown') {
    return true
  }

  // The official SDK always defines TelegramGameProxy, even in a normal browser.
  // Native clients inject TelegramWebviewProxy or Telegram launch hash params.
  if (window.TelegramWebviewProxy) {
    return true
  }

  const initParams = window.Telegram?.WebView?.initParams ?? {}
  return Boolean(initParams.tgWebAppPlatform || initParams.tgWebAppVersion || initParams.tgWebAppData)
}

export function supportsVersion(version, webApp = getWebApp()) {
  if (!webApp || typeof webApp.isVersionAtLeast !== 'function') {
    return false
  }

  try {
    return Boolean(webApp.isVersionAtLeast(version))
  } catch {
    return false
  }
}

export function canUseNative(version, webApp = getWebApp()) {
  return detectInsideTelegram(webApp) && supportsVersion(version, webApp)
}

export function displayValue(value) {
  if (value === undefined || value === null || value === '') {
    return '—'
  }

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false'
  }

  return String(value)
}

export function formatInset(inset) {
  if (!inset) {
    return '—'
  }

  return `top ${inset.top ?? 0} · right ${inset.right ?? 0} · bottom ${inset.bottom ?? 0} · left ${inset.left ?? 0}`
}

export function prettyJson(value) {
  try {
    return JSON.stringify(value ?? {}, null, 2)
  } catch {
    return String(value)
  }
}

export function validateCloudKey(key) {
  if (!key) {
    return 'Key is required.'
  }

  if (!CLOUD_KEY_PATTERN.test(key)) {
    return 'CloudStorage keys must be 1-128 characters using A-Z, a-z, 0-9, _ or -.'
  }

  return ''
}

export function validateCloudValue(value) {
  if (value.length > 4096) {
    return 'CloudStorage values can contain at most 4096 characters.'
  }

  return ''
}

export function notify(webApp, message) {
  const text = String(message)

  if (canUseNative('6.2', webApp) && typeof webApp.showAlert === 'function') {
    webApp.showAlert(text)
    return
  }

  window.alert(text)
}

export function confirmAction(webApp, message) {
  return new Promise((resolve) => {
    if (canUseNative('6.2', webApp) && typeof webApp.showConfirm === 'function') {
      webApp.showConfirm(String(message), (ok) => resolve(Boolean(ok)))
      return
    }

    resolve(window.confirm(String(message)))
  })
}

export function callWithCallback(invoke) {
  return new Promise((resolve, reject) => {
    try {
      invoke((error, result, extra) => {
        if (error) {
          reject(error instanceof Error ? error : new Error(String(error)))
          return
        }

        resolve({ result, extra })
      })
    } catch (error) {
      reject(error)
    }
  })
}

export function applyDocumentTheme(webApp) {
  const root = document.documentElement
  const scheme = webApp?.colorScheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  root.dataset.colorScheme = scheme
  root.style.colorScheme = scheme
}

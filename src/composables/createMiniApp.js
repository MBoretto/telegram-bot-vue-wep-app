import { computed, reactive, readonly } from 'vue'
import {
  FEATURE_VERSIONS,
  applyDocumentTheme,
  canUseNative,
  confirmAction,
  detectInsideTelegram,
  displayValue,
  formatInset,
  getWebApp,
  notify,
  prettyJson,
  supportsVersion,
} from '../telegram/client.js'

const MAX_EVENTS = 40

function emptyInsets() {
  return { top: 0, bottom: 0, left: 0, right: 0 }
}

function readSnapshot(webApp) {
  if (!webApp) {
    return {
      version: 'unavailable',
      platform: 'unavailable',
      colorScheme: 'light',
      isExpanded: false,
      isActive: true,
      isFullscreen: false,
      isOrientationLocked: false,
      isClosingConfirmationEnabled: false,
      isVerticalSwipesEnabled: true,
      viewportHeight: window.innerHeight,
      viewportStableHeight: window.innerHeight,
      headerColor: '',
      backgroundColor: '',
      bottomBarColor: '',
      safeAreaInset: emptyInsets(),
      contentSafeAreaInset: emptyInsets(),
      themeParams: {},
      initData: '',
      initDataUnsafe: {},
      mainButtonVisible: false,
      secondaryButtonVisible: false,
      backButtonVisible: false,
      settingsButtonVisible: false,
    }
  }

  return {
    version: webApp.version,
    platform: webApp.platform,
    colorScheme: webApp.colorScheme,
    isExpanded: Boolean(webApp.isExpanded),
    isActive: webApp.isActive !== false,
    isFullscreen: Boolean(webApp.isFullscreen),
    isOrientationLocked: Boolean(webApp.isOrientationLocked),
    isClosingConfirmationEnabled: Boolean(webApp.isClosingConfirmationEnabled),
    isVerticalSwipesEnabled: webApp.isVerticalSwipesEnabled !== false,
    viewportHeight: webApp.viewportHeight ?? window.innerHeight,
    viewportStableHeight: webApp.viewportStableHeight ?? window.innerHeight,
    headerColor: webApp.headerColor ?? '',
    backgroundColor: webApp.backgroundColor ?? '',
    bottomBarColor: webApp.bottomBarColor ?? '',
    safeAreaInset: { ...emptyInsets(), ...(webApp.safeAreaInset ?? {}) },
    contentSafeAreaInset: { ...emptyInsets(), ...(webApp.contentSafeAreaInset ?? {}) },
    themeParams: { ...(webApp.themeParams ?? {}) },
    initData: webApp.initData ?? '',
    initDataUnsafe: webApp.initDataUnsafe ?? {},
    mainButtonVisible: Boolean(webApp.MainButton?.isVisible),
    secondaryButtonVisible: Boolean(webApp.SecondaryButton?.isVisible),
    backButtonVisible: Boolean(webApp.BackButton?.isVisible),
    settingsButtonVisible: Boolean(webApp.SettingsButton?.isVisible),
  }
}

export function createMiniApp() {
  const webApp = getWebApp()
  const insideTelegram = detectInsideTelegram(webApp)
  const snapshot = reactive(readSnapshot(webApp))
  const eventLog = reactive([])
  const lastEvent = reactive({ name: '', payload: '' })

  const capabilities = computed(() =>
    FEATURE_VERSIONS.map((feature) => ({
      ...feature,
      supported: supportsVersion(feature.version, webApp),
      native: canUseNative(feature.version, webApp),
    })),
  )

  function refresh() {
    Object.assign(snapshot, readSnapshot(webApp))
    applyDocumentTheme(webApp)
  }

  function logEvent(name, payload) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      time: new Date().toLocaleTimeString(),
      name,
      payload: payload === undefined ? '' : prettyJson(payload),
    }

    eventLog.unshift(entry)
    if (eventLog.length > MAX_EVENTS) {
      eventLog.pop()
    }

    lastEvent.name = name
    lastEvent.payload = entry.payload
    refresh()
  }

  function alert(message) {
    notify(webApp, message)
  }

  function confirm(message) {
    return confirmAction(webApp, message)
  }

  function supports(version) {
    return supportsVersion(version, webApp)
  }

  function native(version) {
    return canUseNative(version, webApp)
  }

  function bindEvents() {
    if (!webApp?.onEvent) {
      return
    }

    const refreshEvents = [
      'themeChanged',
      'viewportChanged',
      'safeAreaChanged',
      'contentSafeAreaChanged',
      'activated',
      'deactivated',
      'fullscreenChanged',
    ]

    refreshEvents.forEach((eventName) => {
      webApp.onEvent(eventName, (payload) => logEvent(eventName, payload))
    })

    const loggedEvents = [
      'fullscreenFailed',
      'mainButtonClicked',
      'secondaryButtonClicked',
      'backButtonClicked',
      'settingsButtonClicked',
      'invoiceClosed',
      'popupClosed',
      'qrTextReceived',
      'scanQrPopupClosed',
      'clipboardTextReceived',
      'writeAccessRequested',
      'contactRequested',
      'biometricManagerUpdated',
      'biometricAuthRequested',
      'biometricTokenUpdated',
      'homeScreenAdded',
      'homeScreenChecked',
      'accelerometerStarted',
      'accelerometerStopped',
      'accelerometerFailed',
      'deviceOrientationStarted',
      'deviceOrientationStopped',
      'deviceOrientationFailed',
      'gyroscopeStarted',
      'gyroscopeStopped',
      'gyroscopeFailed',
      'locationManagerUpdated',
      'locationRequested',
      'shareMessageSent',
      'shareMessageFailed',
      'emojiStatusSet',
      'emojiStatusFailed',
      'emojiStatusAccessRequested',
      'fileDownloadRequested',
    ]

    loggedEvents.forEach((eventName) => {
      webApp.onEvent(eventName, (payload) => logEvent(eventName, payload))
    })
  }

  function start() {
    applyDocumentTheme(webApp)
    bindEvents()

    if (webApp?.ready) {
      webApp.ready()
    }

    if (webApp?.expand) {
      webApp.expand()
    }

    if (native('7.0') && webApp.SettingsButton?.show) {
      webApp.SettingsButton.show()
    }

    refresh()
    logEvent('miniAppStarted', {
      insideTelegram,
      version: snapshot.version,
      platform: snapshot.platform,
    })
  }

  return {
    webApp,
    insideTelegram,
    snapshot: readonly(snapshot),
    eventLog,
    lastEvent: readonly(lastEvent),
    capabilities,
    refresh,
    logEvent,
    alert,
    confirm,
    supports,
    native,
    start,
    displayValue,
    formatInset,
    prettyJson,
  }
}

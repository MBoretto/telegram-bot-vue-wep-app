import { callWithCallback, canUseNative, getWebApp } from './client.js'

const FALLBACK_PREFIX = {
  cloud: 'tma-cloud:',
  device: 'tma-device:',
  secure: 'tma-secure:',
}

function fallbackStore(kind) {
  const prefix = FALLBACK_PREFIX[kind]

  return {
    mode: 'browser-fallback',
    async setItem(key, value) {
      window.localStorage.setItem(prefix + key, value)
      return true
    },
    async getItem(key) {
      const value = window.localStorage.getItem(prefix + key)
      return { value, canRestore: false }
    },
    async getItems(keys) {
      return Object.fromEntries(keys.map((key) => [key, window.localStorage.getItem(prefix + key)]))
    },
    async getKeys() {
      return Object.keys(window.localStorage)
        .filter((key) => key.startsWith(prefix))
        .map((key) => key.slice(prefix.length))
    },
    async removeItem(key) {
      window.localStorage.removeItem(prefix + key)
      return true
    },
    async removeItems(keys) {
      keys.forEach((key) => window.localStorage.removeItem(prefix + key))
      return true
    },
    async clear() {
      const keys = await this.getKeys()
      keys.forEach((key) => window.localStorage.removeItem(prefix + key))
      return true
    },
    async restoreItem() {
      throw new Error('SecureStorage restore is only available inside Telegram.')
    },
  }
}

function nativeCloudStorage(storage) {
  return {
    mode: 'telegram',
    async setItem(key, value) {
      const { result } = await callWithCallback((callback) => storage.setItem(key, value, callback))
      return result
    },
    async getItem(key) {
      const { result } = await callWithCallback((callback) => storage.getItem(key, callback))
      return { value: result, canRestore: false }
    },
    async getItems(keys) {
      const { result } = await callWithCallback((callback) => storage.getItems(keys, callback))
      return result ?? {}
    },
    async getKeys() {
      const { result } = await callWithCallback((callback) => storage.getKeys(callback))
      return result ?? []
    },
    async removeItem(key) {
      const { result } = await callWithCallback((callback) => storage.removeItem(key, callback))
      return result
    },
    async removeItems(keys) {
      const { result } = await callWithCallback((callback) => storage.removeItems(keys, callback))
      return result
    },
  }
}

function nativeDeviceStorage(storage) {
  return {
    mode: 'telegram',
    async setItem(key, value) {
      const { result } = await callWithCallback((callback) => storage.setItem(key, value, callback))
      return result
    },
    async getItem(key) {
      const { result } = await callWithCallback((callback) => storage.getItem(key, callback))
      return { value: result, canRestore: false }
    },
    async removeItem(key) {
      const { result } = await callWithCallback((callback) => storage.removeItem(key, callback))
      return result
    },
    async clear() {
      const { result } = await callWithCallback((callback) => storage.clear(callback))
      return result
    },
  }
}

function nativeSecureStorage(storage) {
  return {
    mode: 'telegram',
    async setItem(key, value) {
      const { result } = await callWithCallback((callback) => storage.setItem(key, value, callback))
      return result
    },
    async getItem(key) {
      const { result, extra } = await callWithCallback((callback) => storage.getItem(key, callback))
      return { value: result, canRestore: Boolean(extra) }
    },
    async restoreItem(key) {
      const { result } = await callWithCallback((callback) => storage.restoreItem(key, callback))
      return result
    },
    async removeItem(key) {
      const { result } = await callWithCallback((callback) => storage.removeItem(key, callback))
      return result
    },
    async clear() {
      const { result } = await callWithCallback((callback) => storage.clear(callback))
      return result
    },
  }
}

export function getStorageAdapter(kind) {
  const webApp = getWebApp()

  if (kind === 'cloud' && canUseNative('6.9', webApp) && webApp.CloudStorage) {
    return nativeCloudStorage(webApp.CloudStorage)
  }

  if (kind === 'device' && canUseNative('9.0', webApp) && webApp.DeviceStorage) {
    return nativeDeviceStorage(webApp.DeviceStorage)
  }

  if (kind === 'secure' && canUseNative('9.0', webApp) && webApp.SecureStorage) {
    return nativeSecureStorage(webApp.SecureStorage)
  }

  return fallbackStore(kind)
}

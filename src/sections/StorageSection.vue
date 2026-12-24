<template>
  <SectionCard
    id="storage"
    title="Cloud, device, and secure storage"
    description="CloudStorage syncs per bot and user. DeviceStorage is local to the Telegram client. SecureStorage uses the platform keychain or keystore."
    version="6.9"
  >
    <div class="stack">
      <label>
        Storage
        <select v-model="kind">
          <option value="cloud">CloudStorage</option>
          <option value="device">DeviceStorage</option>
          <option value="secure">SecureStorage</option>
        </select>
      </label>
      <label>
        Key
        <input v-model="key" type="text" placeholder="demo_key">
      </label>
      <label>
        Value
        <input v-model="value" type="text" placeholder="demo value">
      </label>
    </div>

    <CapabilityNote :native="adapter.mode === 'telegram'">
      {{ adapter.mode === 'telegram'
        ? `Using native ${kind} APIs.`
        : `Native ${kind} is unavailable here, so the demo uses a localStorage fallback.` }}
    </CapabilityNote>

    <div class="actions">
      <button type="button" @click="save">Set item</button>
      <button type="button" @click="load">Get item</button>
      <button type="button" @click="remove">Remove item</button>
      <button v-if="kind === 'cloud'" type="button" @click="listCloud">List cloud keys</button>
      <button v-if="kind !== 'cloud'" type="button" @click="clearStore">Clear {{ kind }} storage</button>
      <button v-if="kind === 'secure'" type="button" @click="restore">Restore secure item</button>
    </div>

    <p class="wrap"><strong>Last result:</strong> {{ status || '—' }}</p>
    <ul v-if="keys.length" class="plain-list">
      <li v-for="item in keys" :key="item">{{ item }}</li>
    </ul>
  </SectionCard>
</template>

<script setup>
import { computed, ref } from 'vue'
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'
import { validateCloudKey, validateCloudValue } from '../telegram/client.js'
import { getStorageAdapter } from '../telegram/storage.js'

const miniApp = useMiniApp()
const kind = ref('cloud')
const key = ref('demo_key')
const value = ref('hello from the Mini App')
const status = ref('')
const keys = ref([])

const adapter = computed(() => getStorageAdapter(kind.value))

function validate() {
  if (kind.value === 'cloud') {
    return validateCloudKey(key.value) || validateCloudValue(value.value)
  }

  if (!key.value) {
    return 'Key is required.'
  }

  return ''
}

async function run(action) {
  try {
    await action()
  } catch (error) {
    status.value = error.message || String(error)
    miniApp.alert(status.value)
  }
}

function save() {
  const error = validate()
  if (error) {
    status.value = error
    return
  }

  run(async () => {
    await adapter.value.setItem(key.value, value.value)
    status.value = `Saved ${key.value}`
  })
}

function load() {
  run(async () => {
    const result = await adapter.value.getItem(key.value)
    status.value = result.value == null
      ? `No value for ${key.value}${result.canRestore ? ' (restore available)' : ''}`
      : `${key.value} = ${result.value}`
  })
}

function remove() {
  run(async () => {
    await adapter.value.removeItem(key.value)
    status.value = `Removed ${key.value}`
  })
}

function listCloud() {
  run(async () => {
    keys.value = await adapter.value.getKeys()
    if (!keys.value.length) {
      status.value = 'CloudStorage is empty.'
      return
    }

    const items = await adapter.value.getItems(keys.value)
    status.value = JSON.stringify(items)
  })
}

function clearStore() {
  run(async () => {
    await adapter.value.clear()
    keys.value = []
    status.value = `${kind.value} storage cleared`
  })
}

function restore() {
  run(async () => {
    const restored = await adapter.value.restoreItem(key.value)
    status.value = restored == null ? 'Nothing restored' : `Restored ${key.value} = ${restored}`
  })
}
</script>

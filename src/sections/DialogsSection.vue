<template>
  <SectionCard
    id="dialogs"
    title="Popups, QR scanner, and clipboard"
    description="Native dialogs use callbacks. popupClosed also fires for alerts, so this demo logs the event and does not open another alert from that handler."
    version="6.2"
  >
    <div class="actions">
      <button type="button" @click="showAlert">Show alert</button>
      <button type="button" @click="showConfirm">Show confirm</button>
      <button type="button" @click="showPopup">Show popup</button>
      <button type="button" :disabled="!miniApp.native('6.4')" @click="scanQr">Scan QR code</button>
      <button type="button" @click="readClipboard">Read clipboard</button>
      <button type="button" :disabled="!miniApp.native('9.1')" @click="hideKeyboard">Hide keyboard</button>
    </div>

    <dl class="kv">
      <div><dt>Last confirm / popup</dt><dd>{{ lastDialogResult || '—' }}</dd></div>
      <div><dt>Last QR text</dt><dd>{{ lastQr || '—' }}</dd></div>
      <div><dt>Clipboard</dt><dd>{{ clipboard || '—' }}</dd></div>
    </dl>

    <label>
      Keyboard test field
      <input v-model="keyboardSample" type="text" placeholder="Focus, then hide the keyboard">
    </label>

    <CapabilityNote :native="miniApp.native('6.4')">
      Clipboard reads work only for Mini Apps launched from the attachment menu, and only after a user gesture.
    </CapabilityNote>
  </SectionCard>
</template>

<script setup>
import { ref } from 'vue'
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const lastDialogResult = ref('')
const lastQr = ref('')
const clipboard = ref('')
const keyboardSample = ref('')

function showAlert() {
  miniApp.alert('This is a Telegram Mini App alert.')
}

async function showConfirm() {
  const accepted = await miniApp.confirm('Continue with the demo action?')
  lastDialogResult.value = accepted ? 'confirmed' : 'cancelled'
}

function showPopup() {
  const params = {
    title: 'Popup title',
    message: 'Choose a popup button. The callback receives the button id.',
    buttons: [
      { id: 'default', type: 'default', text: 'Default' },
      { id: 'ok', type: 'ok' },
      { id: 'close', type: 'close' },
    ],
  }

  if (miniApp.native('6.2') && miniApp.webApp?.showPopup) {
    miniApp.webApp.showPopup(params, (buttonId) => {
      lastDialogResult.value = buttonId || 'dismissed'
    })
    return
  }

  lastDialogResult.value = window.confirm(params.message) ? 'ok' : 'close'
}

function scanQr() {
  const webApp = miniApp.webApp
  if (!webApp?.showScanQrPopup) {
    miniApp.alert('QR scanning requires a Telegram client.')
    return
  }

  webApp.showScanQrPopup({ text: 'Point the camera at a QR code' }, (text) => {
    lastQr.value = text
    miniApp.logEvent('qrCallback', { text })
    return true
  })
}

async function readClipboard() {
  const webApp = miniApp.webApp

  if (miniApp.native('6.4') && webApp?.readTextFromClipboard) {
    webApp.readTextFromClipboard((text) => {
      clipboard.value = describeClipboard(text)
    })
    return
  }

  try {
    clipboard.value = describeClipboard(await navigator.clipboard.readText())
  } catch {
    clipboard.value = 'Clipboard access is unavailable in this browser context.'
  }
}

function describeClipboard(text) {
  if (text === null) {
    return 'The Mini App has no access to the clipboard.'
  }

  if (text === '') {
    return 'Clipboard content is not a string.'
  }

  return text
}

function hideKeyboard() {
  miniApp.webApp?.hideKeyboard?.()
}
</script>

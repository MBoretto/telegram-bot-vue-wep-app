<template>
  <SectionCard
    id="haptics"
    title="Haptic feedback"
    description="Impact, notification, and selection haptics play on supported Telegram mobile clients."
    version="6.1"
  >
    <CapabilityNote :native="miniApp.native('6.1')">
      Haptics are silent in desktop browsers and many desktop Telegram builds. Use a phone client to feel the difference between styles.
    </CapabilityNote>

    <div class="stack">
      <label>
        Impact style
        <select v-model="impactStyle">
          <option>light</option>
          <option>medium</option>
          <option>heavy</option>
          <option>rigid</option>
          <option>soft</option>
        </select>
      </label>
      <label>
        Notification type
        <select v-model="notificationType">
          <option>success</option>
          <option>warning</option>
          <option>error</option>
        </select>
      </label>
    </div>

    <div class="actions">
      <button type="button" @click="impact">Impact {{ impactStyle }}</button>
      <button type="button" @click="notification">Notification {{ notificationType }}</button>
      <button type="button" @click="selection">Selection changed</button>
    </div>
  </SectionCard>
</template>

<script setup>
import { ref } from 'vue'
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const impactStyle = ref('medium')
const notificationType = ref('success')

function haptic() {
  return miniApp.webApp?.HapticFeedback
}

function fallbackVibrate(pattern) {
  if (!miniApp.insideTelegram && navigator.vibrate) {
    navigator.vibrate(pattern)
  }
}

function impact() {
  if (miniApp.native('6.1')) {
    haptic()?.impactOccurred(impactStyle.value)
  } else {
    fallbackVibrate(20)
  }
  miniApp.logEvent('hapticImpact', { style: impactStyle.value, native: miniApp.native('6.1') })
}

function notification() {
  if (miniApp.native('6.1')) {
    haptic()?.notificationOccurred(notificationType.value)
  } else {
    fallbackVibrate([20, 40, 20])
  }
  miniApp.logEvent('hapticNotification', { type: notificationType.value, native: miniApp.native('6.1') })
}

function selection() {
  if (miniApp.native('6.1')) {
    haptic()?.selectionChanged()
  } else {
    fallbackVibrate(10)
  }
  miniApp.logEvent('hapticSelection', { native: miniApp.native('6.1') })
}
</script>

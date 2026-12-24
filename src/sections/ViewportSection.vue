<template>
  <SectionCard
    id="viewport"
    title="Viewport, fullscreen, and safe area"
    description="Expand the sheet, enter fullscreen, lock orientation, and keep content inside Telegram and device insets."
    version="8.0"
  >
    <dl class="kv">
      <div><dt>isExpanded</dt><dd>{{ displayValue(snapshot.isExpanded) }}</dd></div>
      <div><dt>isFullscreen</dt><dd>{{ displayValue(snapshot.isFullscreen) }}</dd></div>
      <div><dt>viewportHeight</dt><dd>{{ snapshot.viewportHeight }}</dd></div>
      <div><dt>viewportStableHeight</dt><dd>{{ snapshot.viewportStableHeight }}</dd></div>
      <div><dt>safeAreaInset</dt><dd>{{ formatInset(snapshot.safeAreaInset) }}</dd></div>
      <div><dt>contentSafeAreaInset</dt><dd>{{ formatInset(snapshot.contentSafeAreaInset) }}</dd></div>
      <div><dt>isOrientationLocked</dt><dd>{{ displayValue(snapshot.isOrientationLocked) }}</dd></div>
      <div><dt>isVerticalSwipesEnabled</dt><dd>{{ displayValue(snapshot.isVerticalSwipesEnabled) }}</dd></div>
      <div><dt>isClosingConfirmationEnabled</dt><dd>{{ displayValue(snapshot.isClosingConfirmationEnabled) }}</dd></div>
    </dl>

    <div class="actions">
      <button type="button" @click="call('expand')">Expand</button>
      <button type="button" class="secondary" @click="call('close')">Close</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="call('requestFullscreen')">Request fullscreen</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="call('exitFullscreen')">Exit fullscreen</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="toggleOrientation">
        {{ snapshot.isOrientationLocked ? 'Unlock orientation' : 'Lock orientation' }}
      </button>
      <button type="button" :disabled="!miniApp.native('7.7')" @click="toggleSwipes">
        {{ snapshot.isVerticalSwipesEnabled ? 'Disable vertical swipes' : 'Enable vertical swipes' }}
      </button>
      <button type="button" :disabled="!miniApp.native('6.2')" @click="toggleClosingConfirmation">
        {{ snapshot.isClosingConfirmationEnabled ? 'Disable close confirmation' : 'Enable close confirmation' }}
      </button>
    </div>

    <CapabilityNote :native="miniApp.native('8.0')">
      Fullscreen, orientation lock, and safe-area insets require Bot API 8.0. This layout already pads with
      <code>--tg-safe-area-inset-*</code> and <code>--tg-content-safe-area-inset-*</code>.
    </CapabilityNote>
  </SectionCard>
</template>

<script setup>
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const snapshot = miniApp.snapshot
const { displayValue, formatInset } = miniApp

function call(method) {
  miniApp.webApp?.[method]?.()
  miniApp.refresh()
}

function toggleOrientation() {
  if (snapshot.isOrientationLocked) {
    miniApp.webApp.unlockOrientation()
  } else {
    miniApp.webApp.lockOrientation()
  }
  miniApp.refresh()
}

function toggleSwipes() {
  if (snapshot.isVerticalSwipesEnabled) {
    miniApp.webApp.disableVerticalSwipes()
  } else {
    miniApp.webApp.enableVerticalSwipes()
  }
  miniApp.refresh()
}

function toggleClosingConfirmation() {
  if (snapshot.isClosingConfirmationEnabled) {
    miniApp.webApp.disableClosingConfirmation()
  } else {
    miniApp.webApp.enableClosingConfirmation()
  }
  miniApp.refresh()
}
</script>

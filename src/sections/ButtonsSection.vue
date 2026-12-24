<template>
  <SectionCard
    id="buttons"
    title="Main, secondary, back, and settings buttons"
    description="Native Telegram controls. SettingsButton.show() must be called before settingsButtonClicked can fire."
    version="6.1"
  >
    <div class="stack">
      <label>
        Main button text
        <input v-model="mainText" type="text" maxlength="64">
      </label>
      <label>
        Secondary button position
        <select v-model="secondaryPosition">
          <option>left</option>
          <option>right</option>
          <option>top</option>
          <option>bottom</option>
        </select>
      </label>
    </div>

    <div class="actions">
      <button type="button" @click="configureMain">Apply main button</button>
      <button type="button" @click="toggleButton(miniApp.webApp?.MainButton)">Toggle main button</button>
      <button type="button" @click="toggleActive(miniApp.webApp?.MainButton)">Enable / disable main</button>
      <button type="button" @click="toggleProgress(miniApp.webApp?.MainButton)">Main progress</button>
      <button type="button" :disabled="!miniApp.native('7.10')" @click="configureSecondary">Apply secondary button</button>
      <button type="button" :disabled="!miniApp.native('7.10')" @click="toggleButton(miniApp.webApp?.SecondaryButton)">Toggle secondary</button>
      <button type="button" @click="toggleButton(miniApp.webApp?.BackButton)">Toggle back button</button>
      <button type="button" :disabled="!miniApp.native('7.0')" @click="toggleButton(miniApp.webApp?.SettingsButton)">Toggle settings item</button>
    </div>

    <dl class="kv">
      <div><dt>MainButton</dt><dd>{{ buttonState(miniApp.webApp?.MainButton) }} · {{ snapshot.mainButtonVisible ? 'visible' : 'hidden' }}</dd></div>
      <div><dt>SecondaryButton</dt><dd>{{ buttonState(miniApp.webApp?.SecondaryButton) }} · {{ snapshot.secondaryButtonVisible ? 'visible' : 'hidden' }}</dd></div>
      <div><dt>BackButton visible</dt><dd>{{ displayValue(snapshot.backButtonVisible) }}</dd></div>
      <div><dt>SettingsButton visible</dt><dd>{{ displayValue(snapshot.settingsButtonVisible) }}</dd></div>
    </dl>
  </SectionCard>
</template>

<script setup>
import { ref } from 'vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const snapshot = miniApp.snapshot
const { displayValue } = miniApp
const mainText = ref('Continue')
const secondaryPosition = ref('left')

function buttonState(button) {
  if (!button) {
    return 'unavailable'
  }

  return `${button.isVisible ? 'visible' : 'hidden'} · ${button.isActive ? 'active' : 'disabled'} · ${button.text || 'no text'}`
}

function configureMain() {
  const button = miniApp.webApp?.MainButton
  if (!button) {
    return
  }

  button.setParams({
    text: mainText.value || 'Continue',
    is_visible: true,
    is_active: true,
    has_shine_effect: miniApp.supports('7.10'),
  })
  miniApp.refresh()
}

function configureSecondary() {
  const button = miniApp.webApp?.SecondaryButton
  if (!button) {
    return
  }

  button.setParams({
    text: 'Cancel',
    position: secondaryPosition.value,
    is_visible: true,
    is_active: true,
  })
  miniApp.webApp.MainButton?.show()
  miniApp.refresh()
}

function toggleButton(button) {
  if (!button) {
    return
  }

  if (button.isVisible) {
    button.hide()
  } else {
    button.show()
  }
  miniApp.refresh()
}

function toggleActive(button) {
  if (!button) {
    return
  }

  button.show()
  if (button.isActive) {
    button.disable()
  } else {
    button.enable()
  }
  miniApp.refresh()
}

function toggleProgress(button) {
  if (!button) {
    return
  }

  button.show()
  if (button.isProgressVisible) {
    button.hideProgress()
  } else {
    button.showProgress()
  }
  miniApp.refresh()
}
</script>

<template>
  <SectionCard
    id="theme"
    title="Theme and chrome colors"
    description="Telegram injects theme CSS variables. Header, background, and bottom bar colors can follow those tokens or a custom hex value."
    version="6.1"
  >
    <dl class="kv">
      <div><dt>headerColor</dt><dd>{{ snapshot.headerColor || '—' }}</dd></div>
      <div><dt>backgroundColor</dt><dd>{{ snapshot.backgroundColor || '—' }}</dd></div>
      <div><dt>bottomBarColor</dt><dd>{{ snapshot.bottomBarColor || '—' }}</dd></div>
    </dl>

    <div class="theme-grid">
      <label v-for="(value, key) in snapshot.themeParams" :key="key" class="swatch">
        <span>{{ key }}</span>
        <input type="color" :value="normalizeColor(value)" disabled>
        <code>{{ value }}</code>
      </label>
    </div>

    <div class="actions">
      <button type="button" @click="setChrome('setHeaderColor', 'bg_color')">Header: bg_color</button>
      <button type="button" @click="setChrome('setHeaderColor', 'secondary_bg_color')">Header: secondary_bg_color</button>
      <button type="button" @click="setChrome('setBackgroundColor', 'bg_color')">Background: bg_color</button>
      <button type="button" @click="setChrome('setBackgroundColor', 'secondary_bg_color')">Background: secondary_bg_color</button>
      <button type="button" :disabled="!miniApp.native('7.10')" @click="setChrome('setBottomBarColor', 'bottom_bar_bg_color')">
        Bottom bar: bottom_bar_bg_color
      </button>
      <button type="button" :disabled="!miniApp.native('7.10')" @click="setChrome('setBottomBarColor', 'secondary_bg_color')">
        Bottom bar: secondary_bg_color
      </button>
    </div>
  </SectionCard>
</template>

<script setup>
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const snapshot = miniApp.snapshot

function normalizeColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'
}

function setChrome(method, color) {
  miniApp.webApp?.[method]?.(color)
  miniApp.refresh()
}
</script>

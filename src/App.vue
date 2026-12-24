<template>
  <div class="app-shell">
    <header class="hero">
      <p class="eyebrow">Vue 3 reference</p>
      <h1>Telegram Mini App demo</h1>
      <p>
        This app talks to the official
        <a href="https://core.telegram.org/bots/webapps" target="_blank" rel="noreferrer">Telegram.WebApp</a>
        SDK and keeps working in a normal browser with capability checks and fallbacks.
      </p>
      <nav class="section-nav" aria-label="Demo sections">
        <a v-for="item in sections" :key="item.id" :href="`#${item.id}`">{{ item.label }}</a>
      </nav>
    </header>

    <RuntimeSection />
    <ViewportSection />
    <ThemeSection />
    <ButtonsSection />
    <HapticsSection />
    <DialogsSection />
    <StorageSection />
    <SharingSection />
    <DeviceSection />
    <EventsSection />

    <footer class="build-footer">
      Build: {{ buildSha }} · {{ buildTime }}
    </footer>
  </div>
</template>

<script setup>
import { onMounted, provide } from 'vue'
import { MINI_APP_KEY } from './composables/useMiniApp.js'
import { createMiniApp } from './composables/createMiniApp.js'
import RuntimeSection from './sections/RuntimeSection.vue'
import ViewportSection from './sections/ViewportSection.vue'
import ThemeSection from './sections/ThemeSection.vue'
import ButtonsSection from './sections/ButtonsSection.vue'
import HapticsSection from './sections/HapticsSection.vue'
import DialogsSection from './sections/DialogsSection.vue'
import StorageSection from './sections/StorageSection.vue'
import SharingSection from './sections/SharingSection.vue'
import DeviceSection from './sections/DeviceSection.vue'
import EventsSection from './sections/EventsSection.vue'

const miniApp = createMiniApp()
provide(MINI_APP_KEY, miniApp)

const buildSha = __BUILD_SHA__
const buildTime = __BUILD_TIME__

const sections = [
  { id: 'runtime', label: 'Runtime' },
  { id: 'viewport', label: 'Viewport' },
  { id: 'theme', label: 'Theme' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'haptics', label: 'Haptics' },
  { id: 'dialogs', label: 'Dialogs' },
  { id: 'storage', label: 'Storage' },
  { id: 'sharing', label: 'Sharing' },
  { id: 'device', label: 'Device' },
  { id: 'events', label: 'Events' },
]

onMounted(() => {
  miniApp.start()
})
</script>

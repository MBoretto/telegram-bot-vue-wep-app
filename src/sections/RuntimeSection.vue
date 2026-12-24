<template>
  <SectionCard
    id="runtime"
    title="Runtime"
    description="Launch context, Bot API version, and init data supplied by Telegram."
  >
    <CapabilityNote :native="miniApp.insideTelegram">
      <template v-if="miniApp.insideTelegram">
        Running inside Telegram on {{ snapshot.platform }} with Bot API {{ snapshot.version }}.
      </template>
      <template v-else>
        Open this page from a Telegram bot to exercise native Mini App APIs. Browser preview uses capability checks and local fallbacks.
      </template>
    </CapabilityNote>

    <dl class="kv">
      <div><dt>version</dt><dd>{{ snapshot.version }}</dd></div>
      <div><dt>platform</dt><dd>{{ snapshot.platform }}</dd></div>
      <div><dt>isActive</dt><dd>{{ displayValue(snapshot.isActive) }}</dd></div>
      <div><dt>colorScheme</dt><dd>{{ snapshot.colorScheme }}</dd></div>
    </dl>

    <h3>Feature support on this client</h3>
    <ul class="capability-grid">
      <li v-for="feature in miniApp.capabilities.value" :key="feature.id">
        <span>{{ feature.label }}</span>
        <strong :class="feature.supported ? 'ok' : 'warn'">
          {{ feature.supported ? `supported (${feature.version})` : `needs ${feature.version}` }}
        </strong>
      </li>
    </ul>

    <h3>initDataUnsafe</h3>
    <p class="muted">
      Treat this object as untrusted. Validate <code>initData</code> on the bot server before using user or chat fields.
    </p>
    <pre>{{ prettyJson(snapshot.initDataUnsafe) }}</pre>
    <p class="muted wrap"><strong>initData</strong>: {{ snapshot.initData || 'empty outside Telegram' }}</p>
  </SectionCard>
</template>

<script setup>
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const snapshot = miniApp.snapshot
const { displayValue, prettyJson } = miniApp
</script>

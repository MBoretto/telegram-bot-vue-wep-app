<template>
  <SectionCard
    id="events"
    title="Event log"
    description="Handlers are registered with onEvent. Button helpers such as BackButton.onClick are aliases for the same events."
  >
    <p v-if="!miniApp.eventLog.length" class="muted">No events yet.</p>
    <ol v-else class="event-log">
      <li v-for="entry in miniApp.eventLog" :key="entry.id">
        <strong>{{ entry.time }} · {{ entry.name }}</strong>
        <pre v-if="entry.payload">{{ entry.payload }}</pre>
      </li>
    </ol>
  </SectionCard>
</template>

<script setup>
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
</script>

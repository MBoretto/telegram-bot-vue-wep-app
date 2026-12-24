<template>
  <p class="note" :class="native ? 'note-ok' : 'note-warn'">
    <slot />
  </p>
</template>

<script setup>
defineProps({
  native: { type: Boolean, default: false },
})
</script>

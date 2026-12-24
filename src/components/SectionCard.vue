<template>
  <section class="card" :id="id">
    <header class="card-header">
      <div>
        <h2>{{ title }}</h2>
        <p v-if="description" class="muted">{{ description }}</p>
      </div>
      <span v-if="version" class="badge">Bot API {{ version }}+</span>
    </header>
    <slot />
  </section>
</template>

<script setup>
defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  version: { type: String, default: '' },
})
</script>

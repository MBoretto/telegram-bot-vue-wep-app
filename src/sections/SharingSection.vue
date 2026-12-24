<template>
  <SectionCard
    id="sharing"
    title="Links, sharing, and permissions"
    description="Some methods need a bot backend: invoices, prepared inline messages, prepared keyboard buttons, and custom emoji ids."
    version="6.4"
  >
    <div class="stack">
      <label>
        External URL
        <input v-model="externalUrl" type="url">
      </label>
      <label>
        Telegram link
        <input v-model="telegramUrl" type="url">
      </label>
      <label>
        Invoice URL
        <input v-model="invoiceUrl" type="url" placeholder="https://t.me/$...">
      </label>
      <label>
        Story media URL
        <input v-model="storyUrl" type="url">
      </label>
      <label>
        Download URL
        <input v-model="downloadUrl" type="url">
      </label>
      <label>
        Prepared message id
        <input v-model="preparedMessageId" type="text" placeholder="from savePreparedInlineMessage">
      </label>
      <label>
        Prepared keyboard button id
        <input v-model="preparedButtonId" type="text" placeholder="from savePreparedKeyboardButton">
      </label>
      <label>
        Custom emoji id
        <input v-model="emojiId" type="text" placeholder="custom emoji identifier">
      </label>
      <label>
        Data for the bot
        <input v-model="botPayload" type="text" maxlength="4096">
      </label>
    </div>

    <div class="actions">
      <button type="button" @click="openExternal">Open link</button>
      <button type="button" @click="openTelegram">Open Telegram link</button>
      <button type="button" :disabled="!invoiceUrl" @click="openInvoice">Open invoice</button>
      <button type="button" :disabled="!miniApp.native('7.8')" @click="shareStory">Share to story</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="downloadFile">Download file</button>
      <button type="button" :disabled="!miniApp.native('8.0') || !preparedMessageId" @click="shareMessage">Share prepared message</button>
      <button type="button" :disabled="!miniApp.native('9.6') || !preparedButtonId" @click="requestChat">Request chat</button>
      <button type="button" :disabled="!miniApp.native('8.0') || !emojiId" @click="setEmojiStatus">Set emoji status</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="requestEmojiAccess">Request emoji status access</button>
      <button type="button" :disabled="!miniApp.native('6.9')" @click="requestWriteAccess">Request write access</button>
      <button type="button" :disabled="!miniApp.native('6.9')" @click="requestContact">Request contact</button>
      <button type="button" :disabled="!miniApp.native('6.7')" @click="switchInline">Switch inline query</button>
      <button type="button" @click="sendData">Send data to bot</button>
    </div>

    <p class="wrap"><strong>Last sharing result:</strong> {{ status || '—' }}</p>
    <CapabilityNote :native="miniApp.insideTelegram">
      sendData only works when the Mini App was opened from a KeyboardButton. shareMessage and requestChat need ids created by the bot with the Bot API.
    </CapabilityNote>
  </SectionCard>
</template>

<script setup>
import { ref } from 'vue'
import CapabilityNote from '../components/CapabilityNote.vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const status = ref('')
const externalUrl = ref('https://core.telegram.org/bots/webapps')
const telegramUrl = ref('https://t.me/botfather')
const invoiceUrl = ref('')
const storyUrl = ref('https://telegram.org/img/t_logo.png')
const downloadUrl = ref('https://telegram.org/img/t_logo.png')
const preparedMessageId = ref('')
const preparedButtonId = ref('')
const emojiId = ref('')
const botPayload = ref('{"source":"vue-mini-app-demo"}')

function openExternal() {
  if (miniApp.webApp?.openLink) {
    miniApp.webApp.openLink(externalUrl.value, { try_instant_view: true })
    return
  }

  window.open(externalUrl.value, '_blank', 'noopener')
}

function openTelegram() {
  if (miniApp.webApp?.openTelegramLink) {
    miniApp.webApp.openTelegramLink(telegramUrl.value)
    return
  }

  window.open(telegramUrl.value, '_blank', 'noopener')
}

function openInvoice() {
  miniApp.webApp?.openInvoice(invoiceUrl.value, (invoiceStatus) => {
    status.value = `Invoice ${invoiceStatus}`
  })
}

function shareStory() {
  miniApp.webApp?.shareToStory(storyUrl.value, {
    text: 'Shared from the Vue Telegram Mini App demo',
  })
}

function downloadFile() {
  miniApp.webApp?.downloadFile(
    { url: downloadUrl.value, file_name: 'telegram-logo.png' },
    (accepted) => {
      status.value = accepted ? 'Download accepted' : 'Download cancelled'
    },
  )
}

function shareMessage() {
  miniApp.webApp?.shareMessage(preparedMessageId.value, (sent) => {
    status.value = sent ? 'Message shared' : 'Message was not shared'
  })
}

function requestChat() {
  miniApp.webApp?.requestChat(preparedButtonId.value, (sent) => {
    status.value = sent ? 'Chat request completed' : 'Chat request cancelled'
  })
}

function setEmojiStatus() {
  miniApp.webApp?.setEmojiStatus(emojiId.value, { duration: 3600 }, (ok) => {
    status.value = ok ? 'Emoji status set' : 'Emoji status not set'
  })
}

function requestEmojiAccess() {
  miniApp.webApp?.requestEmojiStatusAccess((granted) => {
    status.value = granted ? 'Emoji status access granted' : 'Emoji status access declined'
  })
}

function requestWriteAccess() {
  miniApp.webApp?.requestWriteAccess((granted) => {
    status.value = granted ? 'Write access granted' : 'Write access declined'
  })
}

function requestContact() {
  miniApp.webApp?.requestContact((granted) => {
    status.value = granted ? 'Contact shared' : 'Contact request declined'
  })
}

function switchInline() {
  miniApp.webApp?.switchInlineQuery('vue mini app', ['users', 'groups', 'channels'])
}

function sendData() {
  try {
    miniApp.webApp?.sendData(botPayload.value)
    status.value = 'sendData called. Telegram closes the Mini App when this launch mode supports it.'
  } catch (error) {
    status.value = error.message || String(error)
  }
}
</script>

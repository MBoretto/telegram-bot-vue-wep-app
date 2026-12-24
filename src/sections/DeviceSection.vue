<template>
  <SectionCard
    id="device"
    title="Home screen, biometrics, location, and sensors"
    description="These APIs talk to the device. Initialize managers before reading their state, and start sensors only while the demo needs live values."
    version="8.0"
  >
    <h3>Home screen</h3>
    <div class="actions">
      <button type="button" :disabled="!miniApp.native('8.0')" @click="checkHomeScreen">Check home screen status</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="addHomeScreen">Add to home screen</button>
    </div>
    <p>Status: {{ homeScreenStatus || '—' }}</p>

    <h3>Biometrics</h3>
    <div class="actions">
      <button type="button" :disabled="!miniApp.native('7.2')" @click="initBiometrics">Init BiometricManager</button>
      <button type="button" :disabled="!miniApp.native('7.2')" @click="requestBiometricAccess">Request access</button>
      <button type="button" :disabled="!miniApp.native('7.2')" @click="authenticateBiometrics">Authenticate</button>
      <button type="button" :disabled="!miniApp.native('7.2')" @click="saveBiometricToken">Save demo token</button>
      <button type="button" :disabled="!miniApp.native('7.2')" @click="openBiometricSettings">Open settings</button>
    </div>
    <pre>{{ biometricState }}</pre>

    <h3>Location</h3>
    <div class="actions">
      <button type="button" :disabled="!miniApp.native('8.0')" @click="initLocation">Init LocationManager</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="readLocation">Get location</button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="openLocationSettings">Open settings</button>
    </div>
    <pre>{{ locationState }}</pre>

    <h3>Motion sensors</h3>
    <div class="actions">
      <button type="button" :disabled="!miniApp.native('8.0')" @click="toggleSensor('Accelerometer')">
        {{ sensors.Accelerometer ? 'Stop accelerometer' : 'Start accelerometer' }}
      </button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="toggleSensor('Gyroscope')">
        {{ sensors.Gyroscope ? 'Stop gyroscope' : 'Start gyroscope' }}
      </button>
      <button type="button" :disabled="!miniApp.native('8.0')" @click="toggleSensor('DeviceOrientation')">
        {{ sensors.DeviceOrientation ? 'Stop orientation' : 'Start orientation' }}
      </button>
    </div>
    <pre>{{ sensorState }}</pre>
  </SectionCard>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import SectionCard from '../components/SectionCard.vue'
import { useMiniApp } from '../composables/useMiniApp.js'

const miniApp = useMiniApp()
const homeScreenStatus = ref('')
const biometricState = ref('BiometricManager has not been initialized.')
const locationState = ref('LocationManager has not been initialized.')
const sensorState = ref('Sensors are stopped.')
const sensors = reactive({
  Accelerometer: false,
  Gyroscope: false,
  DeviceOrientation: false,
})

let sensorTimer = 0

function webApp() {
  return miniApp.webApp
}

function checkHomeScreen() {
  webApp()?.checkHomeScreenStatus((status) => {
    homeScreenStatus.value = status
  })
}

function addHomeScreen() {
  webApp()?.addToHomeScreen()
}

function refreshBiometrics() {
  const manager = webApp()?.BiometricManager
  if (!manager) {
    biometricState.value = 'BiometricManager is unavailable.'
    return
  }

  biometricState.value = miniApp.prettyJson({
    isInited: manager.isInited,
    isBiometricAvailable: manager.isBiometricAvailable,
    biometricType: manager.biometricType,
    isAccessRequested: manager.isAccessRequested,
    isAccessGranted: manager.isAccessGranted,
    isBiometricTokenSaved: manager.isBiometricTokenSaved,
    deviceId: manager.deviceId,
  })
}

function initBiometrics() {
  webApp()?.BiometricManager?.init(() => refreshBiometrics())
}

function requestBiometricAccess() {
  webApp()?.BiometricManager?.requestAccess({ reason: 'Unlock the Mini App demo' }, () => refreshBiometrics())
}

function authenticateBiometrics() {
  webApp()?.BiometricManager?.authenticate({ reason: 'Confirm the Mini App demo action' }, (ok, token) => {
    refreshBiometrics()
    miniApp.logEvent('biometricAuthenticate', { ok, hasToken: Boolean(token) })
  })
}

function saveBiometricToken() {
  webApp()?.BiometricManager?.updateBiometricToken('demo-token', () => refreshBiometrics())
}

function openBiometricSettings() {
  webApp()?.BiometricManager?.openSettings()
}

function refreshLocationManager() {
  const manager = webApp()?.LocationManager
  if (!manager) {
    locationState.value = 'LocationManager is unavailable.'
    return
  }

  locationState.value = miniApp.prettyJson({
    isInited: manager.isInited,
    isLocationAvailable: manager.isLocationAvailable,
    isAccessRequested: manager.isAccessRequested,
    isAccessGranted: manager.isAccessGranted,
  })
}

function initLocation() {
  webApp()?.LocationManager?.init(() => refreshLocationManager())
}

function readLocation() {
  webApp()?.LocationManager?.getLocation((location) => {
    locationState.value = miniApp.prettyJson(location ?? { error: 'Location unavailable or permission denied' })
  })
}

function openLocationSettings() {
  webApp()?.LocationManager?.openSettings()
}

function refreshSensors() {
  const app = webApp()
  sensorState.value = miniApp.prettyJson({
    accelerometer: app?.Accelerometer
      ? { started: app.Accelerometer.isStarted, x: app.Accelerometer.x, y: app.Accelerometer.y, z: app.Accelerometer.z }
      : null,
    gyroscope: app?.Gyroscope
      ? { started: app.Gyroscope.isStarted, x: app.Gyroscope.x, y: app.Gyroscope.y, z: app.Gyroscope.z }
      : null,
    orientation: app?.DeviceOrientation
      ? {
          started: app.DeviceOrientation.isStarted,
          absolute: app.DeviceOrientation.absolute,
          alpha: app.DeviceOrientation.alpha,
          beta: app.DeviceOrientation.beta,
          gamma: app.DeviceOrientation.gamma,
        }
      : null,
  })
}

function toggleSensor(name) {
  const sensor = webApp()?.[name]
  if (!sensor) {
    return
  }

  if (sensor.isStarted) {
    sensor.stop(() => {
      sensors[name] = false
      refreshSensors()
    })
    return
  }

  const params = name === 'DeviceOrientation'
    ? { refresh_rate: 250, need_absolute: false }
    : { refresh_rate: 250 }

  sensor.start(params, (started) => {
    sensors[name] = Boolean(started)
    refreshSensors()
  })
}

onMounted(() => {
  sensorTimer = window.setInterval(() => {
    if (sensors.Accelerometer || sensors.Gyroscope || sensors.DeviceOrientation) {
      refreshSensors()
    }
  }, 250)
})

onBeforeUnmount(() => {
  window.clearInterval(sensorTimer)
  ;['Accelerometer', 'Gyroscope', 'DeviceOrientation'].forEach((name) => {
    const sensor = webApp()?.[name]
    if (sensor?.isStarted) {
      sensor.stop()
    }
  })
})
</script>

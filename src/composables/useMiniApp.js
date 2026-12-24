import { inject } from 'vue'

export const MINI_APP_KEY = Symbol('miniApp')

export function useMiniApp() {
  const miniApp = inject(MINI_APP_KEY)

  if (!miniApp) {
    throw new Error('useMiniApp() must be used inside the Mini App provider.')
  }

  return miniApp
}

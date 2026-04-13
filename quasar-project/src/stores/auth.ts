import { defineStore } from 'pinia'
import { api } from 'boot/axios'

type SessionUser = {
  id?: number
  login?: string
  email?: string
  name?: string
}

type SessionResponse = {
  user?: SessionUser | null
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as SessionUser | null,
    loggedIn: false,
    loading: false,
  }),

  actions: {
    async fetchSession() {
      this.loading = true

      try {
        const { data } = await api.get<SessionResponse>('/api/session')
        this.user = data?.user ?? null
        this.loggedIn = !!data?.user
      } catch {
        this.user = null
        this.loggedIn = false
      } finally {
        this.loading = false
      }
    },

    async login(email: string, password: string) {
      await api.post('/auth/login', { email, password })
      await this.fetchSession()
    },

    async register(name: string, email: string, password: string) {
      await api.post('/auth/register', { name, email, password })
      await this.fetchSession()
    },

    async logout() {
      await api.post('/auth/logout')
      this.user = null
      this.loggedIn = false
    },
  },
})
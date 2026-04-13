<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Notify } from 'quasar'
import { storeToRefs } from 'pinia'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const route = useRoute()

const leftDrawerOpen = ref(false)

const authStore = useAuthStore()
const { loggedIn, user } = storeToRefs(authStore)

const menuItems = computed(() => {
  const items = [
    {
      label: 'Home',
      icon: 'home',
      to: '/',
    },
  ]

  if (!loggedIn.value) {
    items.push(
      {
        label: 'Register',
        icon: 'person_add',
        to: '/register',
      },
      {
        label: 'Login',
        icon: 'login',
        to: '/login',
      },
    )
  }

  return items
})

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

async function logout() {
  try {
    await authStore.logout()

    Notify.create({
      type: 'positive',
      message: 'Sesión cerrada correctamente',
    })

    await router.push('/login')
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        'No se pudo cerrar sesión',
    })
  }
}

onMounted(async () => {
  await authStore.fetchSession()
})
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-red-14">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title>
          Mis productos Pop Mart 
        </q-toolbar-title>



        <div v-if="loggedIn" class="row items-center q-gutter-sm">
          <span class="text-body2">{{ user?.login || user?.name || 'Usuario' }}</span>
          <q-btn
            color="negative"
            label="Logout"
            unelevated
            @click="logout"
          />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
    >
      <q-list>
        <q-item-label header>
          Navegación
        </q-item-label>

        <q-item
          v-for="item in menuItems"
          :key="item.to"
          clickable
          v-ripple
          :to="item.to"
          :active="route.path === item.to"
          active-class="bg-grey-3"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>

          <q-item-section>
            {{ item.label }}
          </q-item-section>
        </q-item>

        <q-separator v-if="loggedIn" class="q-my-sm" />

        <template v-if="loggedIn">
          <q-item>
            <q-item-section avatar>
              <q-icon name="person" />
            </q-item-section>

            <q-item-section>
              <q-item-label>{{ user?.login || user?.name || 'Usuario' }}</q-item-label>
              <q-item-label caption>{{ user?.email || '' }}</q-item-label>
            </q-item-section>
          </q-item>

          <q-item clickable v-ripple @click="logout">
            <q-item-section avatar>
              <q-icon name="logout" color="negative" />
            </q-item-section>

            <q-item-section>
              Logout
            </q-item-section>
          </q-item>
        </template>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
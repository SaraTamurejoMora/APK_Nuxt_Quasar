<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Notify } from 'quasar'
import { useAuthStore } from 'stores/auth'

interface RegisterForm {
  name: string
  email: string
  password: string
}

const router = useRouter()
const authStore = useAuthStore()

const state = reactive<RegisterForm>({
  name: '',
  email: '',
  password: '',
})

const loading = ref(false)

async function onSubmit() {
  loading.value = true

  try {
    await authStore.register(state.name, state.email, state.password)

    Notify.create({
      type: 'positive',
      message: 'Registrado correctamente. Sesión iniciada.',
    })

    await router.push('/')
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        error?.message ||
        'No se pudo registrar',
    })
  } finally {
    loading.value = false
  }
}

function loginWithGithub() {
  window.location.href = '/auth/github'
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card style="width: 100%; max-width: 420px">
      <q-card-section>
        <div class="text-h5 text-center">Register</div>
      </q-card-section>

      <q-card-section>
        <q-form class="q-gutter-md" @submit.prevent="onSubmit">
          <q-input
            v-model="state.name"
            label="Nombre"
            outlined
            lazy-rules
            :rules="[
              val => !!val || 'El nombre es obligatorio'
            ]"
          />

          <q-input
            v-model="state.email"
            label="Email"
            type="email"
            outlined
            lazy-rules
            :rules="[
              val => !!val || 'El email es obligatorio',
              val => /.+@.+\..+/.test(val) || 'Email inválido'
            ]"
          />

          <q-input
            v-model="state.password"
            label="Password"
            type="password"
            outlined
            lazy-rules
            :rules="[
              val => !!val || 'La contraseña es obligatoria',
              val => val.length >= 8 || 'Debe tener al menos 8 caracteres'
            ]"
          />

          <q-btn
            label="Submit"
            type="submit"
            color="primary"
            class="full-width"
            :loading="loading"
          />
        </q-form>

        <q-btn
          label="Login with Github"
          color="dark"
          class="full-width q-mt-md"
          @click="loginWithGithub"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>
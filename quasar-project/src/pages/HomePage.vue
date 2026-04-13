<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Notify } from 'quasar'
import { api } from 'boot/axios'
import { storeToRefs } from 'pinia'
import { useAuthStore } from 'stores/auth'

const authStore = useAuthStore()
const { loggedIn } = storeToRefs(authStore)

type Product = {
  id: number
  userId: number
  title: string
  price: number
  description: string | null
  collection: string
  type: string
  createdAt: number
  imageUrl: string | null
}

type ProductForm = {
  title: string
  price: number
  description: string
  collection: string
  type: string
  imageUrl: string
}

const products = ref<Product[]>([])
const pending = ref(false)

const q = ref('')
const sort = ref<'newest' | 'priceAsc' | 'priceDesc'>('newest')
const ALL_TYPES = '__ALL__'
const typeFilter = ref<string>(ALL_TYPES)

const createState = reactive<ProductForm>({
  title: '',
  price: 0,
  description: '',
  collection: '',
  type: '',
  imageUrl: '',
})

const editingId = ref<number | null>(null)
const editState = reactive<ProductForm>({
  title: '',
  price: 0,
  description: '',
  collection: '',
  type: '',
  imageUrl: '',
})

const sortOptions = [
  { label: 'Más nuevos', value: 'newest' },
  { label: 'Precio asc', value: 'priceAsc' },
  { label: 'Precio desc', value: 'priceDesc' },
]

const typeItems = computed(() => {
  const set = new Set(products.value.map((p) => p.type).filter(Boolean))
  return [
    { label: 'Todos', value: ALL_TYPES },
    ...[...set].sort().map((t) => ({ label: t, value: t })),
  ]
})

async function loadProducts() {
  pending.value = true

  try {
    const { data } = await api.get('/api/products', {
      params: {
        q: q.value || undefined,
        type: typeFilter.value === ALL_TYPES ? undefined : typeFilter.value,
        sort: sort.value,
      },
    })

    products.value = data ?? []
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        'No se pudieron cargar los productos',
    })
  } finally {
    pending.value = false
  }
}

function resetCreateForm() {
  Object.assign(createState, {
    title: '',
    price: 0,
    description: '',
    collection: '',
    type: '',
    imageUrl: '',
  })
}

async function onCreate() {
  try {
    await api.post('/api/products', {
      title: createState.title,
      price: createState.price,
      description: createState.description,
      collection: createState.collection,
      type: createState.type,
      imageUrl: createState.imageUrl || '',
    })

    Notify.create({
      type: 'positive',
      message: 'Producto creado',
    })

    resetCreateForm()
    await loadProducts()
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        'No se pudo crear el producto',
    })
  }
}

function startEdit(p: Product) {
  editingId.value = p.id
  editState.title = p.title
  editState.price = p.price
  editState.description = p.description ?? ''
  editState.collection = p.collection
  editState.type = p.type
  editState.imageUrl = p.imageUrl ?? ''
}

async function onSaveEdit() {
  if (editingId.value == null) return

  try {
    await api.put(`/api/products/${editingId.value}`, {
      title: editState.title,
      price: editState.price,
      description: editState.description,
      collection: editState.collection,
      type: editState.type,
      imageUrl: editState.imageUrl || '',
    })

    Notify.create({
      type: 'positive',
      message: 'Producto actualizado',
    })

    editingId.value = null
    await loadProducts()
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        'No se pudo actualizar el producto',
    })
  }
}

async function onDelete(id: number) {
  try {
    await api.delete(`/api/products/${id}`)

    Notify.create({
      type: 'positive',
      message: 'Producto eliminado',
    })

    await loadProducts()
  } catch (error: any) {
    Notify.create({
      type: 'negative',
      message:
        error?.response?.data?.statusMessage ||
        error?.response?.data?.message ||
        'No se pudo eliminar el producto',
    })
  }
}

function clearFilters() {
  q.value = ''
  typeFilter.value = ALL_TYPES
  sort.value = 'newest'
  loadProducts()
}

onMounted(async () => {
  Notify.create({
    message: 'Toast test',
    type: 'info',
  })

  await authStore.fetchSession()
  await loadProducts()
})
</script>

<template>
  <q-page class="q-pa-md">
    <div class="q-mx-auto" style="max-width: 1100px">
      <div class="text-h4 q-mb-md">Productos Pop Mart</div>

      <q-card class="q-mb-md">
        <q-card-section>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-4">
              <q-input
                v-model="q"
                label="Buscar"
                placeholder="Labubu, Skullpanda..."
                outlined
              />
            </div>

            <div class="col-12 col-md-4">
              <q-select
                v-model="typeFilter"
                label="Tipo"
                outlined
                emit-value
                map-options
                :options="typeItems"
              />
            </div>

            <div class="col-12 col-md-4">
              <q-select
                v-model="sort"
                label="Orden"
                outlined
                emit-value
                map-options
                :options="sortOptions"
              />
            </div>
          </div>

          <div class="q-mt-md row q-gutter-sm">
            <q-btn color="primary" label="Aplicar" @click="loadProducts" />
            <q-btn flat color="primary" label="Limpiar" @click="clearFilters" />
          </div>
        </q-card-section>
      </q-card>

      <q-card v-if="loggedIn" class="q-mb-md">
        <q-card-section>
          <div class="text-h6">Añadir producto</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="onCreate">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-input
                  v-model="createState.title"
                  label="Título"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Título obligatorio']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model.number="createState.price"
                  label="Precio"
                  type="number"
                  outlined
                  lazy-rules
                  :rules="[val => val >= 0 || 'Precio inválido']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model="createState.collection"
                  label="Colección"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Colección obligatoria']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model="createState.type"
                  label="Tipo"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Tipo obligatorio']"
                />
              </div>
            </div>

            <q-input
              v-model="createState.description"
              label="Descripción"
              outlined
            />

            <q-input
              v-model="createState.imageUrl"
              label="Imagen (URL)"
              placeholder="https://..."
              outlined
            />

            <q-btn label="Crear" type="submit" color="primary" />
          </q-form>
        </q-card-section>
      </q-card>

      <q-card class="q-mb-md">
        <q-card-section>
          <div class="text-h6">Listado</div>
        </q-card-section>

        <q-card-section>
          <div v-if="pending" class="text-grey-7">Cargando...</div>

          <div v-else class="column q-gutter-sm">
            <q-card
              v-for="p in products"
              :key="p.id"
              flat
              bordered
            >
              <q-card-section class="row items-start no-wrap q-gutter-md">
                <img
                  v-if="p.imageUrl"
                  :src="p.imageUrl"
                  alt=""
                  style="width: 64px; height: 64px; object-fit: cover; border-radius: 8px"
                />

                <div class="col">
                  <div class="text-subtitle1">
                    {{ p.title }} — {{ p.price }}€
                  </div>
                  <div class="text-body2 text-grey-7">
                    {{ p.collection }} · {{ p.type }}
                  </div>
                  <div class="text-body2 text-grey-6">
                    {{ p.description || '—' }}
                  </div>
                </div>

                <div v-if="loggedIn" class="column q-gutter-sm">
                  <q-btn
                    size="sm"
                    color="primary"
                    outline
                    label="Editar"
                    @click="startEdit(p)"
                  />
                  <q-btn
                    size="sm"
                    color="negative"
                    outline
                    label="Eliminar"
                    @click="onDelete(p.id)"
                  />
                </div>
              </q-card-section>
            </q-card>

            <div v-if="products.length === 0" class="text-grey-7">
              No hay productos.
            </div>
          </div>
        </q-card-section>
      </q-card>

      <q-card v-if="loggedIn && editingId !== null">
        <q-card-section>
          <div class="text-h6">Editar producto #{{ editingId }}</div>
        </q-card-section>

        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="onSaveEdit">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-input
                  v-model="editState.title"
                  label="Título"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Título obligatorio']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model.number="editState.price"
                  label="Precio"
                  type="number"
                  outlined
                  lazy-rules
                  :rules="[val => val >= 0 || 'Precio inválido']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model="editState.collection"
                  label="Colección"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Colección obligatoria']"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-input
                  v-model="editState.type"
                  label="Tipo"
                  outlined
                  lazy-rules
                  :rules="[val => !!val || 'Tipo obligatorio']"
                />
              </div>
            </div>

            <q-input
              v-model="editState.description"
              label="Descripción"
              outlined
            />

            <q-input
              v-model="editState.imageUrl"
              label="Imagen (URL)"
              outlined
            />

            <div class="row q-gutter-sm">
              <q-btn label="Guardar" type="submit" color="primary" />
              <q-btn
                label="Cancelar"
                flat
                color="primary"
                @click="editingId = null"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>
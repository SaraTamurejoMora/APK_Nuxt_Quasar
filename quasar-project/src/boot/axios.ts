import { boot } from 'quasar/wrappers'
import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  withCredentials: true,
})

export default boot(({ app }) => {
  app.config.globalProperties.$api = api
})

export { api }
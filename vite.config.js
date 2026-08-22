import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// На GitHub Pages сайт живёт по адресу /wending-landing/, поэтому у сборки
// свой префикс. Локально (dev, preview) он не нужен — там корень.
// Свой домен? Достаточно собрать с BASE_PATH=/ : npm run build -- --base=/
const base = process.env.BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '/wending-landing/' : '/')

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [vue()],
})

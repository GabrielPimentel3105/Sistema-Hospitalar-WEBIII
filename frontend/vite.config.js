import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// A porta 5173 é a origem liberada no CORS da API (appsettings.json → Cors:OrigensPermitidas).
// strictPort evita o Vite subir em outra porta sem avisar e o navegador bloquear as chamadas.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true }
})

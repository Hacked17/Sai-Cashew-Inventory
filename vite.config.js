import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const appsScript = mode === 'apps-script'

  return {
    base: '/',
    plugins: [react()],
    define: appsScript
      ? {
          'import.meta.env.VITE_API_URL': JSON.stringify(''),
          'import.meta.env.VITE_API_TOKEN': JSON.stringify('')
        }
      : {},
    build: appsScript
      ? {
          cssCodeSplit: false,
          rollupOptions: {
            output: {
              format: 'iife',
              inlineDynamicImports: true
            }
          }
        }
      : {}
  }
})
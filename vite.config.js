import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// If your repo name is different from 'cursor-cost-chain', change the base below.
export default defineConfig({
  plugins: [react()],
  base: '/cursor-cost-chain/',
})

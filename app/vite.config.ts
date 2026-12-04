import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Relative base so dist/ works from any static host or sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
})

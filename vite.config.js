import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // 1. Build Settings
  build: {
    // CRITICAL FOR ANONYMITY:
    // Prevents generating map files that reveal your local computer's file paths
    sourcemap: false,
  },

  // 2. Code Cleaning
  esbuild: {
    // Drops console.log and debuggers to keep the console clean and hide data logs
    drop: ['console', 'debugger'],
  },
})
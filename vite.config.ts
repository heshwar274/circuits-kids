import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { offlineApp } from './offline/plugin.ts'

const SERVER = process.env.API_SERVER ?? 'http://127.0.0.1:8787'

// While testing on this computer, /api/... goes to the local server (`npm run dev` starts both).
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), offlineApp()],
  // the chunks of 📖 My school book get their own folder, so the installed app does not store them for everybody
  build: {
    copyPublicDir: !isSsrBuild, // the tests are ssr builds: they do not need a copy of the 20,000 recordings
    rolldownOptions: {
      output: { chunkFileNames: (c) => (c.moduleIds.some((id) => /[\\/]src[\\/]modules[\\/]|SchoolBook|ClassGames|ChapterGames|[\\/]src[\\/]teach[\\/](films|pro|periods)[\\/]/.test(id)) ? 'book/[name]-[hash].js' : 'assets/[name]-[hash].js') },
    },
  },
  server: {
    // the recordings are not watched for changes: so many files would freeze the website while testing
    watch: { ignored: [`${import.meta.dirname.replaceAll('\\', '/')}/public/voice/**`] },
    proxy: {
      '/api': {
        target: SERVER,
        changeOrigin: true,
        ws: true, // 📱 the link between the laptop and a real phone
        // the server only listens to its own pages: while testing, this page is one of them
        configure: (proxy) => {
          proxy.on('proxyReq', (req) => req.getHeader('origin') && req.setHeader('origin', SERVER))
          proxy.on('proxyReqWs', (req) => req.setHeader('origin', SERVER))
        },
      },
    },
  },
}))

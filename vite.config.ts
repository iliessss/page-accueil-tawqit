import { defineConfig } from 'vite'
import path from 'path'
import fs from 'fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

// En dev : sert les pages statiques de public/ (articles, interventions) quand on
// ouvre leur dossier (/articles/xxx/), comme Vercel en production, au lieu de
// renvoyer l'appli React.
function publicDirIndex() {
  return {
    name: 'public-dir-index',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = (req.url || '').split('?')[0]
        if (url !== '/' && url.endsWith('/')) {
          const file = path.resolve(__dirname, 'public' + decodeURI(url), 'index.html')
          if (fs.existsSync(file)) req.url = url + 'index.html'
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    publicDirIndex(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  // En prod, vercel.json fait le même rewrite (appel same-origin, pas de CORS).
  server: {
    proxy: {
      '/api/prayer-times': {
        target: 'https://tawqit-api-1078926607042.europe-west1.run.app',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/app'),
    },
  },
})

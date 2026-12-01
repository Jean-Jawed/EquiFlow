import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const SEO_PAGES = ["alternative-tricount", "alternative-splitwise", "comparatif-applications-partage-depenses"]

const devRouter = {
  name: 'dev-router',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url.startsWith('/group/') || req.url === '/confidentialite') {
        req.url = '/app.html'
      } else if (SEO_PAGES.includes(req.url.split('?')[0].slice(1))) {
        req.url = req.url.replace(/^\/([^?]+)/, '/$1.html')
      }
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), devRouter],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        application: 'application.html',
        app: 'app.html',
        'alternative-tricount': 'alternative-tricount.html',
        'alternative-splitwise': 'alternative-splitwise.html',
        'comparatif-applications-partage-depenses': 'comparatif-applications-partage-depenses.html',
      },
    },
  },
})

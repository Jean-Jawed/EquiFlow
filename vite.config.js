import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const SEO_PAGES = ["alternative-tricount", "alternative-splitwise", "comparatif-applications-partage-depenses"]
const EN_PAGES = ["application", "tricount-alternative", "splitwise-alternative", "expense-sharing-apps-compared"]

const devRouter = {
  name: 'dev-router',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = req.url.split('?')[0]
      if (req.url.startsWith('/group/') || path === '/confidentialite') {
        req.url = '/app.html'
      } else if (req.url.startsWith('/en/group/') || path === '/en/privacy') {
        req.url = '/en/app.html'
      } else if (path === '/en') {
        req.url = '/en/'
      } else if (EN_PAGES.includes(path.replace(/^\/en\//, '')) && path.startsWith('/en/')) {
        req.url = req.url.replace(/^\/en\/([^?]+)/, '/en/$1.html')
      } else if (SEO_PAGES.includes(path.slice(1))) {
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
        // Version anglaise
        'en/main': 'en/index.html',
        'en/application': 'en/application.html',
        'en/app': 'en/app.html',
        'en/tricount-alternative': 'en/tricount-alternative.html',
        'en/splitwise-alternative': 'en/splitwise-alternative.html',
        'en/expense-sharing-apps-compared': 'en/expense-sharing-apps-compared.html',
      },
    },
  },
})

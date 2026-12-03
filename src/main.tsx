import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter-tight/latin-300.css'
import '@fontsource/inter-tight/latin-400.css'
import '@fontsource/inter-tight/latin-500.css'
// Display serif: headings and the wordmark, with italic for accents
import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/bodoni-moda/latin-400-italic.css'
import '@fontsource/bodoni-moda/latin-500.css'
import './index.css'
import App from './App'
import { ContentProvider, loadContent } from './content/context'
import { applyTheme } from './content/theme'

// The page waits for the published content before its first render, so the scroll animations are
// set up once, on the final text and images.
loadContent().then((content) => {
  applyTheme(content.theme)
  document.title = content.site.seoTitle
  document.querySelector('meta[name="description"]')?.setAttribute('content', content.site.seoDescription)

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ContentProvider value={content}>
        <App />
      </ContentProvider>
    </StrictMode>,
  )
})

import { initializeBrandSearch } from './brand-search'
const GARS_URL = 'http://localhost:3000'

const icons = require.context('../images', false, /\.svg$/i)

const documents = require.context('../policy', false, /\.pdf$/i)

export function initializeSite() {
  document.querySelectorAll('[data-gars-path]').forEach((link) => {
    link.href = new URL(link.dataset.garsPath, GARS_URL).href
  })

  document.querySelectorAll('[data-brand-icon]').forEach((image) => {
    image.src = icons(`./${image.dataset.brandIcon}.svg`)
  })

  document.querySelectorAll('[data-brand-document]').forEach((link) => {
    link.href = documents(`./${link.dataset.brandDocument}`)
  })

  let favicon = document.querySelector('link[rel="icon"]')

  if (!favicon) {
    favicon = document.createElement('link')
    favicon.rel = 'icon'
    document.head.append(favicon)
  }

  favicon.href = icons('./favicon.svg')

  initializeBrandSearch()
}

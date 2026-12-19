const sections = [
  {
    slug: 'brand-platform',
    title: 'Бренд-платформа',
    keywords: 'бренд нейминг название миссия ценности архетип маскот'
  },
  {
    slug: 'typography',
    title: 'Типографика',
    keywords: 'шрифт шрифты nagel tt norms текст заголовки начертание'
  },
  {
    slug: 'colors',
    title: 'Цвета',
    keywords: 'цвет палитра фон фоны кнопки акцент цветовые токены'
  },
  {
    slug: 'composition',
    title: 'Композиция',
    keywords: 'сетка колонки отступы композиция размеры модульная сетка'
  },
  {
    slug: 'animation',
    title: 'Анимация',
    keywords: 'анимации наведение hover переходы интерактив'
  },
  {
    slug: 'motion',
    title: 'Моушн',
    keywords: 'motion движение ролики видео'
  },
  {
    slug: 'effects',
    title: 'Эффекты',
    keywords: 'эффект свечение градиент стекло blur glass'
  },
  {
    slug: 'merch',
    title: 'Мерч',
    keywords: 'мерчандайз одежда сувениры футболка стикеры'
  }
]

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim()
}

function matches(value, query) {
  const words = normalize(value).split(' ')

  return query
    .split(' ')
    .every((word) => words.some((item) => item.startsWith(word)))
}

function relevance(section, query) {
  if (normalize(section.title) === query) return 100
  if (matches(section.title, query)) return 90

  if (section.labels.some((label) => normalize(label) === query)) return 80
  if (section.labels.some((label) => matches(label, query))) return 70
  if (matches(section.keywords, query)) return 60
  if (matches(section.text, query)) return 30

  return 0
}

async function loadSections() {
  const directory = new URL(
    document.body.classList.contains('S_BrandPage') ? './' : './pages/',
    window.location.href
  )

  return Promise.all(
    sections.map(async (section) => {
      const url = new URL(section.slug + '.html', directory).href

      const result = {
        ...section,
        url,
        labels: [],
        text: ''
      }

      try {
        const response = await fetch(url)

        if (!response.ok) return result

        const html = await response.text()
        const page = new DOMParser().parseFromString(html, 'text/html')
        const content = page.querySelector('.W_BrandPageContent')

        if (content) {
          result.labels = Array.from(
            content.querySelectorAll('h1, h2, h3, h4, h5, h6, dt'),
            (label) => label.textContent
          )

          result.text = content.textContent
        }
      } catch {}

      return result
    })
  )
}

export function initializeBrandSearch() {
  const nav = document.querySelector('.W_BrandSiteNav')
  const icon = nav?.querySelector('.Q_BrandSearchIcon')
  const oldLink = icon?.closest('.A_BrandSiteLink')

  if (!oldLink || nav.querySelector('.W_BrandSearchForm')) return
  const searchIcon = document.createElement('span')

  searchIcon.className = 'Q_BrandSearchIcon'
  searchIcon.setAttribute('aria-hidden', 'true')

  const toggle = document.createElement('button')

  toggle.type = 'button'
  toggle.className = 'A_BrandSiteLink A_BrandSearchToggle'
  toggle.setAttribute('aria-label', 'Поиск по брендбуку')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.append(searchIcon.cloneNode(true))

  oldLink.replaceWith(toggle)

  const form = document.createElement('form')

  form.className = 'W_BrandSearchForm'
  form.setAttribute('role', 'search')
  form.hidden = true

  form.innerHTML = `
    <input
      class="A_BrandSearchInput"
      type="text"
      placeholder="Поиск по брендбуку"
      aria-label="Поиск по брендбуку"
      autocomplete="off"
    />
    <button
      class="A_BrandSearchButton A_BrandSearchSubmit"
      type="submit"
      aria-label="Найти раздел"
    ></button>
    <button
      class="A_BrandSearchButton A_BrandSearchClose"
      type="button"
      aria-label="Закрыть поиск"
    >×</button>
    <span class="A_BrandSearchStatus" role="status"></span>
  `

  nav.append(form)

  const input = form.querySelector('input')
  const submit = form.querySelector('.A_BrandSearchSubmit')
  const close = form.querySelector('.A_BrandSearchClose')
  const status = form.querySelector('.A_BrandSearchStatus')

  submit.append(searchIcon.cloneNode(true))

  let indexPromise
  let searchRun = 0

  function openSearch() {
    nav.classList.add('W_BrandSiteNav--search-open')
    toggle.setAttribute('aria-expanded', 'true')

    form.hidden = false
    input.focus()
  }

  function closeSearch(restoreFocus = true) {
    searchRun += 1

    form.hidden = true
    input.value = ''
    status.textContent = ''

    nav.classList.remove('W_BrandSiteNav--search-open')
    toggle.setAttribute('aria-expanded', 'false')

    if (restoreFocus) toggle.focus()
  }

  toggle.addEventListener('click', openSearch)

  close.addEventListener('click', () => closeSearch())

  input.addEventListener('input', () => {
    searchRun += 1
    status.textContent = ''
  })

  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
    }
  })

  document.addEventListener('pointerdown', (event) => {
    if (!form.hidden && !nav.contains(event.target)) {
      closeSearch(false)
    }
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()

    const query = normalize(input.value)
    const run = ++searchRun

    if (!query) {
      input.focus()
      return
    }

    status.textContent = 'Ищем…'
    indexPromise ||= loadSections()

    const index = await indexPromise

    if (run !== searchRun || form.hidden) return

    const best = index
      .map((section) => ({
        section,
        score: relevance(section, query)
      }))
      .sort((a, b) => b.score - a.score)[0]

    if (!best || !best.score) {
      status.textContent = 'Ничего не найдено'
      input.focus()
      return
    }

    window.location.assign(best.section.url)
  })
}

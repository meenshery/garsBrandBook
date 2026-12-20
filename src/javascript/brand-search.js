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

const anchorSelector =
  'h2, h3, h4, h5, h6, dt, .A_BrandTypeName, .A_BrandColorLabel'

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim()
}

function textOf(element) {
  return (element?.textContent || '').replace(/\s+/g, ' ').trim()
}

function matches(value, query) {
  const text = normalize(value)

  return query.split(' ').every((word) => text.includes(word))
}

function titleScore(title, query) {
  const value = normalize(title)

  if (value === query) return 100
  if (value.startsWith(query)) return 90
  if (matches(title, query)) return 80

  return 0
}

function addAnchors(content) {
  if (!content) return []

  const used = new Set(
    Array.from(content.querySelectorAll('[id]'), (element) => element.id)
  )

  return Array.from(content.querySelectorAll(anchorSelector), (label) => {
    const title = textOf(label)

    if (!label.id) {
      const base = 'brand-' + (normalize(title).replace(/ /g, '-') || 'part')
      let id = base
      let number = 2

      while (used.has(id)) {
        id = base + '-' + number++
      }

      label.id = id
      used.add(id)
    }

    label.setAttribute('data-brand-search-anchor', '')

    const block = label.closest(
      '.M_BrandDefinition, .M_BrandTypeRow, .M_BrandColorSwatch, .C_BrandColorGroup, section'
    )

    const group = label.closest('.C_BrandColorGroup')
    const groupTitle = textOf(group?.querySelector('h2'))

    return {
      id: label.id,
      title,
      text: textOf(block || label),
      group: groupTitle === title ? '' : groupTitle
    }
  })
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
        items: [],
        text: ''
      }

      try {
        const response = await fetch(url)

        if (!response.ok) return result

        const html = await response.text()
        const page = new DOMParser().parseFromString(html, 'text/html')
        const content = page.querySelector('.W_BrandPageContent')

        result.items = addAnchors(content)
        result.text = textOf(content)
      } catch {}

      return result
    })
  )
}

function findResults(index, query) {
  const results = []

  index.forEach((section) => {
    const items = section.items
      .map((item) => {
        const score = titleScore(item.title, query)

        return {
          title: item.title,
          context: [section.title, item.group].filter(Boolean).join(' · '),
          url: section.url + '#' + encodeURIComponent(item.id),
          score: score || (matches(item.text, query) ? 40 : 0),
          excerpt: score ? '' : item.text
        }
      })
      .filter((item) => item.score)

    const score = titleScore(section.title, query)

    if (score) {
      results.push({
        ...section,
        score: score + 5,
        context: '',
        excerpt: ''
      })
    } else if (!items.length) {
      if (matches(section.keywords, query)) {
        results.push({
          ...section,
          score: 60,
          context: '',
          excerpt: section.keywords
        })
      } else if (matches(section.text, query)) {
        results.push({
          ...section,
          score: 30,
          context: '',
          excerpt: section.text
        })
      }
    }

    results.push(...items)
  })

  return results.sort((a, b) => b.score - a.score).slice(0, 6)
}

function highlightPattern(query) {
  const words = query
    .split(' ')
    .sort((a, b) => b.length - a.length)
    .map((word) => word.replace(/е/g, '[её]'))

  return new RegExp('(' + words.join('|') + ')', 'gi')
}

function highlight(element, value, query) {
  value.split(highlightPattern(query)).forEach((part, index) => {
    if (index % 2 === 0) {
      element.append(document.createTextNode(part))
    } else {
      const mark = document.createElement('mark')

      mark.className = 'Q_BrandSearchMatch'
      mark.textContent = part

      element.append(mark)
    }
  })
}

function excerpt(value, query) {
  const position = value.search(highlightPattern(query))
  const start = Math.max(0, position - 25)
  const end = Math.min(value.length, start + 90)

  return (
    (start ? '…' : '') +
    value.slice(start, end) +
    (end < value.length ? '…' : '')
  )
}

export function initializeBrandSearch() {
  addAnchors(document.querySelector('.W_BrandPageContent'))

  if (window.location.hash) {
    try {
      const target = document.getElementById(
        decodeURIComponent(window.location.hash.slice(1))
      )

      if (target?.hasAttribute('data-brand-search-anchor')) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ block: 'start' })
        })
      }
    } catch {}
  }

  const nav = document.querySelector('.W_BrandSiteNav')
  const panel = nav?.querySelector('.W_BrandMenuPanel')
  const toggle = panel?.querySelector('.A_BrandSearchToggle')
  const menuToggle = nav?.querySelector('.A_BrandMenuToggle')

  if (!toggle || nav.querySelector('.W_BrandSearchForm')) return

  toggle.setAttribute('aria-expanded', 'false')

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
      aria-controls="brand-search-results"
      autocomplete="off"
    />

    <button
      class="A_BrandSearchButton A_BrandSearchSubmit"
      type="submit"
      aria-label="Найти раздел"
    >
      <span class="Q_BrandSearchIcon" aria-hidden="true"></span>
    </button>

    <button
      class="A_BrandSearchButton A_BrandSearchClose"
      type="button"
      aria-label="Закрыть поиск"
    >
      ×
    </button>

    <div class="W_BrandSearchDropdown" hidden>
      <ul
        class="C_BrandSearchResults"
        id="brand-search-results"
        aria-label="Результаты поиска"
      ></ul>

      <p class="A_BrandSearchStatus" role="status" hidden></p>
    </div>
  `

  panel.append(form)

  const input = form.querySelector('input')
  const close = form.querySelector('.A_BrandSearchClose')
  const dropdown = form.querySelector('.W_BrandSearchDropdown')
  const list = form.querySelector('.C_BrandSearchResults')
  const status = form.querySelector('.A_BrandSearchStatus')

  const mobile = window.matchMedia('(max-width: 600px)')

  function openMenu() {
    nav.classList.add('W_BrandSiteNav--menu-open')
    menuToggle.setAttribute('aria-expanded', 'true')
    menuToggle.setAttribute('aria-label', 'Закрыть меню')
  }

  function closeMenu(restoreFocus = false) {
    closeSearch(false)
    nav.classList.remove('W_BrandSiteNav--menu-open')
    menuToggle.setAttribute('aria-expanded', 'false')
    menuToggle.setAttribute('aria-label', 'Открыть меню')

    if (restoreFocus && mobile.matches) menuToggle.focus()
  }

  let indexPromise
  let searchRun = 0

  function clearResults() {
    list.replaceChildren()
    status.textContent = ''
    status.hidden = true
    dropdown.hidden = true
  }

  function showMessage(message) {
    dropdown.hidden = false
    status.textContent = message
    status.hidden = false
  }

  function openSearch() {
    if (mobile.matches) openMenu()

    nav.classList.add('W_BrandSiteNav--search-open')
    toggle.setAttribute('aria-expanded', 'true')

    form.hidden = false
    input.focus()

    indexPromise ||= loadSections()
  }

  function closeSearch(restoreFocus = true) {
    searchRun += 1

    form.hidden = true
    input.value = ''

    clearResults()

    nav.classList.remove('W_BrandSiteNav--search-open')
    toggle.setAttribute('aria-expanded', 'false')

    if (restoreFocus) toggle.focus()
  }

  function navigate(url) {
    closeMenu()
    window.location.assign(url)
  }

  function renderResults(results, query) {
    clearResults()

    if (!results.length) {
      showMessage('Ничего не найдено')
      return
    }

    dropdown.hidden = false

    results.forEach((result) => {
      const item = document.createElement('li')
      const link = document.createElement('a')

      link.className = 'A_BrandSearchResult'
      link.href = result.url

      const title = document.createElement('span')

      highlight(title, result.title, query)
      link.append(title)

      if (result.context) {
        const context = document.createElement('span')

        context.className = 'A_BrandSearchResultContext'

        highlight(context, result.context, query)
        link.append(context)
      }

      if (result.excerpt) {
        const description = document.createElement('span')

        description.className = 'A_BrandSearchResultContext'

        highlight(description, excerpt(result.excerpt, query), query)

        link.append(description)
      }

      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
          return
        }

        event.preventDefault()
        navigate(result.url)
      })

      item.append(link)
      list.append(item)
    })
  }

  async function updateResults(submit = false) {
    const query = normalize(input.value)
    const run = ++searchRun

    clearResults()

    if (!query) return

    showMessage('Ищем…')

    indexPromise ||= loadSections()

    const index = await indexPromise

    if (run !== searchRun || form.hidden) return

    const results = findResults(index, query)

    if (submit && results.length) {
      navigate(results[0].url)
      return
    }

    renderResults(results, query)
  }

  menuToggle.addEventListener('click', () => {
    if (nav.classList.contains('W_BrandSiteNav--menu-open')) {
      closeMenu()
    } else {
      openMenu()
      panel.querySelector('a').focus()
    }
  })

  mobile.addEventListener('change', () => {
    const focusInside = nav.contains(document.activeElement)
    closeMenu()
    if (focusInside) {
      if (mobile.matches) menuToggle.focus()
      else toggle.focus()
    }
  })

  toggle.addEventListener('click', openSearch)

  close.addEventListener('click', () => closeSearch())

  input.addEventListener('input', () => updateResults())

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    updateResults(true)
  })

  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
      return
    }

    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return

    const links = Array.from(list.querySelectorAll('a'))

    if (!links.length) return

    event.preventDefault()

    const current = links.indexOf(document.activeElement)

    const next =
      event.key === 'ArrowDown'
        ? (current + 1) % links.length
        : current <= 0
          ? links.length - 1
          : current - 1

    links[next].focus()
  })

  nav.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      nav.classList.contains('W_BrandSiteNav--menu-open')
    ) {
      event.preventDefault()
      closeMenu(true)
    }
  })

  document.addEventListener('pointerdown', (event) => {
    if (!nav.contains(event.target)) {
      if (mobile.matches) closeMenu()
      else if (!form.hidden) closeSearch(false)
    }
  })

  nav.addEventListener('focusout', (event) => {
    if (
      event.relatedTarget &&
      !nav.contains(event.relatedTarget) &&
      mobile.matches &&
      nav.classList.contains('W_BrandSiteNav--menu-open')
    ) {
      closeMenu()
    }
  })

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) closeMenu()
  })
}

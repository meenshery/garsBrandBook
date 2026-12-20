const context = require.context(
  '../images/games_covers',
  false,
  /\.(webp|avif|png|jpe?g)$/i
)

export const covers = context.keys().map((key) => context(key))

function shuffle(items) {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

export function initializeCoverBurst() {
  const backgroundLayer = document.querySelector('.W_BrandCoverBurst')

  if (!backgroundLayer || !covers.length) return

  const foregroundLayer = document.createElement('div')

  foregroundLayer.className = 'W_BrandCoverBurst'
  foregroundLayer.style.zIndex = '1'
  foregroundLayer.setAttribute('aria-hidden', 'true')

  backgroundLayer.after(foregroundLayer)

  const stickers = []

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function remove(sticker) {
    window.clearTimeout(sticker.timer)
    sticker.image.remove()

    const index = stickers.indexOf(sticker)

    if (index !== -1) {
      stickers.splice(index, 1)
    }
  }

  function burst(button, layer) {
    if (motion.matches) return

    const rect = button.getBoundingClientRect()
    const bounds = layer.getBoundingClientRect()

    const x = rect.left + rect.width / 2 - bounds.left
    const y = rect.top + rect.height / 2 - bounds.top

    shuffle(covers)
      .slice(0, 5)
      .forEach((url, i) => {
        const image = new Image()

        image.className = 'Q_BrandCoverSticker'
        image.alt = ''
        image.draggable = false
        image.src = url

        const angle = -Math.PI / 2 + (i - 2) * 0.44

        const distance = 135 + Math.random() * 95

        const endX = Math.max(
          46,
          Math.min(bounds.width - 46, x + Math.cos(angle) * distance)
        )

        const endY = Math.max(
          46,
          Math.min(bounds.height - 46, y + Math.sin(angle) * distance)
        )

        image.style.left = `${x}px`
        image.style.top = `${y}px`

        image.style.setProperty('--cover-x', `${endX - x}px`)

        image.style.setProperty('--cover-y', `${endY - y}px`)

        image.style.setProperty(
          '--cover-rotation',
          `${(Math.random() - 0.5) * 30}deg`
        )

        image.style.animationDelay = `${i * 45}ms`

        image
          .decode()
          .then(() => {
            if (motion.matches || !layer.isConnected) {
              return
            }

            while (stickers.length >= 24) {
              remove(stickers[0])
            }

            const sticker = {
              image,
              timer: null
            }

            stickers.push(sticker)
            layer.append(image)

            sticker.timer = window.setTimeout(() => remove(sticker), 4500)
          })
          .catch(() => {})
      })
  }

  document.querySelectorAll('[data-cover-burst]').forEach((button, index) => {
    button.addEventListener('click', () => {
      const layer = index === 1 ? foregroundLayer : backgroundLayer

      burst(button, layer)
    })
  })
}

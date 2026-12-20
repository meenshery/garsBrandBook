import './page.css'

import { initializeSite } from './javascript/site'

const videos = require.context('./videos', false, /\.webm$/i)

initializeSite()

document.querySelectorAll('video[data-brand-video]').forEach((video) => {
  video.muted = true
  video.src = videos(`./${video.dataset.brandVideo}`)
})

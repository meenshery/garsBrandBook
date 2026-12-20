import './page.css'

import { initializeSite } from './javascript/site'

const videos = require.context('./videos', false, /\.webm$/i)
const merchImages = require.context('./images/merch', false, /\.png$/i)

initializeSite()

document.querySelectorAll('video[data-brand-video]').forEach((video) => {
  video.muted = true
  video.src = videos(`./${video.dataset.brandVideo}`)
})

document.querySelectorAll('img[data-brand-merch]').forEach((image) => {
  image.src = merchImages(`./${image.dataset.brandMerch}`)
})

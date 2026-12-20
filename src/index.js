import './index.css'

import { initializeSite } from './javascript/site'

import { initializeCoverBurst, covers } from './javascript/cover-burst'

import { initializeLogoCoverRotation } from './javascript/logo-cover-rotation'

initializeSite()
initializeCoverBurst()

document.querySelectorAll('.Q_AnimatedLogo').forEach((logo) => {
  initializeLogoCoverRotation(logo, covers)
})

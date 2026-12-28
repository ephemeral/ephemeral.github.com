import React from 'react'
import { createRoot } from 'react-dom/client'
// Polices servies avec le site, sans passer par Google Fonts.
import '@fontsource/anton/400.css'
import '@fontsource/vt323/400.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import { App } from './App.jsx'
import './styles.css'

// Sans WebGL (vieil appareil, navigateur qui le bloque), on montre le CV en texte déjà présent dans la page.
function fallback() {
  document.documentElement.classList.add('no-webgl')
  document.getElementById('root')?.remove()
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// Si la scène plante malgré tout, même repli plutôt qu'un écran noir.
class Guard extends React.Component {
  componentDidCatch() { fallback() }
  static getDerivedStateFromError() { return { failed: true } }
  state = { failed: false }
  render() { return this.state.failed ? null : this.props.children }
}

if (hasWebGL()) createRoot(document.getElementById('root')).render(<Guard><App /></Guard>)
else fallback()

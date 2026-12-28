import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { agentFiles } from './scripts/agent-files.js'

// base './' : le site fonctionne à la racine d'un domaine comme dans un sous-dossier.
// agentFiles : version texte du CV pour les agents et les lecteurs d'écran (voir scripts/agent-files.js).
export default defineConfig({ base: './', plugins: [react(), agentFiles()] })

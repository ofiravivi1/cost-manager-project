/*
 * vite.config.js
 * Settings for Vite, the tool that runs the development server
 * (npm run dev) and builds the site for Netlify (npm run build).
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Use the React plugin so Vite understands JSX files
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});

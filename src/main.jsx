/*
 * main.jsx
 * The entry point of the Cost Manager React application.
 * It finds the root element in index.html and renders the App
 * component inside it.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Render the whole application inside the root element of index.html.
// StrictMode runs extra checks during development to find problems early.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

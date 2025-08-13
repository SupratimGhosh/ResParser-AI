import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'


// Create the root element
const root = createRoot(document.getElementById('root'));

// Render the app
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Close database on window unload
// Close database on window unload (removed for browser compatibility)

// Handle Electron app quit if in Electron environment
if (window.electron) {
  window.electron.onAppQuit(() => {
    // closeDatabase(); // This should be handled in the main process
  });
}

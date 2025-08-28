// frontend/src/index.tsx - Add this BEFORE ReactDOM.render
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// CRITICAL: Handle all promise rejections BEFORE React sees them
window.addEventListener('unhandledrejection', (event) => {
  // Log the error for debugging (but prevent React overlay)
  console.error('🔥 Unhandled promise rejection caught:', event.reason);
  
  // CRITICAL: Prevent the React error overlay from showing
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  
  // Optional: Show user-friendly notification instead
  // You could dispatch to a toast notification system here
  // showToast('Something went wrong. Please try again.', 'error');
});

// Also catch regular errors
window.addEventListener('error', (event) => {
  console.error('🔥 Global error caught:', event.error);
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
      <App />
  </React.StrictMode>
);

reportWebVitals();
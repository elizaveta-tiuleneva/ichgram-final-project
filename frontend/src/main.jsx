import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import { Provider } from 'react-redux';
import { store } from './store/store.js';
import AuthBootstrap from './store/AuthBootstrap.jsx';

import './index.scss';

import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/600.css';
import '@fontsource/roboto/700.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <AuthBootstrap>
        <App />
      </AuthBootstrap>
      </Provider>
    </BrowserRouter>
  </StrictMode>
);
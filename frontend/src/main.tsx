import '@radix-ui/themes/styles.css';
import './index.css';

import { Theme } from '@radix-ui/themes';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme accentColor="indigo" radius="large" scaling="100%">
      <App />
    </Theme>
  </StrictMode>,
);

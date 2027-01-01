import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './native-barcode-scanner.css';
import '../shortcut-eligibility.js';
import '../shortcut-guide.js';
import '../shortcut-guide.css';
import '../shortcut-host.js';

const root = createRoot(document.getElementById('root'));

root.render(
  <App />,
);

import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../crazygames/tools/cg-bridge.js';
import '../index.css';
import './crazygames.css';
import { setLang } from '../i18n';
import { bridge } from './bridge';
import CrazyApp from './CrazyApp';

const boot = async () => {
  const b = bridge();
  await b.init();
  setLang(b.lang);
  b.loadingStart();
  ReactDOM.createRoot(document.getElementById('root')).render(<CrazyApp />);
  requestAnimationFrame(() => b.loadingStop());
};

boot();

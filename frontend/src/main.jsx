import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { PinyinProvider } from './context/PinyinContext.jsx';
import { TypographyProvider } from './context/TypographyContext.jsx';
// Font tự host (không tải từ Google Fonts → không cần tên miền ngoài, không lo thiếu SRI).
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';
import '@fontsource/be-vietnam-pro/900.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/ma-shan-zheng/400.css';
import './styles/fonts.css';
import './styles/global.css';
import './styles/home.css';
import './styles/home-sales.css';
import './styles/tutoring.css';
import './styles/roadmap.css';
import { startTableLabels } from './utils/tableLabels';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PinyinProvider>
          <TypographyProvider>
            <App />
          </TypographyProvider>
        </PinyinProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

startTableLabels();

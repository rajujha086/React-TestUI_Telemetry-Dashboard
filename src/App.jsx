import React, { useState, useEffect } from 'react';
import { MessageSquare, LayoutDashboard, Mic, Moon, Sun, Globe, Languages } from 'lucide-react';
import blackLogo from './assets/black-logo.png';
import whiteLogo from './assets/white-logo.png';
import Dashboard from './Dashboard';
import TestUI from './TestUI';
import { TRANSLATIONS } from './translations';

function App() {
  const [activePage, setActivePage] = useState('test-ui');
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState('EN');

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  const t = TRANSLATIONS[lang];

  // Standardized height for all nav elements
  const NAV_ELEMENT_HEIGHT = '44px';

  // Colors for theme consistency
  const isDark = theme === 'dark';
  const controlBg = isDark ? 'rgba(255, 255, 255, 0.1)' : '#ffffff';
  const controlBorder = isDark ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid #e2e8f0';
  const textColor = isDark ? '#ffffff' : '#1e293b';
  const mutedTextColor = isDark ? 'rgba(255, 255, 255, 0.7)' : '#64748b';

  return (
    <div className="app-container">
      {/* Top Nav */}
      <nav className="top-nav">
        <div className="top-nav-inner">
          <div className="nav-main-group">
            <div className="nav-logo">
              <img src={isDark ? whiteLogo : blackLogo} alt="Agribot Logo" />
            </div>

            <div className="nav-links-wrapper">
              <a
                className={`nav-link ${activePage === 'test-ui' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setActivePage('test-ui'); }}
              >
                <MessageSquare size={18} strokeWidth={activePage === 'test-ui' ? 2.5 : 2} /> {t.testUi}
              </a>
              <a
                className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setActivePage('dashboard'); }}
              >
                <LayoutDashboard size={18} strokeWidth={activePage === 'dashboard' ? 2.5 : 2} /> {t.dashboard}
              </a>
            </div>
          </div>

          <div className="nav-controls">
            {activePage === 'test-ui' && (
              <button className="dropdown-btn voice-mode-btn">
                <Mic size={18} /> <span>{t.voiceMode}</span>
              </button>
            )}

            <div className="toggle-group">
              <button
                className={`toggle-btn ${lang === 'EN' ? 'active' : ''}`}
                onClick={() => setLang('EN')}
                style={{ gap: '6px' }}
              >
                <Globe size={16} color={lang === 'EN' ? "#1e293b" : "#3b82f6"} strokeWidth={2.5} /> EN
              </button>
              <button
                className={`toggle-btn ${lang === 'AM' ? 'active' : ''}`}
                onClick={() => setLang('AM')}
                style={{ gap: '6px' }}
              >
                <Languages size={16} color={lang === 'AM' ? "#1e293b" : "#10b981"} strokeWidth={2.5} /> አማ
              </button>
            </div>

            <button
              className="btn-icon theme-toggle"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? (
                <Moon size={20} strokeWidth={1.5} />
              ) : (
                <Sun size={20} color="#facc15" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Render Active Page */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {activePage === 'test-ui' && (
          <div className="testui-header-container" style={{ padding: '0 1.5rem 1.5rem 1.5rem', maxWidth: '1440px', margin: '0 0.5 auto', width: '100%' }}>
          </div>
        )}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {activePage === 'dashboard' ? <Dashboard t={t} /> : <TestUI t={t} isDark={isDark} />}
        </div>
      </div>
    </div>
  );
}

export default App;

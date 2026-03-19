import React, { useState, useEffect } from 'react';
import { MessageSquare, LayoutDashboard, Mic, Moon, Sun } from 'lucide-react';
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
  const controlBg = isDark ? '#334155' : '#ffffff';
  const controlBorder = isDark ? '1px solid #475569' : '1px solid #e2e8f0';
  const textColor = isDark ? '#f8fafc' : '#1e293b';
  const mutedTextColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="app-container">
      {/* Top Nav */}
      <nav className="top-nav" style={{ backgroundColor: 'var(--bg-top-nav)', borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, height: '80px' }}>
        <div className="top-nav-inner" style={{ maxWidth: '1440px', margin: '0 auto', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="nav-logo" style={{ display: 'flex', alignItems: 'center' }}>
              <img src={isDark ? whiteLogo : blackLogo} alt="Agribot Logo" style={{ height: '48px', width: 'auto' }} />
            </div>

            <div className="nav-links-wrapper" style={{
              display: 'flex',
              gap: '4px',
              background: isDark ? '#1e293b' : '#f1f5f9',
              padding: '4px',
              borderRadius: '8px',
              border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
              height: NAV_ELEMENT_HEIGHT,
              alignItems: 'center'
            }}>
              <a
                className={`nav-link ${activePage === 'test-ui' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setActivePage('test-ui'); }}
                style={{
                  color: activePage === 'test-ui' ? '#10b981' : mutedTextColor,
                  backgroundColor: activePage === 'test-ui' ? (isDark ? '#334155' : '#ffffff') : 'transparent',
                  height: '100%',
                  padding: '0 1.5rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s ease',
                  boxShadow: activePage === 'test-ui' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                <MessageSquare size={18} strokeWidth={activePage === 'test-ui' ? 2.5 : 2} /> {t.testUi}
              </a>
              <a
                className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setActivePage('dashboard'); }}
                style={{
                  color: activePage === 'dashboard' ? '#10b981' : mutedTextColor,
                  backgroundColor: activePage === 'dashboard' ? (isDark ? '#334155' : '#ffffff') : 'transparent',
                  height: '100%',
                  padding: '0 1.5rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s ease',
                  boxShadow: activePage === 'dashboard' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                <LayoutDashboard size={18} strokeWidth={activePage === 'dashboard' ? 2.5 : 2} /> {t.dashboard}
              </a>
            </div>
          </div>

          <div className="nav-controls" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button className="dropdown-btn" style={{
              background: controlBg,
              border: controlBorder,
              color: textColor,
              height: NAV_ELEMENT_HEIGHT,
              padding: '0 1.5rem',
              borderRadius: '9999px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              fontWeight: '600'
            }}>
              <Mic size={18} color={mutedTextColor} /> {t.voiceMode}
            </button>

            <div className="toggle-group" style={{
              background: controlBg,
              padding: '4px',
              borderRadius: '14px',
              display: 'flex',
              border: controlBorder,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              height: NAV_ELEMENT_HEIGHT,
              alignItems: 'center'
            }}>
              <button
                className={`toggle-btn ${lang === 'EN' ? 'active' : ''}`}
                onClick={() => setLang('EN')}
                style={lang === 'EN' ? { color: '#000', background: '#facc15', height: '100%', padding: '0 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '800' } : { color: mutedTextColor, height: '100%', padding: '0 1rem', fontSize: '0.85rem', fontWeight: '600' }}
              >
                EN
              </button>
              <button
                className={`toggle-btn ${lang === 'AM' ? 'active' : ''}`}
                onClick={() => setLang('AM')}
                style={lang === 'AM' ? { color: '#000', background: '#facc15', height: '100%', padding: '0 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '800' } : { color: mutedTextColor, height: '100%', padding: '0 1rem', fontSize: '0.85rem', fontWeight: '600' }}
              >
                አማ
              </button>
            </div>

            <button
              className="btn-icon"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              style={{
                width: NAV_ELEMENT_HEIGHT,
                height: NAV_ELEMENT_HEIGHT,
                borderRadius: '50%',
                background: controlBg,
                border: controlBorder,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                transition: 'all 0.2s',
                padding: 0
              }}
            >
              {theme === 'light' ? (
                <Moon size={20} color={mutedTextColor} strokeWidth={1.5} />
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
          <div className="testui-header-container" style={{ padding: '1.5rem', maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
            <h1 className="page-title" style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '0.25rem' }}>{t.testUi}</h1>
            <p className="page-subtitle" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>EVALUATE AND TEST BOT RESPONSES</p>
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

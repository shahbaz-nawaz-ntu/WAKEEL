// src/components/layout/Layout.jsx
import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import { useAuthStore } from '../../store/authStore';

const DEFAULT_THEME_SETTINGS = {
  theme: 'light',
  fontSize: 'medium',
  compactMode: false,
};

const Layout = () => {
  const { user } = useAuthStore();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [themeSettings, setThemeSettings] = useState(
    DEFAULT_THEME_SETTINGS
  );

  // Load website appearance settings when layout starts.
  useEffect(() => {
    const loadThemeSettings = () => {
      try {
        const storedTheme = localStorage.getItem('themeSettings');

        if (!storedTheme) {
          setThemeSettings(DEFAULT_THEME_SETTINGS);
          return;
        }

        const parsedTheme = JSON.parse(storedTheme);

        setThemeSettings({
          ...DEFAULT_THEME_SETTINGS,
          ...parsedTheme,
        });
      } catch (error) {
        console.error('Unable to load theme settings:', error);
        setThemeSettings(DEFAULT_THEME_SETTINGS);
      }
    };

    loadThemeSettings();

    // Updates the whole website immediately if Settings is changed
    // in another component or browser tab.
    const handleStorageChange = (event) => {
      if (event.key === 'themeSettings') {
        loadThemeSettings();
      }
    };

    const handleSettingsChanged = () => {
      loadThemeSettings();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('settingsUpdated', handleSettingsChanged);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('settingsUpdated', handleSettingsChanged);
    };
  }, []);

  // Apply theme preference globally to <html>.
  useEffect(() => {
    const root = document.documentElement;

    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };

    root.classList.toggle('dark', themeSettings.theme === 'dark');
    root.classList.toggle('compact-mode', Boolean(themeSettings.compactMode));

    root.dataset.theme = themeSettings.theme;
    root.dataset.fontSize = themeSettings.fontSize;
    root.dataset.compactMode = String(themeSettings.compactMode);

    root.style.fontSize =
      fontSizeMap[themeSettings.fontSize] || fontSizeMap.medium;
  }, [themeSettings]);

  // Close mobile sidebar after resizing to desktop.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleMenuClick = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div
      className={`flex min-h-screen flex-col overflow-x-hidden bg-[#F4F7FA] text-slate-800 transition-colors duration-300 dark:bg-[#071827] dark:text-slate-100 ${
        themeSettings.compactMode ? 'compact-layout' : ''
      }`}
    >
      <Header onMenuClick={handleMenuClick} user={user} />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={handleCloseSidebar}
        />

        <main
          className={`min-w-0 flex-1 transition-all duration-300 ${
            themeSettings.compactMode
              ? 'px-3 py-3 sm:px-4 sm:py-4'
              : 'px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7'
          }`}
        >
          <div className="mx-auto w-full max-w-7xl">
            <Outlet
              context={{
                themeSettings,
                setThemeSettings,
              }}
            />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Layout;
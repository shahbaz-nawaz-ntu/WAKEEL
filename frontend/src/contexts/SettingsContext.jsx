// src/context/SettingsContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('languageSettings');
    return saved ? JSON.parse(saved).language : 'en';
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('themeSettings');
    return saved ? JSON.parse(saved).theme : 'dark';
  });

  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem('themeSettings');
    return saved ? JSON.parse(saved).fontSize : 'medium';
  });

  const [compactMode, setCompactMode] = useState(() => {
    const saved = localStorage.getItem('themeSettings');
    return saved ? JSON.parse(saved).compactMode : false;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notificationSettings');
    return saved ? JSON.parse(saved) : {
      emailNotifications: true,
      pushNotifications: true,
      caseUpdates: true,
      hearingReminders: true,
      weeklyReports: false,
    };
  });

  const getToken = () => localStorage.getItem('auth_token') || localStorage.getItem('token');

  // ============================================
  // APPLY STYLES GLOBALLY TO HTML / BODY
  // ============================================
  useEffect(() => {
    const root = document.documentElement;

    // Apply Dark/Light Class
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Apply Font Size Attribute or Class
    root.setAttribute('data-font-size', fontSize);

    // Apply Compact Mode Class
    if (compactMode) {
      root.classList.add('compact-mode');
    } else {
      root.classList.remove('compact-mode');
    }

    // Set Text Direction for Language (RTL for Urdu)
    root.setAttribute('dir', language === 'ur' ? 'rtl' : 'ltr');
    root.setAttribute('lang', language);

  }, [theme, fontSize, compactMode, language]);

  // ============================================
  // HANDLERS
  // ============================================
  const changeLanguage = async (newLang) => {
    const oldLang = language;
    setLanguage(newLang);
    localStorage.setItem('languageSettings', JSON.stringify({ language: newLang }));

    try {
      const token = getToken();
      if (token) {
        await fetch(`${API_URL}/user/language`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ language: newLang }),
        });
      }
      toast.success(`🌐 Language changed to ${newLang === 'en' ? 'English' : 'Urdu'}`);
    } catch (error) {
      console.error('Failed to update language API:', error);
    }
  };

  const updateThemeSettings = async (updates) => {
    const newTheme = updates.theme ?? theme;
    const newFontSize = updates.fontSize ?? fontSize;
    const newCompact = updates.compactMode ?? compactMode;

    if (updates.theme !== undefined) setTheme(newTheme);
    if (updates.fontSize !== undefined) setFontSize(newFontSize);
    if (updates.compactMode !== undefined) setCompactMode(newCompact);

    const payload = { theme: newTheme, fontSize: newFontSize, compactMode: newCompact };
    localStorage.setItem('themeSettings', JSON.stringify(payload));

    try {
      const token = getToken();
      if (token) {
        await fetch(`${API_URL}/user/theme-settings`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        });
      }
    } catch (error) {
      console.error('Failed to update theme API:', error);
    }
  };

  const toggleNotification = async (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    localStorage.setItem('notificationSettings', JSON.stringify(updated));

    try {
      const token = getToken();
      if (token) {
        await fetch(`${API_URL}/user/notification-settings`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ [key]: updated[key] }),
        });
      }
    } catch (error) {
      console.error('Failed to update notification API:', error);
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        language,
        theme,
        fontSize,
        compactMode,
        notifications,
        changeLanguage,
        updateThemeSettings,
        toggleNotification,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
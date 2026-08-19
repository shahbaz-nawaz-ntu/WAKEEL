// src/pages/Settings.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  FaArrowLeft,
  FaBell,
  FaBriefcase,
  FaCheckCircle,
  FaChevronRight,
  FaClock,
  FaCog,
  FaDatabase,
  FaDesktop,
  FaEnvelope,
  FaExclamationTriangle,
  FaGlobe,
  FaKey,
  FaLanguage,
  FaLock,
  FaMoon,
  FaPalette,
  FaPhone,
  FaSave,
  FaShieldAlt,
  FaSpinner,
  FaSun,
  FaTimes,
  FaUserCog,
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const DEFAULT_NOTIFICATIONS = {
  emailNotifications: true,
  pushNotifications: true,
  caseUpdates: true,
  hearingReminders: true,
  weeklyReports: false,
};

const DEFAULT_THEME = {
  theme: 'dark',
  fontSize: 'medium',
  compactMode: false,
};

const DEFAULT_LANGUAGE = {
  language: 'en',
};

const Settings = ({ onNavigate }) => {
  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isTwoFactorLoading, setIsTwoFactorLoading] = useState(false);
  const [isRevokingSession, setIsRevokingSession] = useState(false);

  const [activeTab, setActiveTab] = useState('profile');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notificationSettings, setNotificationSettings] =
    useState(DEFAULT_NOTIFICATIONS);

  const [themeSettings, setThemeSettings] = useState(DEFAULT_THEME);
  const [languageSettings, setLanguageSettings] =
    useState(DEFAULT_LANGUAGE);

  const tabs = useMemo(
    () => [
      {
        id: 'profile',
        label: 'Profile',
        icon: FaUserCog,
        description: 'Account information',
      },
      {
        id: 'security',
        label: 'Security',
        icon: FaShieldAlt,
        description: 'Password and sessions',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: FaBell,
        description: 'Alerts and reminders',
      },
      {
        id: 'appearance',
        label: 'Appearance',
        icon: FaPalette,
        description: 'Theme and display',
      },
      {
        id: 'language',
        label: 'Language',
        icon: FaGlobe,
        description: 'Preferred language',
      },
    ],
    []
  );

  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  const getToken = () =>
    localStorage.getItem('auth_token') || localStorage.getItem('token');

  const getJson = async (response) => {
    try {
      return await response.json();
    } catch {
      return {};
    }
  };

  const saveLocalSettings = (
    notifications = notificationSettings,
    theme = themeSettings,
    language = languageSettings
  ) => {
    localStorage.setItem(
      'notificationSettings',
      JSON.stringify(notifications)
    );
    localStorage.setItem('themeSettings', JSON.stringify(theme));
    localStorage.setItem('languageSettings', JSON.stringify(language));
  };

  const loadSettingsFromLocalStorage = () => {
    try {
      const savedNotifications = localStorage.getItem(
        'notificationSettings'
      );
      const savedTheme = localStorage.getItem('themeSettings');
      const savedLanguage = localStorage.getItem('languageSettings');

      if (savedNotifications) {
        setNotificationSettings({
          ...DEFAULT_NOTIFICATIONS,
          ...JSON.parse(savedNotifications),
        });
      }

      if (savedTheme) {
        setThemeSettings({
          ...DEFAULT_THEME,
          ...JSON.parse(savedTheme),
        });
      }

      if (savedLanguage) {
        setLanguageSettings({
          ...DEFAULT_LANGUAGE,
          ...JSON.parse(savedLanguage),
        });
      }
    } catch (error) {
      console.error('Error reading saved settings:', error);
    }
  };

  const applyTheme = (settings) => {
    const root = document.documentElement;

    root.dataset.theme = settings.theme;
    root.dataset.fontSize = settings.fontSize;
    root.dataset.compact = String(settings.compactMode);

    root.classList.toggle('dark', settings.theme === 'dark');

    const fontSizes = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };

    root.style.fontSize = fontSizes[settings.fontSize] || '16px';
  };

  useEffect(() => {
    applyTheme(themeSettings);
  }, [themeSettings]);

  useEffect(() => {
    const initializeSettings = async () => {
      setLoading(true);

      await Promise.all([fetchUserData(), fetchSettings()]);

      setLoading(false);
    };

    initializeSettings();
  }, []);

  const fetchUserData = async () => {
    const token = getToken();

    if (!token) {
      const localUser = localStorage.getItem('user');

      if (localUser) {
        try {
          setUser(JSON.parse(localUser));
        } catch {
          setUser(null);
        }
      }

      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await getJson(response);

      if (response.ok && (data.success || data.data)) {
        const userData = data.data || data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        const localUser = localStorage.getItem('user');

        if (localUser) {
          setUser(JSON.parse(localUser));
        }
      }
    } catch (error) {
      console.error('Error fetching user:', error);

      const localUser = localStorage.getItem('user');

      if (localUser) {
        try {
          setUser(JSON.parse(localUser));
        } catch {
          setUser(null);
        }
      }
    }
  };

  const fetchSettings = async () => {
    const token = getToken();

    if (!token) {
      loadSettingsFromLocalStorage();
      return;
    }

    try {
      const response = await fetch(`${API_URL}/user/settings`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await getJson(response);

      if (response.ok && data.success && data.data) {
        const nextNotifications = {
          ...DEFAULT_NOTIFICATIONS,
          ...(data.data.notifications || {}),
        };

        const nextTheme = {
          ...DEFAULT_THEME,
          ...(data.data.theme || {}),
        };

        const nextLanguage = {
          language: data.data.language || 'en',
        };

        setNotificationSettings(nextNotifications);
        setThemeSettings(nextTheme);
        setLanguageSettings(nextLanguage);

        saveLocalSettings(nextNotifications, nextTheme, nextLanguage);
      } else {
        loadSettingsFromLocalStorage();
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      loadSettingsFromLocalStorage();
    }
  };

  const goBack = () => {
    if (onNavigate) {
      onNavigate('dashboard');
      return;
    }

    window.location.href = '/dashboard';
  };

  const handleEditProfile = () => {
    if (onNavigate) {
      onNavigate('profile');
      return;
    }

    window.location.href = '/profile';
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    if (!passwordData.currentPassword) {
      toast.error('Enter your current password.');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setIsPasswordLoading(true);

    try {
      const token = getToken();

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/auth/password`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await getJson(response);

      if (response.ok && data.success) {
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });

        toast.success('Password updated successfully.');
      } else {
        toast.error(data.error || 'Failed to update password.');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Failed to update password.');
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const updateNotificationSetting = async (key) => {
    const previousValue = notificationSettings[key];
    const nextSettings = {
      ...notificationSettings,
      [key]: !previousValue,
    };

    setNotificationSettings(nextSettings);

    try {
      const token = getToken();

      if (!token) {
        setNotificationSettings(notificationSettings);
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(
        `${API_URL}/user/notification-settings`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            [key]: nextSettings[key],
          }),
        }
      );

      const data = await getJson(response);

      if (response.ok && data.success) {
        saveLocalSettings(nextSettings, themeSettings, languageSettings);

        toast.success(
          `${formatSettingLabel(key)} ${
            nextSettings[key] ? 'enabled' : 'disabled'
          }.`
        );
      } else {
        setNotificationSettings(notificationSettings);
        toast.error(data.error || 'Unable to update notification setting.');
      }
    } catch (error) {
      console.error('Error saving notification setting:', error);
      setNotificationSettings(notificationSettings);
      toast.error('Unable to save notification setting.');
    }
  };

  const updateThemeSetting = async (key, value) => {
    const previousTheme = themeSettings;
    const nextTheme = {
      ...themeSettings,
      [key]: value,
    };

    setThemeSettings(nextTheme);

    try {
      const token = getToken();

      if (!token) {
        setThemeSettings(previousTheme);
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/user/theme-settings`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [key]: value,
        }),
      });

      const data = await getJson(response);

      if (response.ok && data.success) {
        saveLocalSettings(
          notificationSettings,
          nextTheme,
          languageSettings
        );

        toast.success('Appearance setting updated.');
      } else {
        setThemeSettings(previousTheme);
        toast.error(data.error || 'Unable to update appearance.');
      }
    } catch (error) {
      console.error('Error saving theme setting:', error);
      setThemeSettings(previousTheme);
      toast.error('Unable to save appearance setting.');
    }
  };

  const updateLanguage = async (language) => {
    const previousLanguage = languageSettings;
    const nextLanguage = { language };

    if (language === languageSettings.language) {
      toast.success(
        `Language is already ${
          language === 'en' ? 'English' : 'Urdu'
        }.`
      );
      return;
    }

    setLanguageSettings(nextLanguage);

    try {
      const token = getToken();

      if (!token) {
        setLanguageSettings(previousLanguage);
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/user/language`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ language }),
      });

      const data = await getJson(response);

      if (response.ok && data.success) {
        saveLocalSettings(
          notificationSettings,
          themeSettings,
          nextLanguage
        );

        toast.success(
          `Language changed to ${
            language === 'en' ? 'English' : 'Urdu'
          }.`
        );
      } else {
        setLanguageSettings(previousLanguage);
        toast.error(data.error || 'Unable to update language.');
      }
    } catch (error) {
      console.error('Error saving language:', error);
      setLanguageSettings(previousLanguage);
      toast.error('Unable to save language.');
    }
  };

  const handleSaveAllSettings = async () => {
    setIsSavingAll(true);

    try {
      const token = getToken();

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/user/settings`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notifications: notificationSettings,
          theme: themeSettings,
          language: languageSettings.language,
        }),
      });

      const data = await getJson(response);

      if (response.ok && data.success) {
        saveLocalSettings();
        toast.success('All settings saved successfully.');
      } else {
        toast.error(data.error || 'Unable to save settings.');
      }
    } catch (error) {
      console.error('Error saving all settings:', error);
      toast.error('Unable to save settings.');
    } finally {
      setIsSavingAll(false);
    }
  };

  const handleEnable2FA = async () => {
    setIsTwoFactorLoading(true);

    try {
      const token = getToken();

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/auth/2fa/setup`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await getJson(response);

      if (response.ok && data.success) {
        toast.success('Two-factor authentication setup started.');
      } else {
        toast.error(data.error || 'Unable to start 2FA setup.');
      }
    } catch (error) {
      console.error('Error enabling 2FA:', error);
      toast.error('Unable to start 2FA setup.');
    } finally {
      setIsTwoFactorLoading(false);
    }
  };

  const handleRevokeSession = async () => {
    setIsRevokingSession(true);

    try {
      const token = getToken();

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(
        `${API_URL}/auth/sessions/revoke`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await getJson(response);

      if (response.ok && data.success) {
        toast.success('Session revoked successfully.');
        setShowRevokeConfirm(false);
      } else {
        toast.error(data.error || 'Unable to revoke session.');
      }
    } catch (error) {
      console.error('Error revoking session:', error);
      toast.error('Unable to revoke session.');
    } finally {
      setIsRevokingSession(false);
    }
  };

  const formatSettingLabel = (key) =>
    key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (letter) => letter.toUpperCase())
      .trim();

  const Toggle = ({ enabled, onChange, label }) => (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-[#3282B8]/15 ${
        enabled ? 'bg-[#0F4C75]' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const SectionTitle = ({ icon: Icon, title, description }) => (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C75]/10 text-[#0F4C75]">
        <Icon className="text-sm" />
      </div>

      <div>
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );

  const SettingRow = ({
    icon: Icon,
    title,
    description,
    children,
    danger = false,
  }) => (
    <div
      className={`flex items-center justify-between gap-4 rounded-xl border p-3.5 ${
        danger
          ? 'border-red-100 bg-red-50/50'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${
            danger
              ? 'bg-red-100 text-red-500'
              : 'bg-[#0F4C75]/10 text-[#0F4C75]'
          }`}
        >
          <Icon className="text-sm" />
        </div>

        <div className="min-w-0">
          <p
            className={`text-sm font-bold ${
              danger ? 'text-red-700' : 'text-slate-700'
            }`}
          >
            {title}
          </p>

          <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="flex-shrink-0">{children}</div>
    </div>
  );

  const renderProfileTab = () => (
    <div>
      <SectionTitle
        icon={FaUserCog}
        title="Profile Settings"
        description="Review your account identity and manage profile information."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Display Name
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-700">
            {user?.name || 'Not provided'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Email Address
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-700">
            {user?.email || 'Not provided'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Role
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-700">
            {user?.role || 'User'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Member Since
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : 'Not available'}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[#BBE1FA] bg-[#F4FAFD] p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[#0F4C75]">
              Need to update your information?
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Open your profile page to edit contact and professional details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleEditProfile}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#0F4C75] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#3282B8]"
          >
            <FaUserCog className="text-[11px]" />
            Edit Profile
            <FaChevronRight className="text-[9px]" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderSecurityTab = () => (
    <div>
      <SectionTitle
        icon={FaShieldAlt}
        title="Security Settings"
        description="Protect your account with password and session controls."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-4 flex items-center gap-2">
            <FaKey className="text-sm text-[#0F4C75]" />
            <h4 className="text-sm font-bold text-slate-700">
              Change Password
            </h4>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label
                htmlFor="currentPassword"
                className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500"
              >
                Current Password
              </label>

              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                value={passwordData.currentPassword}
                onChange={(event) =>
                  setPasswordData((previous) => ({
                    ...previous,
                    currentPassword: event.target.value,
                  }))
                }
                placeholder="Enter current password"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500"
                >
                  New Password
                </label>

                <input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={passwordData.newPassword}
                  onChange={(event) =>
                    setPasswordData((previous) => ({
                      ...previous,
                      newPassword: event.target.value,
                    }))
                  }
                  placeholder="At least 6 characters"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500"
                >
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={passwordData.confirmPassword}
                  onChange={(event) =>
                    setPasswordData((previous) => ({
                      ...previous,
                      confirmPassword: event.target.value,
                    }))
                  }
                  placeholder="Repeat new password"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPasswordLoading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-4 text-xs font-bold text-white shadow-sm shadow-[#0F4C75]/20 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPasswordLoading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <FaSave />
                  Update Password
                </>
              )}
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <SettingRow
            icon={FaShieldAlt}
            title="Two-Factor Authentication"
            description="Add an additional security layer to your account."
          >
            <button
              type="button"
              onClick={handleEnable2FA}
              disabled={isTwoFactorLoading}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isTwoFactorLoading ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaShieldAlt />
              )}
              Enable
            </button>
          </SettingRow>

          <SettingRow
            icon={FaDesktop}
            title="Current Session"
            description="Chrome on Windows · This device"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
              <FaCheckCircle />
              Active
            </span>
          </SettingRow>

          <SettingRow
            icon={FaDatabase}
            title="Other Sessions"
            description="End access on another signed-in device."
            danger
          >
            <button
              type="button"
              onClick={() => setShowRevokeConfirm(true)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-[11px] font-bold text-red-600 transition-colors hover:bg-red-50"
            >
              Revoke
            </button>
          </SettingRow>
        </section>
      </div>
    </div>
  );

  const renderNotificationsTab = () => {
    const notificationItems = [
      {
        key: 'emailNotifications',
        title: 'Email Notifications',
        description: 'Receive important updates through email.',
        icon: FaEnvelope,
      },
      {
        key: 'pushNotifications',
        title: 'Push Notifications',
        description: 'Receive browser and device notifications.',
        icon: FaBell,
      },
      {
        key: 'caseUpdates',
        title: 'Case Updates',
        description: 'Get alerts when a case changes or is updated.',
        icon: FaBriefcase,
      },
      {
        key: 'hearingReminders',
        title: 'Hearing Reminders',
        description: 'Receive reminders for upcoming court hearings.',
        icon: FaClock,
      },
      {
        key: 'weeklyReports',
        title: 'Weekly Reports',
        description: 'Receive a weekly activity and case summary.',
        icon: FaDatabase,
      },
    ];

    return (
      <div>
        <SectionTitle
          icon={FaBell}
          title="Notification Preferences"
          description="Choose the alerts and reminders you want to receive."
        />

        <div className="space-y-2.5">
          {notificationItems.map((item) => (
            <SettingRow
              key={item.key}
              icon={item.icon}
              title={item.title}
              description={item.description}
            >
              <Toggle
                label={item.title}
                enabled={notificationSettings[item.key]}
                onChange={() => updateNotificationSetting(item.key)}
              />
            </SettingRow>
          ))}
        </div>
      </div>
    );
  };

  const renderAppearanceTab = () => (
    <div>
      <SectionTitle
        icon={FaPalette}
        title="Appearance Settings"
        description="Customize the display preferences for your workspace."
      />

      <div className="space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Theme Preference
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateThemeSetting('theme', 'dark')}
              className={`flex h-20 flex-col items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all ${
                themeSettings.theme === 'dark'
                  ? 'border-[#0F4C75] bg-[#0F4C75] text-white shadow-md shadow-[#0F4C75]/20'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#3282B8]/50'
              }`}
            >
              <FaMoon />
              Dark
            </button>

            <button
              type="button"
              onClick={() => updateThemeSetting('theme', 'light')}
              className={`flex h-20 flex-col items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all ${
                themeSettings.theme === 'light'
                  ? 'border-[#F59E0B] bg-amber-50 text-amber-700 shadow-md shadow-amber-100'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300'
              }`}
            >
              <FaSun />
              Light
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Text Size
          </p>

          <div className="grid grid-cols-3 gap-2">
            {['small', 'medium', 'large'].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => updateThemeSetting('fontSize', size)}
                className={`h-10 rounded-lg border text-xs font-bold capitalize transition-all ${
                  themeSettings.fontSize === size
                    ? 'border-[#3282B8] bg-[#EAF6FD] text-[#0F4C75]'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-[#3282B8]/50'
                }`}
              >
                <span
                  className={
                    size === 'small'
                      ? 'text-[10px]'
                      : size === 'large'
                      ? 'text-sm'
                      : 'text-xs'
                  }
                >
                  {size}
                </span>
              </button>
            ))}
          </div>
        </section>

        <SettingRow
          icon={FaDesktop}
          title="Compact Mode"
          description="Reduce spacing to display more information on screen."
        >
          <Toggle
            label="Compact Mode"
            enabled={themeSettings.compactMode}
            onChange={() =>
              updateThemeSetting(
                'compactMode',
                !themeSettings.compactMode
              )
            }
          />
        </SettingRow>
      </div>
    </div>
  );

  const renderLanguageTab = () => {
    const isEnglish = languageSettings.language === 'en';
    const isUrdu = languageSettings.language === 'ur';

    return (
      <div>
        <SectionTitle
          icon={FaLanguage}
          title="Language Settings"
          description="Select your preferred language for the application."
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => updateLanguage('en')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              isEnglish
                ? 'border-[#3282B8] bg-[#EAF6FD] shadow-sm shadow-[#3282B8]/10'
                : 'border-slate-200 bg-white hover:border-[#3282B8]/50 hover:bg-slate-50'
            }`}
          >
            <span className="text-2xl">🇬🇧</span>

            <span className="flex-1">
              <span className="block text-sm font-bold text-slate-700">
                English
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                English interface and system messages
              </span>
            </span>

            {isEnglish && (
              <FaCheckCircle className="text-emerald-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => updateLanguage('ur')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              isUrdu
                ? 'border-[#3282B8] bg-[#EAF6FD] shadow-sm shadow-[#3282B8]/10'
                : 'border-slate-200 bg-white hover:border-[#3282B8]/50 hover:bg-slate-50'
            }`}
          >
            <span className="text-2xl">🇵🇰</span>

            <span className="flex-1">
              <span className="block text-sm font-bold text-slate-700">
                Urdu
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                اردو انٹرفیس اور سسٹم پیغامات
              </span>
            </span>

            {isUrdu && <FaCheckCircle className="text-emerald-500" />}
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#BBE1FA] bg-[#F4FAFD] p-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0F4C75] shadow-sm">
            <FaGlobe className="text-xs" />
          </div>

          <p className="text-xs text-slate-600">
            Current language:{' '}
            <span className="font-bold text-[#0F4C75]">
              {isUrdu ? 'Urdu' : 'English'}
            </span>
          </p>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'security':
        return renderSecurityTab();
      case 'notifications':
        return renderNotificationsTab();
      case 'appearance':
        return renderAppearanceTab();
      case 'language':
        return renderLanguageTab();
      default:
        return renderProfileTab();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FA]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#BBE1FA] bg-white shadow-lg">
            <FaSpinner className="animate-spin text-xl text-[#0F4C75]" />
          </div>

          <p className="text-sm font-semibold text-slate-600">
            Loading settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="h-screen overflow-hidden bg-[#F4F7FA] p-3 sm:p-4">
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col">
        {/* Compact page navigation */}
        <header className="mb-3 flex flex-shrink-0 items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            className="group inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-[#0F4C75]"
          >
            <FaArrowLeft className="transition-transform group-hover:-translate-x-1" />
            Dashboard
          </button>

          <p className="hidden text-xs text-slate-400 sm:block">
            Account Settings
          </p>
        </header>

        {/* Main settings workspace */}
        <section className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,76,117,0.10)]">
          {/* Desktop sidebar */}
          <aside className="hidden w-[230px] flex-shrink-0 border-r border-slate-200 bg-slate-50 p-3 lg:flex lg:flex-col">
            <div className="mb-5 px-2 py-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F4C75] to-[#3282B8] text-white shadow-md shadow-[#0F4C75]/20">
                  <FaCog className="text-sm" />
                </div>

                <div>
                  <h1 className="text-sm font-bold text-slate-800">
                    Settings
                  </h1>
                  <p className="text-[10px] text-slate-400">
                    Account preferences
                  </p>
                </div>
              </div>
            </div>

            <nav className="space-y-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white shadow-md shadow-[#0F4C75]/20'
                        : 'text-slate-600 hover:bg-white hover:text-[#0F4C75]'
                    }`}
                  >
                    <Icon className="text-sm" />

                    <span className="text-xs font-bold">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto rounded-xl border border-[#BBE1FA] bg-[#F4FAFD] p-3">
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-xs text-[#0F4C75]" />

                <p className="text-[10px] font-bold text-[#0F4C75]">
                  Secure Workspace
                </p>
              </div>

              <p className="mt-1 text-[10px] leading-4 text-slate-500">
                Your account settings are protected.
              </p>
            </div>
          </aside>

          {/* Content area */}
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Desktop/mobile content heading */}
            <header className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C75]/10 text-[#0F4C75] lg:hidden">
                  <FaCog className="text-sm" />
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    {currentTab.label}
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {currentTab.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveAllSettings}
                disabled={isSavingAll}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-3 text-xs font-bold text-white shadow-sm shadow-[#0F4C75]/20 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingAll ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    <span className="hidden sm:inline">Saving...</span>
                  </>
                ) : (
                  <>
                    <FaSave />
                    <span className="hidden sm:inline">Save All</span>
                  </>
                )}
              </button>
            </header>

            {/* Mobile tabs */}
            <div className="flex flex-shrink-0 gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50 p-2 lg:hidden">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-bold transition-colors ${
                      isActive
                        ? 'bg-[#0F4C75] text-white'
                        : 'text-slate-500 hover:bg-white'
                    }`}
                  >
                    <Icon className="text-[10px]" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable settings content */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="mx-auto max-w-3xl">{renderContent()}</div>
            </div>

            {/* Fixed footer */}
            <footer className="flex flex-shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2.5 sm:px-6">
              <p className="hidden text-[10px] text-slate-400 sm:block">
                Changes are saved securely to your account.
              </p>

              <div className="ml-auto flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600">
                <FaCheckCircle />
                Settings synced
              </div>
            </footer>
          </div>
        </section>
      </div>

      {/* Revoke session confirmation */}
      {showRevokeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="revoke-session-title"
            className="w-full max-w-sm rounded-2xl border border-white/70 bg-white p-5 shadow-2xl"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <FaExclamationTriangle />
            </div>

            <h3
              id="revoke-session-title"
              className="mt-4 text-base font-bold text-slate-800"
            >
              Revoke other session?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              This will sign out the selected other session. Your current
              session will remain active.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRevokeConfirm(false)}
                disabled={isRevokingSession}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRevokeSession}
                disabled={isRevokingSession}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRevokingSession ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Revoking...
                  </>
                ) : (
                  'Revoke Session'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Settings;
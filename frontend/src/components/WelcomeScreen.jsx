// src/components/WelcomeScreen.jsx - JurisFlow Themed Compact Card
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { FaUserShield, FaUserTie, FaUser, FaArrowRight } from 'react-icons/fa';
import { MdOutlineVerified } from 'react-icons/md';

// ✅ JurisFlow Theme Colors
const THEME = {
  primary: '#0F4C75',
  primaryDark: '#0B3A5C',
  secondary: '#3282B8',
  light: '#BBE1FA',
  accent: '#1B262C',
  white: '#FFFFFF',
  verified: '#22C55E',
};

const ROLE_CONFIG = {
  admin: {
    label: 'Administrator',
    description: 'System oversight and case administration',
    Icon: FaUserShield,
  },
  superadmin: {
    label: 'Administrator',
    description: 'System oversight and case administration',
    Icon: FaUserShield,
  },
  lawyer: {
    label: 'Lawyer',
    description: 'Case management and legal representation',
    Icon: FaUserTie,
  },
  attorney: {
    label: 'Lawyer',
    description: 'Case management and legal representation',
    Icon: FaUserTie,
  },
  default: {
    label: 'User',
    description: 'Access to legal case management',
    Icon: FaUser,
  },
};

function getRoleConfig(role) {
  return ROLE_CONFIG[role?.toLowerCase()] || ROLE_CONFIG.default;
}

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getInitials(name = 'User') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase() || 'U';
}

const WelcomeScreen = ({ 
  user, 
  onComplete, 
  autoAdvanceMs = 5000 // ✅ Default 5 seconds
}) => {
  const [stage, setStage] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  const roleConfig = getRoleConfig(user?.role);
  const greeting = getGreeting();
  const initials = getInitials(user?.name);
  const displayName = user?.name || 'User';

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 200),
      setTimeout(() => setStage(2), 600),
      setTimeout(() => setStage(3), 1000),
      setTimeout(() => setStage(4), 1400),
    ];
    
    const autoComplete = setTimeout(() => {
      handleComplete();
    }, autoAdvanceMs);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(autoComplete);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleComplete = () => {
    if (done) return;
    setDone(true);
    setExiting(true);
    
    sessionStorage.removeItem('justLoggedIn');
    sessionStorage.setItem('welcomeShown', 'true');
    
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 500);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
      style={{
        background: 'rgba(27, 38, 44, 0.7)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Main Card - JurisFlow Themed */}
      <div
        className={`relative w-full max-w-[400px] rounded-2xl p-6 border transition-all duration-700 ease-out ${
          stage >= 1 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
        }`}
        style={{
          background: 'linear-gradient(145deg, #0F4C75, #0B3A5C)',
          borderColor: 'rgba(187, 225, 250, 0.15)',
          boxShadow: '0 25px 60px -15px rgba(15, 76, 117, 0.5)',
        }}
      >
        {/* Top Accent Bar - JurisFlow Blue Gradient */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl overflow-hidden"
          style={{
            background: 'linear-gradient(90deg, #0F4C75, #3282B8, #BBE1FA, #3282B8, #0F4C75)',
          }}
        />

        {/* Content */}
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div
              className="relative w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #0F4C75, #3282B8)',
                borderColor: 'rgba(187, 225, 250, 0.2)',
              }}
            >
              <span
                className="text-lg font-bold tracking-wider"
                style={{ color: '#BBE1FA' }}
                aria-hidden="true"
              >
                {initials}
              </span>
              <div
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shadow-lg"
                style={{ background: '#22C55E', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                <MdOutlineVerified className="text-white text-[10px]" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Text Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-semibold tracking-[0.15em] uppercase" style={{ color: '#BBE1FA' }}>
                {greeting}
              </p>
              <span className="text-xs">👋</span>
            </div>

            <h2
              className="text-lg font-bold mt-0.5 truncate"
              style={{
                color: '#FFFFFF',
                textShadow: '0 2px 4px rgba(0,0,0,0.2)',
              }}
            >
              {displayName}
            </h2>

            <div
              className={`inline-flex items-center gap-2 mt-1.5 px-3 py-1 rounded-full border transition-all duration-700 ease-out ${
                stage >= 2 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                borderColor: 'rgba(187, 225, 250, 0.15)',
                background: 'rgba(187, 225, 250, 0.08)',
              }}
            >
              <span className="text-xs" style={{ color: '#BBE1FA' }} aria-hidden="true">
                <roleConfig.Icon />
              </span>
              <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.8)' }}>
                {roleConfig.label}
              </span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: '#22C55E' }}
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div
          className={`mt-3 text-xs pl-[4.5rem] transition-all duration-700 ease-out delay-200 ${
            stage >= 3 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ color: 'rgba(187, 225, 250, 0.5)' }}
        >
          {roleConfig.description}
        </div>

        {/* Progress Bar - JurisFlow Theme */}
        <div
          className={`mt-4 h-1 rounded-full overflow-hidden transition-opacity duration-700 ${
            stage >= 4 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: 'rgba(187, 225, 250, 0.1)' }}
        >
          <div
            className="h-full rounded-full animate-progress-fill"
            style={{
              background: 'linear-gradient(90deg, #0F4C75, #3282B8, #BBE1FA)',
              animationDuration: `${autoAdvanceMs - 1400}ms`,
            }}
          />
        </div>

        {/* Continue Button - JurisFlow Themed */}
        <button
          type="button"
          onClick={handleComplete}
          className={`group mt-4 w-full py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ease-out flex items-center justify-center gap-2 ${
            stage >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
          style={{
            background: 'linear-gradient(135deg, #3282B8, #0F4C75)',
            color: '#FFFFFF',
            boxShadow: '0 8px 25px -8px rgba(50, 130, 184, 0.4)',
          }}
        >
          <span>Continue to Dashboard</span>
          <FaArrowRight
            className="text-xs transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>

        {/* Footer */}
        <div
          className={`mt-3 text-[9px] text-center tracking-[0.1em] uppercase transition-all duration-700 delay-300 ${
            stage >= 4 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ color: 'rgba(187, 225, 250, 0.2)' }}
        >
          JurisFlow · Secure Legal Management
        </div>
      </div>

      <style>{`
        @keyframes progress-fill {
          from { width: 0%; }
          to { width: 100%; }
        }
        .animate-progress-fill {
          animation: progress-fill linear forwards;
        }
      `}</style>
    </div>
  );
};

WelcomeScreen.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string,
    role: PropTypes.string,
  }),
  onComplete: PropTypes.func,
  autoAdvanceMs: PropTypes.number,
};

WelcomeScreen.defaultProps = {
  user: null,
  onComplete: undefined,
  autoAdvanceMs: 5000, // ✅ 5 seconds default
};

export default React.memo(WelcomeScreen);
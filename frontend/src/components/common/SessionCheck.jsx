import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

// ============================================
// CONSTANTS
// ============================================
const SESSION_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
const EXPIRY_CHECK_INTERVAL = 30 * 1000; // 30 seconds (more frequent for accuracy)
const WARNING_THRESHOLD = 5 * 60 * 1000; // 5 minutes before expiry
const CRITICAL_WARNING_THRESHOLD = 60 * 1000; // 1 minute before expiry
const TOAST_DURATION = 15000; // 15 seconds for warnings
const CRITICAL_TOAST_DURATION = 30000; // 30 seconds for critical warnings

// ============================================
// SUB-COMPONENT: Session Expiry Countdown
// ============================================
const SessionCountdown = ({ timeRemaining, onExtendSession }) => {
  if (!timeRemaining) return null;

  const { hours, minutes, seconds } = timeRemaining;
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  const isCritical = totalSeconds < 60;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white rounded-xl shadow-2xl border border-[#BBE1FA] p-4 max-w-sm animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 ${isCritical ? 'animate-pulse' : ''}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isCritical 
              ? 'bg-red-100 text-red-600' 
              : totalSeconds < 300 
                ? 'bg-amber-100 text-amber-600'
                : 'bg-blue-100 text-blue-600'
          }`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${
            isCritical ? 'text-red-600' : totalSeconds < 300 ? 'text-amber-600' : 'text-[#1B262C]'
          }`}>
            Session Expiring Soon
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {hours > 0 && `${hours}h `}
            {minutes > 0 && `${minutes}m `}
            {seconds}s remaining
          </p>
          <button
            onClick={onExtendSession}
            className="mt-2 text-xs font-medium text-white bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-3 py-1.5 rounded-lg hover:shadow-md transition-all duration-200"
          >
            Extend Session
          </button>
        </div>
        <button
          onClick={() => {/* Close countdown - handled by parent */}}
          className="flex-shrink-0 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const SessionCheck = ({ children, onSessionExpired, autoExtend = false }) => {
  const { 
    checkSession, 
    isSessionExpiringSoon, 
    getSessionTimeRemaining, 
    logout,
    extendSession,
    user,
    sessionExpiry 
  } = useAuthStore();

  // ============================================
  // STATE
  // ============================================
  const [showCountdown, setShowCountdown] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [warningsShown, setWarningsShown] = useState({
    warning: false,
    critical: false,
  });
  const [isExtending, setIsExtending] = useState(false);
  
  // Refs for tracking
  const warningToastId = useRef(null);
  const criticalToastId = useRef(null);
  const lastCheckRef = useRef(Date.now());

  // ============================================
  // HELPERS
  // ============================================
  const getTimeRemaining = useCallback(() => {
    const time = getSessionTimeRemaining();
    if (time) {
      setTimeRemaining(time);
      return time;
    }
    return null;
  }, [getSessionTimeRemaining]);

  const getTotalSeconds = useCallback(() => {
    const time = getTimeRemaining();
    if (!time) return 0;
    return time.hours * 3600 + time.minutes * 60 + time.seconds;
  }, [getTimeRemaining]);

  const clearToasts = useCallback(() => {
    if (warningToastId.current) {
      toast.dismiss(warningToastId.current);
      warningToastId.current = null;
    }
    if (criticalToastId.current) {
      toast.dismiss(criticalToastId.current);
      criticalToastId.current = null;
    }
  }, []);

  // ============================================
  // HANDLERS
  // ============================================
  const handleExtendSession = useCallback(async () => {
    if (isExtending) return;
    
    setIsExtending(true);
    try {
      await extendSession();
      toast.success('✅ Session extended successfully!');
      setWarningsShown({ warning: false, critical: false });
      setShowCountdown(false);
      clearToasts();
      
      // Refresh time remaining
      getTimeRemaining();
      
      // Reset last check to avoid immediate re-triggering
      lastCheckRef.current = Date.now();
    } catch (error) {
      console.error('Failed to extend session:', error);
      toast.error('Failed to extend session. Please save your work.');
    } finally {
      setIsExtending(false);
    }
  }, [extendSession, getTimeRemaining, clearToasts, isExtending]);

  const handleSessionExpired = useCallback(() => {
    clearToasts();
    setShowCountdown(false);
    toast.error('⏰ Session expired. Please log in again.', {
      duration: 5000,
      icon: '🔒',
    });
    
    if (onSessionExpired) {
      onSessionExpired();
    } else {
      // Default behavior: logout and redirect
      logout();
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    }
  }, [logout, onSessionExpired, clearToasts]);

  // ============================================
  // SESSION CHECK LOGIC
  // ============================================
  const performSessionCheck = useCallback(async () => {
    try {
      const isValid = await checkSession();
      
      if (!isValid) {
        handleSessionExpired();
        return;
      }

      // Get time remaining
      const time = getTimeRemaining();
      if (!time) {
        // If no time remaining but session is valid, something is wrong
        handleSessionExpired();
        return;
      }

      const totalSeconds = time.hours * 3600 + time.minutes * 60 + time.seconds;
      
      // Critical warning (1 minute or less)
      if (totalSeconds <= CRITICAL_WARNING_THRESHOLD / 1000) {
        if (!warningsShown.critical) {
          clearToasts();
          criticalToastId.current = toast.error(
            `⚠️ CRITICAL: Session expiring in ${time.minutes}m ${time.seconds}s! Please save your work immediately.`,
            {
              duration: CRITICAL_TOAST_DURATION,
              icon: '🚨',
              position: 'top-center',
            }
          );
          setWarningsShown(prev => ({ ...prev, critical: true }));
          setShowCountdown(true);
        }
        return;
      }

      // Warning (5 minutes or less)
      if (totalSeconds <= WARNING_THRESHOLD / 1000) {
        if (!warningsShown.warning) {
          clearToasts();
          warningToastId.current = toast.warning(
            `⏰ Session will expire in ${time.minutes}m ${time.seconds}s. Please save your work.`,
            {
              duration: TOAST_DURATION,
              icon: '⏰',
              position: 'top-right',
            }
          );
          setWarningsShown(prev => ({ ...prev, warning: true }));
          setShowCountdown(true);
        }
        
        // Auto-extend if enabled
        if (autoExtend && !warningsShown.critical) {
          console.log('🔄 Auto-extending session...');
          await handleExtendSession();
        }
        return;
      }

      // Reset warnings if session is healthy
      if (warningsShown.warning || warningsShown.critical) {
        setWarningsShown({ warning: false, critical: false });
        setShowCountdown(false);
        clearToasts();
      }

      // Update last check time
      lastCheckRef.current = Date.now();

    } catch (error) {
      console.error('Session check error:', error);
      // Don't automatically logout on network errors
      if (error.message?.includes('Network')) {
        toast.error('Network error checking session. Please check your connection.');
      }
    }
  }, [
    checkSession, 
    getTimeRemaining, 
    handleSessionExpired, 
    warningsShown, 
    clearToasts, 
    autoExtend, 
    handleExtendSession
  ]);

  // ============================================
  // EFFECTS
  // ============================================
  
  // Initial session check
  useEffect(() => {
    performSessionCheck();
  }, [performSessionCheck]);

  // Set up periodic checks
  useEffect(() => {
    // Main session check interval
    const sessionInterval = setInterval(() => {
      performSessionCheck();
    }, SESSION_CHECK_INTERVAL);

    // More frequent expiry checks
    const expiryInterval = setInterval(() => {
      // Only check if session is already in warning state
      if (warningsShown.warning || warningsShown.critical) {
        const totalSeconds = getTotalSeconds();
        
        // Update countdown timer
        const time = getTimeRemaining();
        if (time) {
          setTimeRemaining(time);
        }

        // Check if session has expired
        if (totalSeconds <= 0) {
          handleSessionExpired();
        }
      }
    }, EXPIRY_CHECK_INTERVAL);

    // Visibility change handler - check session when user returns to tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const timeSinceLastCheck = Date.now() - lastCheckRef.current;
        if (timeSinceLastCheck > SESSION_CHECK_INTERVAL) {
          performSessionCheck();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Handle beforeunload - warn user if session is expiring
    const handleBeforeUnload = (e) => {
      const totalSeconds = getTotalSeconds();
      if (totalSeconds > 0 && totalSeconds < 300) {
        e.preventDefault();
        e.returnValue = 'Your session is about to expire. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Handle online/offline events
    const handleOnline = () => {
      toast.success('🔄 Connection restored. Checking session...');
      performSessionCheck();
    };

    const handleOffline = () => {
      toast.error('📡 Connection lost. Some features may be unavailable.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(sessionInterval);
      clearInterval(expiryInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearToasts();
    };
  }, [
    performSessionCheck, 
    warningsShown, 
    getTotalSeconds, 
    getTimeRemaining, 
    handleSessionExpired, 
    clearToasts
  ]);

  // ============================================
  // RENDER
  // ============================================
  return (
    <>
      {children}
      
      {/* Session Countdown Widget */}
      {showCountdown && timeRemaining && (
        <SessionCountdown 
          timeRemaining={timeRemaining}
          onExtendSession={handleExtendSession}
        />
      )}

      {/* Session Status Indicator (optional) */}
      {warningsShown.warning && !warningsShown.critical && (
        <div className="fixed top-16 right-4 z-40 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 animate-pulse">
          <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
          Session expiring soon
        </div>
      )}
      
      {warningsShown.critical && (
        <div className="fixed top-16 right-4 z-40 flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-full border border-red-200 animate-pulse">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
          Critical: Session expiring!
        </div>
      )}
    </>
  );
};

export default SessionCheck;
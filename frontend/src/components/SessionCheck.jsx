// src/components/SessionCheck.jsx
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const SessionCheck = ({ 
  children, 
  onSessionExpired, 
  autoExtend = false, 
  debug = false 
}) => {
  const navigate = useNavigate();
  const { 
    checkSession, 
    getSessionTimeRemaining, 
    logout,
    extendSession,
    isAuthenticated,
  } = useAuthStore();

  const [showCountdown, setShowCountdown] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [warningsShown, setWarningsShown] = useState(false);

  const logDebug = useCallback((message, data = null) => {
    if (debug) {
      console.log(`[SessionCheck] ${message}`, data || '');
    }
  }, [debug]);

  const handleSessionExpired = useCallback(() => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    
    logDebug('Session expired - redirecting to login');
    
    toast.error('⏰ Session expired. Please log in again.', {
      duration: 3000,
      icon: '🔒',
    });
    
    if (onSessionExpired) {
      onSessionExpired();
    }
    
    logout();
    
    setTimeout(() => {
      navigate('/login', { replace: true });
      setTimeout(() => {
        setIsRedirecting(false);
      }, 1000);
    }, 1500);
  }, [logout, navigate, onSessionExpired, isRedirecting, logDebug]);

  const performSessionCheck = useCallback(async () => {
    if (isRedirecting) return;
    
    try {
      // Check if user is authenticated
      if (!isAuthenticated) {
        logDebug('User not authenticated');
        return;
      }

      const isValid = await checkSession();
      logDebug('Session valid:', isValid);
      
      if (!isValid) {
        handleSessionExpired();
        return;
      }

      const time = getSessionTimeRemaining();
      logDebug('Time remaining:', time);
      
      if (!time) {
        handleSessionExpired();
        return;
      }

      const totalSeconds = time.hours * 3600 + time.minutes * 60 + time.seconds;
      logDebug('Total seconds:', totalSeconds);
      
      // Show warning if less than 5 minutes
      if (totalSeconds < 300 && totalSeconds > 0) {
        setTimeRemaining(time);
        setShowCountdown(true);
        
        if (!warningsShown) {
          setWarningsShown(true);
          toast.warning(
            `⏰ Session will expire in ${time.minutes}m ${time.seconds}s. Please save your work.`,
            {
              duration: 15000,
              icon: '⏰',
            }
          );
        }
        
        // Auto-extend if enabled
        if (autoExtend) {
          logDebug('Auto-extending session...');
          try {
            await extendSession();
            toast.success('🔄 Session automatically extended');
            setShowCountdown(false);
            setWarningsShown(false);
            setTimeRemaining(null);
          } catch (error) {
            logDebug('Auto-extend failed:', error);
          }
        }
      } else {
        // Reset warnings if session is healthy
        if (warningsShown) {
          setWarningsShown(false);
          setShowCountdown(false);
          setTimeRemaining(null);
        }
      }
    } catch (error) {
      console.error('Session check error:', error);
      if (error.message?.includes('Network')) {
        toast.error('Network error checking session. Please check your connection.');
      }
    }
  }, [
    checkSession, 
    getSessionTimeRemaining, 
    handleSessionExpired, 
    autoExtend, 
    extendSession,
    isAuthenticated,
    isRedirecting,
    warningsShown,
    logDebug
  ]);

  // Check session on mount
  useEffect(() => {
    performSessionCheck();
  }, [performSessionCheck]);

  // Set up periodic checks
  useEffect(() => {
    if (!isAuthenticated || isRedirecting) {
      return () => {};
    }

    // Check every 5 minutes
    const sessionInterval = setInterval(() => {
      performSessionCheck();
    }, 5 * 60 * 1000);

    // Check every 30 seconds when in warning state
    const expiryInterval = setInterval(() => {
      if (showCountdown && !isRedirecting) {
        const time = getSessionTimeRemaining();
        if (time) {
          setTimeRemaining(time);
          const totalSeconds = time.hours * 3600 + time.minutes * 60 + time.seconds;
          if (totalSeconds <= 0) {
            handleSessionExpired();
          }
        }
      }
    }, 30 * 1000);

    // Check when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !isRedirecting) {
        performSessionCheck();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Warn before unload if session is expiring
    const handleBeforeUnload = (e) => {
      if (showCountdown) {
        e.preventDefault();
        e.returnValue = 'Your session is about to expire. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(sessionInterval);
      clearInterval(expiryInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [
    performSessionCheck, 
    showCountdown, 
    getSessionTimeRemaining, 
    handleSessionExpired,
    isAuthenticated,
    isRedirecting
  ]);

  // Extend session handler
  const handleExtendSession = useCallback(async () => {
    try {
      await extendSession();
      toast.success('✅ Session extended successfully!');
      setShowCountdown(false);
      setWarningsShown(false);
      setTimeRemaining(null);
    } catch (error) {
      toast.error('❌ Failed to extend session');
      console.error('Extend session error:', error);
    }
  }, [extendSession]);

  // Render countdown widget
  if (showCountdown && timeRemaining && !isRedirecting) {
    const { minutes, seconds } = timeRemaining;
    const isCritical = minutes < 1;

    return (
      <>
        {children}
        <div className="fixed bottom-4 right-4 z-50 bg-white rounded-xl shadow-2xl border border-[#BBE1FA] p-4 max-w-sm animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-start gap-3">
            <div className={`flex-shrink-0 ${isCritical ? 'animate-pulse' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isCritical ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
              }`}>
                <span className="text-xl">⏰</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${
                isCritical ? 'text-red-600' : 'text-[#1B262C]'
              }`}>
                {isCritical ? '🚨 CRITICAL: Session Expiring!' : 'Session Expiring Soon'}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {minutes > 0 && `${minutes}m `}
                {seconds}s remaining
              </p>
              <button
                onClick={handleExtendSession}
                className="mt-2 text-xs font-medium text-white bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-3 py-1.5 rounded-lg hover:shadow-md transition-all duration-200"
              >
                Extend Session
              </button>
            </div>
            <button
              onClick={() => {
                setShowCountdown(false);
                setWarningsShown(false);
              }}
              className="flex-shrink-0 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Status badge */}
        <div className={`fixed top-16 right-4 z-40 flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border animate-pulse ${
          isCritical 
            ? 'text-red-600 bg-red-50 border-red-200' 
            : 'text-yellow-600 bg-yellow-50 border-yellow-200'
        }`}>
          <span className={`w-2 h-2 rounded-full ${
            isCritical ? 'bg-red-500 animate-ping' : 'bg-yellow-500'
          }`}></span>
          {isCritical ? 'CRITICAL: Expiring!' : 'Expiring soon'}
        </div>
      </>
    );
  }

  return <>{children}</>;
};

export default SessionCheck;
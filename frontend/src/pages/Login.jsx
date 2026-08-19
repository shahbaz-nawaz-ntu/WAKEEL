import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaShieldAlt,
  FaSpinner,
  FaTimesCircle,
} from 'react-icons/fa';
import { GiScales } from 'react-icons/gi';

const LAWYER_IMAGE =
  'https://images.unsplash.com/photo-1607778102165-6a418ee9adf2?q=80&w=1600&auto=format&fit=crop';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);

  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  useEffect(() => {
    const token =
      localStorage.getItem('auth_token') || localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
      navigate('/dashboard', { replace: true });
      return;
    }

    const rememberedEmail = localStorage.getItem('remembered_email');

    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, [navigate]);

  const clearMessages = () => {
    setError('');
    setResetMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email address and password.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await login(email.trim(), password);

      if (result?.success) {
        const userData = result.user || result.data || {};

        localStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('user', JSON.stringify(userData));

        if (result.token) {
          localStorage.setItem('auth_token', result.token);
          localStorage.setItem('token', result.token);
          sessionStorage.setItem('auth_token', result.token);
        }

        if (rememberMe) {
          localStorage.setItem('remembered_email', email.trim());
        } else {
          localStorage.removeItem('remembered_email');
        }

        const role = (
          userData?.role ||
          userData?.userType ||
          userData?.type ||
          ''
        ).toLowerCase();

        const redirectPath =
          role === 'admin' || role === 'administrator'
            ? '/dashboard'
            : '/associate-dashboard';

        sessionStorage.setItem('justLoggedIn', 'true');
        sessionStorage.removeItem('welcomeShown');
        sessionStorage.setItem('redirectPath', redirectPath);

        navigate(redirectPath, { replace: true });
      } else {
        setError(result?.error || 'Invalid email address or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!resetEmail.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setIsResetLoading(true);

    try {
      const response = await fetch(
        'https://2a95-2400-adc7-2918-d000-8cfe-551d-492d-ed50.ngrok-free.app/api/auth/forgot-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: resetEmail.trim() }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setResetMessage(
          'If an account exists for this email, a reset link has been sent.'
        );

        setTimeout(() => {
          setShowForgotPassword(false);
          setResetMessage('');
          setResetEmail('');
        }, 3000);
      } else {
        setError(data.error || 'Unable to send the password reset link.');
      }
    } catch (err) {
      console.error('Password reset error:', err);
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const openForgotPassword = () => {
    clearMessages();
    setResetEmail(email);
    setShowForgotPassword(true);
  };

  const backToLogin = () => {
    clearMessages();
    setShowForgotPassword(false);
  };

  return (
    <main className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-[#06111d] p-3 sm:p-5">
      {/* Full-screen background */}
      <img
        src={LAWYER_IMAGE}
        alt="Courtroom interior"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Darken background for readable content */}
      <div className="absolute inset-0 bg-[#06111d]/75" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#06111d]/90 via-[#103c5d]/55 to-[#06111d]/90" />

      {/* Minimal decorative light effects */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#3282b8]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#bbe1fa]/10 blur-3xl" />

      <section className="relative z-10 w-full max-w-[405px] rounded-[26px] border border-white/15 bg-[#0a1a2b]/75 px-6 py-6 shadow-[0_24px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:px-8 sm:py-7">
        {/* Logo */}
        <header className="mb-5 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#bbe1fa]/25 bg-[#3282b8]/20 shadow-lg shadow-[#071827]/30">
            <GiScales className="text-lg text-[#bbe1fa]" />
          </div>

          <div>
            <h1 className="text-xl font-bold leading-none tracking-tight text-white">
              Juris<span className="text-[#bbe1fa]">Flow</span>
            </h1>

            <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.19em] text-white/45">
              Legal Case Management
            </p>
          </div>
        </header>

        {/* Page heading */}
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
            {showForgotPassword ? (
              <FaLock className="text-xs text-[#bbe1fa]" />
            ) : (
              <FaShieldAlt className="text-xs text-[#bbe1fa]" />
            )}
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-white">
            {showForgotPassword ? 'Reset password' : 'Welcome back'}
          </h2>

          <p className="mt-1 text-xs leading-5 text-white/50">
            {showForgotPassword
              ? 'Enter your email to receive a secure reset link.'
              : 'Sign in to access your legal workspace.'}
          </p>
        </div>

        {/* Feedback messages */}
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-xl border border-red-300/20 bg-red-400/10 px-3 py-2 text-[11px] leading-4 text-red-100"
          >
            <FaTimesCircle className="mt-0.5 flex-shrink-0 text-red-300" />
            <span>{error}</span>
          </div>
        )}

        {resetMessage && (
          <div
            role="status"
            className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-3 py-2 text-[11px] leading-4 text-emerald-100"
          >
            <FaCheckCircle className="mt-0.5 flex-shrink-0 text-emerald-300" />
            <span>{resetMessage}</span>
          </div>
        )}

        {!showForgotPassword ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[11px] font-medium text-white/70"
              >
                Email address
              </label>

              <div className="group relative">
                <FaEnvelope className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-white/35 transition-colors group-focus-within:text-[#bbe1fa]" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError('');
                  }}
                  placeholder="you@company.com"
                  required
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.07] pl-9 pr-3 text-xs text-white outline-none transition-all placeholder:text-white/25 hover:border-white/25 focus:border-[#bbe1fa]/70 focus:bg-white/[0.11] focus:ring-4 focus:ring-[#bbe1fa]/10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-[11px] font-medium text-white/70"
                >
                  Password
                </label>

                <button
                  type="button"
                  onClick={openForgotPassword}
                  className="text-[10px] font-medium text-[#bbe1fa] transition-colors hover:text-white"
                >
                  Forgot password?
                </button>
              </div>

              <div className="group relative">
                <FaLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-white/35 transition-colors group-focus-within:text-[#bbe1fa]" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError('');
                  }}
                  placeholder="Enter your password"
                  required
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.07] pl-9 pr-10 text-xs text-white outline-none transition-all placeholder:text-white/25 hover:border-white/25 focus:border-[#bbe1fa]/70 focus:bg-white/[0.11] focus:ring-4 focus:ring-[#bbe1fa]/10"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/35 transition-colors hover:text-white"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-3.5 w-3.5 rounded border-white/25 bg-white/10 accent-[#3282b8] focus:ring-[#bbe1fa]/30"
              />

              <span className="text-[11px] text-white/55">
                Remember me on this device
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f4c75] to-[#3282b8] text-xs font-semibold text-white shadow-lg shadow-[#0f4c75]/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#3282b8]/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in securely
                  <FaArrowRight className="text-[10px] transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="space-y-3.5">
            <div>
              <label
                htmlFor="resetEmail"
                className="mb-1.5 block text-[11px] font-medium text-white/70"
              >
                Email address
              </label>

              <div className="group relative">
                <FaEnvelope className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-white/35 transition-colors group-focus-within:text-[#bbe1fa]" />

                <input
                  id="resetEmail"
                  name="resetEmail"
                  type="email"
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(event) => {
                    setResetEmail(event.target.value);
                    setError('');
                  }}
                  placeholder="you@company.com"
                  required
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.07] pl-9 pr-3 text-xs text-white outline-none transition-all placeholder:text-white/25 hover:border-white/25 focus:border-[#bbe1fa]/70 focus:bg-white/[0.11] focus:ring-4 focus:ring-[#bbe1fa]/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isResetLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f4c75] to-[#3282b8] text-xs font-semibold text-white shadow-lg shadow-[#0f4c75]/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#3282b8]/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResetLoading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Sending...
                </>
              ) : (
                'Send reset link'
              )}
            </button>

            <button
              type="button"
              onClick={backToLogin}
              className="flex w-full items-center justify-center gap-2 text-[11px] text-white/50 transition-colors hover:text-white"
            >
              <FaArrowLeft className="text-[9px]" />
              Back to sign in
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-center gap-1.5 text-center text-[9px] text-white/35">
          <FaShieldAlt className="text-[#bbe1fa]/70" />
          Authorized access only · Secure legal workspace
        </div>

        <p className="mt-3 text-center text-[8px] text-white/20">
          © {new Date().getFullYear()} JurisFlow. All rights reserved.
        </p>
      </section>
    </main>
  );
};

export default Login;
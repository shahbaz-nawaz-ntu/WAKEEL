// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/index.css';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Spinner from './components/common/Spinner';

// ✅ Single gatekeeper component — this is the ONLY place that decides
// whether to show a spinner or the app. No second timer, no second
// spinner racing against it.
const AppWithLoader = () => {
  const { loading } = useAuth();

  // ✅ Logging out: render nothing until redirect/cleanup finishes
  const isLoggingOut = sessionStorage.getItem('isLoggingOut') === 'true';
  if (isLoggingOut) {
    return null;
  }

  // ✅ Just logged in: skip the auth spinner and let the welcome screen
  // (rendered inside App/Login) take over immediately
  const justLoggedIn = sessionStorage.getItem('justLoggedIn') === 'true';
  if (justLoggedIn) {
    return <App />;
  }

  // ✅ Still resolving auth (checking token/session) -> show ONE spinner
  if (loading) {
    return <Spinner type="fullpage" message="Authenticating..." />;
  }

  // ✅ Auth resolved -> render the app
  return <App />;
};

// ✅ Root no longer has its own artificial 1.5s timer.
// AuthProvider's `loading` state is the single source of truth for
// whether we're still initializing, so there's nothing left to race.
const Root = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppWithLoader />
      </AuthProvider>
    </BrowserRouter>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
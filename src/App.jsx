import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import Workspace from './pages/Workspace';
import Pr from './pages/Pr';
import Auth from './pages/Auth';
import Account from './pages/Account';
import ServerError from './Components/ServerError';
import ErrorPage from './pages/Errorpage';
import ErrorBoundary from './Components/ErrorBoundary';
import NotFound from './Components/NotFound';

function App() {
  const [serverError, setServerError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    setServerError(null);
  }, [location.key]);

  useEffect(() => {
    const handleServerError = (event) => {
      const status = event.detail?.status;
      if (typeof status !== 'number' || status < 500) return;

      const detail = event.detail?.detail;
      setServerError(
        (typeof detail === 'string' && detail) ||
          event.detail?.message ||
          'The server could not complete your request.'
      );
    };

    window.addEventListener('codesphere:server-error', handleServerError);
    return () =>
      window.removeEventListener('codesphere:server-error', handleServerError);
  }, []);

  if (serverError) {
    return <ServerError msg={serverError} />;
  }

  return (
    <ErrorBoundary key={location.pathname}>
      <Routes>
        <Route path="/server-error" element={<ServerError />} />
        <Route path="/" element={<Home />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/pr" element={<Pr />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/auth/:pathname" element={<Auth />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/:pathname" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
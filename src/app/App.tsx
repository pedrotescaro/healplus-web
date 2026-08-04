import { Outlet, useLocation } from 'react-router-dom';

import { AuthConfigError } from '../components/layout/AuthConfigError';
import { isSupabaseConfigured } from '../lib/supabase';

export function App() {
  const location = useLocation();
  const publicRoute = ['/', '/referencias', '/login', '/register', '/forgot-password'].includes(location.pathname);

  if (!isSupabaseConfigured && !publicRoute) return <AuthConfigError />;
  return <Outlet />;
}

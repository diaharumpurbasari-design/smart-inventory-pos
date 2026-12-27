import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMeAPI, getSettingsAPI, loginAPI, logoutAPI } from '../services/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [storeSettings, setStoreSettings] = useState({
    app_name: 'SMART INVENTORY',
    address: '',
    phone: '',
    operating_hours: '',
    tax_percentage: 0,
    receipt_footer: 'Terima kasih telah berbelanja.',
    currency: 'Rp',
  });
  const [loading, setLoading] = useState(true);

  const loadStoreSettings = useCallback(async () => {
    try {
      const res = await getSettingsAPI();
      if (res.data?.data) {
        setStoreSettings(res.data.data);
      }
    } catch {
      // Gunakan nilai default jika gagal memuat pengaturan
    }
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    if (!token) {
      setLoading(false);
      return;
    }

    getMeAPI()
      .then((res) => {
        setUser(res.data.user);
        return loadStoreSettings();
      })
      .catch(() => {
        sessionStorage.removeItem('access_token');
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [loadStoreSettings]);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      sessionStorage.setItem('session_expired', '1');
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const login = async (credentials) => {
    const res = await loginAPI(credentials);
    sessionStorage.setItem('access_token', res.data.access_token);
    setUser(res.data.user);
    await loadStoreSettings();
    return res.data;
  };

  const logout = async () => {
    try {
      await logoutAPI();
    } finally {
      sessionStorage.removeItem('access_token');
      setUser(null);
    }
  };

  const role = user?.role || '';
  const isSuperAdmin = role === 'Super Admin';
  const isAdmin = role === 'Admin';
  const canManageInventory = isSuperAdmin || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        storeSettings,
        setStoreSettings,
        loadStoreSettings,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user),
        role,
        isSuperAdmin,
        isAdmin,
        canManageInventory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

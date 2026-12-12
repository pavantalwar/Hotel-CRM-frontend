import React, { useState, useEffect } from 'react';
import { api } from './api/client';
import LoginModal from './components/LoginModal';
import SuperAdminLayout from './components/superadmin/SuperAdminLayout';
import HotelAdminLayout from './components/HotelAdminLayout';
import GuestPortalLayout from './components/guest/GuestPortalLayout';

export default function App() {
  const [user, setUser] = useState(null);
  const [planInfo, setPlanInfo] = useState(null);
  const [guestPortalMode, setGuestPortalMode] = useState('guest'); // 'guest' | 'admin_login'

  useEffect(() => {
    const storedUser = api.getUser();
    const token = api.getToken();
    if (token && storedUser) {
      setUser(storedUser);
      if (storedUser.role === 'hotel_admin') {
        loadPlanInfo();
      }
    }
  }, []);

  const loadPlanInfo = async () => {
    try {
      const res = await api.hotels.list();
      if (res.success && res.data && res.data.plan) {
        setPlanInfo(res.data.plan);
      }
    } catch {
      // If no active plan, planInfo remains null
    }
  };

  const handleLoginSuccess = () => {
    const storedUser = api.getUser();
    setUser(storedUser);
    if (storedUser?.role === 'hotel_admin') {
      loadPlanInfo();
    }
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setPlanInfo(null);
    setGuestPortalMode('guest');
  };

  // If no user is logged in
  if (!user) {
    if (guestPortalMode === 'admin_login') {
      return (
        <LoginModal
          onLoginSuccess={handleLoginSuccess}
          onGoToGuestPortal={() => setGuestPortalMode('guest')}
        />
      );
    }

    return (
      <GuestPortalLayout
        user={null}
        onUserChanged={(u) => {
          setUser(u);
        }}
        onSwitchToAdmin={() => setGuestPortalMode('admin_login')}
      />
    );
  }

  // 1. Guest Portal Layout (Consumer Facing Hotel Booking Website)
  if (user.role === 'guest') {
    return (
      <GuestPortalLayout
        user={user}
        onUserChanged={setUser}
        onSwitchToAdmin={() => {
          handleLogout();
          setGuestPortalMode('admin_login');
        }}
      />
    );
  }

  // 2. Super Admin Layout (Left Sidebar)
  if (user.role === 'super_admin') {
    return (
      <SuperAdminLayout
        user={user}
        onLogout={handleLogout}
        onProfileUpdated={(updated) => setUser({ ...user, ...updated })}
      />
    );
  }

  // 3. Hotel Admin & Staff Layout (Left Sidebar)
  return (
    <HotelAdminLayout
      user={user}
      onLogout={handleLogout}
      planInfo={planInfo}
      onPlanUpdated={loadPlanInfo}
    />
  );
}

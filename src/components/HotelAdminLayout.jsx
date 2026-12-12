import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  DoorOpen,
  CalendarDays,
  Users,
  CreditCard,
  UserCheck,
  User,
  Menu,
  Maximize2,
  Bell,
  ChevronDown,
  LogOut,
  Sparkles,
  Building,
} from 'lucide-react';

import HotelAdminDashboardView from './HotelAdminDashboardView';
import HotelsView from './HotelsView';
import RoomsView from './RoomsView';
import BookingsView from './BookingsView';
import GuestsView from './GuestsView';
import StaffView from './StaffView';
import PlansView from './PlansView';
import HotelAdminProfileView from './HotelAdminProfileView';
import StaffProfileView from './StaffProfileView';
import { useHotelWebSocket } from '../hooks/useHotelWebSocket';
import BookingChimeNotificationToast from './BookingChimeNotificationToast';
import { testBookingChime, isSoundAlertsEnabled, setSoundAlertsEnabled } from '../utils/soundAlerts';

export default function HotelAdminLayout({
  user,
  onLogout,
  planInfo,
  onPlanUpdated,
}) {
  const isStaff = user?.role === 'staff';
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Real-Time WebSockets & Sound Alert States
  const [activeBookingNotification, setActiveBookingNotification] = useState(null);
  const [notificationList, setNotificationList] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(isSoundAlertsEnabled());
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);

  // Hook into Django Channels WebSocket
  const { isConnected } = useHotelWebSocket({
    channelType: 'notifications',
    hotelId: null, // Subscribes to all assigned hotels & global staff/admin stream
    enableChime: soundEnabled,
    onNotification: (data) => {
      setActiveBookingNotification(data);
      setNotificationList((prev) => [data, ...prev.slice(0, 19)]);
    },
  });

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundAlertsEnabled(next);
  };

  // Selected hotel/floor for jumping from Hotels to Rooms
  const [roomsTargetHotel, setRoomsTargetHotel] = useState(null);
  const [roomsTargetFloorId, setRoomsTargetFloorId] = useState(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSelectHotelForRooms = (hotel, floorId = null) => {
    setRoomsTargetHotel(hotel);
    setRoomsTargetFloorId(floorId);
    setActiveTab('rooms');
  };

  // Role-specific navigation items
  const navItems = isStaff
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'hotels', label: 'Hotels & Floors', icon: Building2 },
        { id: 'rooms', label: 'Rooms Management', icon: DoorOpen },
        { id: 'bookings', label: 'Room Bookings', icon: CalendarDays },
        { id: 'guests', label: 'Guests Registry', icon: UserCheck },
        { id: 'profile', label: 'My Profile', icon: User },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'hotels', label: 'Hotels & Floors', icon: Building2 },
        { id: 'rooms', label: 'Rooms Management', icon: DoorOpen },
        { id: 'bookings', label: 'Room Bookings', icon: CalendarDays },
        { id: 'guests', label: 'Guests Registry', icon: UserCheck },
        { id: 'staff', label: 'Staff Directory', icon: Users },
        { id: 'plans', label: 'Plans & Billing', icon: CreditCard },
        { id: 'profile', label: 'Admin Profile', icon: User },
      ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      {/* ======================================================== */}
      {/* TOP NAVBAR                                               */}
      {/* ======================================================== */}
      <header className="h-16 bg-[#0c101c] border-b border-slate-800/80 px-4 flex items-center justify-between sticky top-0 z-40 select-none">
        {/* Left: Hamburger & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Logo badge matching Super Admin aesthetic */}
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 p-0.5 shadow-md shadow-blue-600/20 flex items-center justify-center">
              <div className="w-full h-full bg-[#0c101c] rounded-[10px] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <div>
              <div className="font-extrabold text-base text-white tracking-tight leading-none flex items-center gap-1.5">
                <span>HotelCRM</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-semibold uppercase">
                  Cloud
                </span>
              </div>
              <div className="text-[10px] font-semibold text-blue-400/90 leading-tight">
                {isStaff ? 'Hotel Staff Operations' : 'Hotel Admin Portal'}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Plan Pill, Fullscreen, Notifications & Avatar Dropdown */}
        <div className="flex items-center gap-3">
          {/* Active Subscription Plan Pill (Admin Only) */}
          {!isStaff && (
            planInfo ? (
              <div
                onClick={() => setActiveTab('plans')}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer hover:bg-amber-500/20 transition-all shadow-sm shadow-amber-500/10"
                title="Click to view subscription plan details"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{planInfo.name}</span>
                <span className="text-[10px] text-amber-400/80 font-mono">
                  {planInfo.buildings_used ?? 1}/{planInfo.no_of_buildings ?? 1} Hotels
                </span>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('plans')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-medium hover:bg-blue-600/30 transition-all"
              >
                <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                <span>Upgrade Plan</span>
              </button>
            )
          )}

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors hidden sm:flex items-center justify-center"
            title="Fullscreen Mode"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Real-time WebSocket connection indicator */}
          <div
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
              isConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}
            title={isConnected ? 'Django Channels WebSocket stream connected' : 'Connecting to live notification stream...'}
          >
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>{isConnected ? 'Live Sync' : 'Reconnecting...'}</span>
          </div>

          {/* Sound Desk Bell Toggle & Chime Tester */}
          <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={toggleSound}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                soundEnabled ? 'text-emerald-400 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-300'
              }`}
              title={soundEnabled ? 'Desk Bell Chimes Enabled (Click to Mute)' : 'Desk Bell Chimes Muted (Click to Unmute)'}
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              onClick={testBookingChime}
              className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-slate-400 hover:text-white transition-colors"
              title="Test front-desk chime tone"
            >
              Test Bell
            </button>
          </div>

          {/* User Avatar Badge with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-md shadow-indigo-600/30">
                {user?.full_name?.charAt(0) || 'A'}
              </div>
              <div className="text-left hidden md:block leading-tight">
                <div className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">
                  {user?.full_name || 'Hotel Admin'}
                </div>
                <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">
                  {isStaff ? 'Staff Member' : 'Hotel Admin'}
                </div>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  userDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {userDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-52 bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95"
                onClick={() => setUserDropdownOpen(false)}
              >
                <div className="px-3.5 py-2 border-b border-slate-800/80 mb-1">
                  <div className="font-semibold text-white">
                    {user?.full_name || (isStaff ? 'Staff Member' : 'Hotel Admin')}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                  {!isStaff && planInfo && (
                    <div className="mt-1 text-[10px] text-amber-400 font-medium">
                      Plan: {planInfo.name}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-400" />
                  <span>Dashboard Overview</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>{isStaff ? 'My Staff Profile' : 'My Profile & Password'}</span>
                </button>

                {!isStaff && (
                  <button
                    onClick={() => setActiveTab('plans')}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    <span>Subscription & Billing</span>
                  </button>
                )}

                <div className="border-t border-slate-800/80 my-1" />

                <button
                  onClick={onLogout}
                  className="w-full text-left px-3.5 py-2 hover:bg-rose-500/10 flex items-center gap-2 text-rose-400 hover:text-rose-300 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* BODY WITH LEFT SIDEBAR + MAIN CONTENT                    */}
      {/* ======================================================== */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT-SIDE NAVIGATION BAR */}
        <aside
          className={`${
            sidebarOpen ? 'w-60' : 'w-0 -translate-x-full lg:w-20 lg:translate-x-0'
          } transition-all duration-300 shrink-0 bg-[#0c101c] border-r border-slate-800/80 flex flex-col justify-between overflow-y-auto select-none`}
        >
          {/* Nav links */}
          <div className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  <span className={`${!sidebarOpen && 'lg:hidden'} truncate`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer info */}
          <div
            className={`p-4 border-t border-slate-800/80 text-[11px] text-slate-500 ${
              !sidebarOpen && 'lg:hidden'
            }`}
          >
            {!isStaff && planInfo && (
              <div className="mb-2 p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <div className="text-slate-300 font-semibold truncate text-[11px]">
                  {planInfo.name}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Hotels Quota: {planInfo.buildings_used ?? 1}/{planInfo.no_of_buildings ?? 1}
                </div>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-slate-400 font-medium mb-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Portal Connected</span>
            </div>
            <div>HotelCRM Cloud Suite &copy; 2026</div>
          </div>
        </aside>

        {/* MAIN PANEL CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#090d16]">
          {activeTab === 'dashboard' && (
            <HotelAdminDashboardView onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'hotels' && (
            <HotelsView
              onSelectHotelForRooms={handleSelectHotelForRooms}
              onOpenPlans={() => setActiveTab('plans')}
            />
          )}

          {activeTab === 'rooms' && (
            <RoomsView
              initialHotel={roomsTargetHotel}
              initialFloorId={roomsTargetFloorId}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsView onNavigateToGuests={() => setActiveTab('guests')} />
          )}

          {activeTab === 'guests' && <GuestsView />}

          {!isStaff && activeTab === 'staff' && <StaffView />}

          {!isStaff && activeTab === 'plans' && (
            <PlansView
              onPlanUpdated={() => {
                if (onPlanUpdated) onPlanUpdated();
              }}
            />
          )}

          {activeTab === 'profile' && (
            isStaff ? <StaffProfileView /> : <HotelAdminProfileView />
          )}
        </main>
      </div>

      {/* Real-Time Online Booking Chime Notification Toast */}
      <BookingChimeNotificationToast
        notification={activeBookingNotification}
        onDismiss={() => setActiveBookingNotification(null)}
        onViewBooking={(notif) => {
          setActiveTab('bookings');
        }}
      />
    </div>
  );
}

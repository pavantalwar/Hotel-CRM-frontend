import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users2,
  Users,
  CalendarPlus,
  CreditCard,
  UserCircle,
  KeyRound,
  Menu,
  Maximize2,
  Bell,
  ChevronDown,
  LogOut,
  Camera,
  X,
  Sparkles,
} from 'lucide-react';

import DashboardView from './DashboardView';
import SuperHotelsView from './SuperHotelsView';
import SuperHotelAdminsView from './SuperHotelAdminsView';
import SuperUsersView from './SuperUsersView';
import SuperPlansView from './SuperPlansView';
import SuperProfileView from './SuperProfileView';
import SuperChangePasswordView from './SuperChangePasswordView';

export default function SuperAdminLayout({ user, onLogout, onProfileUpdated }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'hotels', label: 'Hotels', icon: Building2 },
    { id: 'hotel_admins', label: 'Hotel Admins', icon: Users2 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'create_plans', label: 'Create-Plans', icon: CalendarPlus },
    { id: 'subscription_plans', label: 'Subscription Plans', icon: CreditCard },
    { id: 'profile', label: 'Profile', icon: UserCircle },
    { id: 'change_password', label: 'Change Password', icon: KeyRound },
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

          {/* Logo badge matching the screenshot */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 p-0.5 shadow-md shadow-amber-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-[#0c101c] rounded-[10px] flex items-center justify-center">
                <Camera className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="font-extrabold text-base text-white tracking-tight leading-none flex items-center gap-1">
                <span>StudioApp</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-semibold uppercase">CRM</span>
              </div>
              <div className="text-[10px] font-semibold text-amber-400/90 leading-tight">Super Admin</div>
            </div>
          </div>
        </div>

        {/* Right: Fullscreen, Notifications & Avatar Dropdown */}
        <div className="flex items-center gap-2.5">
          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors hidden sm:flex items-center justify-center"
            title="Fullscreen Mode"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Bell Notifications */}
          <button
            className="relative p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          </button>

          {/* User Avatar Badge with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-md shadow-blue-600/30">
                {user?.full_name?.charAt(0) || 'A'}
              </div>
              <span className="text-xs font-semibold text-slate-200 hidden md:inline">
                {user?.full_name || 'Super Admin'}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {userDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-48 bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95"
                onClick={() => setUserDropdownOpen(false)}
              >
                <div className="px-3.5 py-2 border-b border-slate-800/80 mb-1">
                  <div className="font-semibold text-white">{user?.full_name || 'Super Administrator'}</div>
                  <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                </div>

                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <UserCircle className="w-4 h-4 text-slate-400" />
                  <span>Admin Profile</span>
                </button>

                <button
                  onClick={() => setActiveTab('change_password')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <KeyRound className="w-4 h-4 text-slate-400" />
                  <span>Change Password</span>
                </button>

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
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className={`${!sidebarOpen && 'lg:hidden'} truncate`}>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer info */}
          <div className={`p-4 border-t border-slate-800/80 text-[11px] text-slate-500 ${!sidebarOpen && 'lg:hidden'}`}>
            <div className="flex items-center gap-1.5 text-slate-400 font-medium mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>System Online</span>
            </div>
            <div>HotelCRM v2.4 Enterprise</div>
          </div>
        </aside>

        {/* MAIN PANEL CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#090d16]">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'hotels' && <SuperHotelsView />}
          {activeTab === 'hotel_admins' && <SuperHotelAdminsView />}
          {activeTab === 'users' && <SuperUsersView />}
          {activeTab === 'create_plans' && <SuperPlansView initialSubTab="plans" />}
          {activeTab === 'subscription_plans' && <SuperPlansView initialSubTab="durations" />}
          {activeTab === 'profile' && <SuperProfileView onProfileUpdated={onProfileUpdated} />}
          {activeTab === 'change_password' && <SuperChangePasswordView />}
        </main>
      </div>
    </div>
  );
}

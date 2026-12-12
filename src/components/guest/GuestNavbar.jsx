import React, { useState } from 'react';
import {
  Compass,
  Building2,
  CalendarDays,
  CreditCard,
  User,
  LogOut,
  ChevronDown,
  Shield,
  Sparkles,
  Search,
} from 'lucide-react';

export default function GuestNavbar({
  user,
  activeTab,
  onSelectTab,
  onOpenAuth,
  onLogout,
  onSwitchToAdmin,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0b1120]/95 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between select-none">
      {/* Brand & Logo */}
      <div className="flex items-center gap-6">
        <div
          onClick={() => onSelectTab('hotels')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 p-0.5 shadow-md shadow-amber-500/10 group-hover:shadow-amber-500/20 transition-all">
            <div className="w-full h-full bg-[#0b1120] rounded-[14px] flex items-center justify-center">
              <Compass className="w-5 h-5 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-white tracking-tight">
                HotelCRM
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold uppercase tracking-wider">
                Stays
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              Luxury Hotels & Boutique Suites
            </p>
          </div>
        </div>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-1.5 ml-4">
          <button
            onClick={() => onSelectTab('hotels')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'hotels'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Explore Hotels</span>
          </button>

          {user && (
            <>
              <button
                onClick={() => onSelectTab('bookings')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'bookings'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                <span>My Bookings</span>
              </button>

              <button
                onClick={() => onSelectTab('payments')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'payments'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Payments</span>
              </button>

              <button
                onClick={() => onSelectTab('profile')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </button>
            </>
          )}
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Switch to Staff & Admin Portal button */}
        <button
          onClick={onSwitchToAdmin}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
          title="Switch to Hotel Admin or Staff Portal"
        >
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Admin & Staff Portal</span>
        </button>

        {/* User Account / Sign In */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 to-rose-600 text-white font-bold text-xs flex items-center justify-center shadow-md">
                {user.full_name?.charAt(0) || 'G'}
              </div>
              <div className="text-left hidden md:block leading-tight">
                <div className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">
                  {user.full_name || 'Guest User'}
                </div>
                <div className="text-[10px] text-amber-400 font-semibold">
                  Member
                </div>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-52 bg-[#10172a] border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95"
                onClick={() => setDropdownOpen(false)}
              >
                <div className="px-3.5 py-2 border-b border-slate-800 mb-1">
                  <div className="font-semibold text-white">{user.full_name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                  <div className="text-[10px] text-amber-400 mt-0.5">Guest Member</div>
                </div>

                <button
                  onClick={() => onSelectTab('bookings')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <CalendarDays className="w-4 h-4 text-slate-400" />
                  <span>My Bookings</span>
                </button>

                <button
                  onClick={() => onSelectTab('payments')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <CreditCard className="w-4 h-4 text-slate-400" />
                  <span>Payment History</span>
                </button>

                <button
                  onClick={() => onSelectTab('profile')}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>My Profile</span>
                </button>

                <div className="border-t border-slate-800 my-1" />

                <button
                  onClick={onLogout}
                  className="w-full text-left px-3.5 py-2 hover:bg-rose-500/10 flex items-center gap-2 text-rose-400 hover:text-rose-300"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/20 transition-all"
          >
            <User className="w-3.5 h-3.5" />
            <span>Sign In / Register</span>
          </button>
        )}
      </div>
    </header>
  );
}

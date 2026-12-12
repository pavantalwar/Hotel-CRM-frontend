import React, { useState } from 'react';
import { api } from '../../api/client';
import GuestNavbar from './GuestNavbar';
import GuestHotelsView from './GuestHotelsView';
import GuestHotelBookingModal from './GuestHotelBookingModal';
import GuestBookingsHistoryView from './GuestBookingsHistoryView';
import GuestPaymentsView from './GuestPaymentsView';
import GuestProfileView from './GuestProfileView';
import GuestAuthModal from './GuestAuthModal';
import {
  Compass,
  ShieldCheck,
  CreditCard,
  Building2,
  Phone,
  Mail,
  Heart,
  Sparkles,
} from 'lucide-react';

export default function GuestPortalLayout({
  user,
  onUserChanged,
  onSwitchToAdmin,
}) {
  const [activeTab, setActiveTab] = useState('hotels'); // 'hotels' | 'bookings' | 'payments' | 'profile'
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedHotelForBooking, setSelectedHotelForBooking] = useState(null);

  // Search dates shared across search and booking modal
  const [searchDates, setSearchDates] = useState(() => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return {
      checkIn: today.toISOString().split('T')[0],
      checkOut: tomorrow.toISOString().split('T')[0],
    };
  });

  const handleLogout = () => {
    api.logout();
    if (onUserChanged) onUserChanged(null);
    setActiveTab('hotels');
  };

  const handleAuthSuccess = (loggedUser) => {
    if (onUserChanged) onUserChanged(loggedUser);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. TOP NAVBAR */}
      <GuestNavbar
        user={user}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (!user && (tab === 'bookings' || tab === 'payments' || tab === 'profile')) {
            setAuthModalOpen(true);
            return;
          }
          setActiveTab(tab);
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onSwitchToAdmin={onSwitchToAdmin}
      />

      {/* 2. MAIN CONTENT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'hotels' && (
          <GuestHotelsView
            onSelectHotel={(hotel) => setSelectedHotelForBooking(hotel)}
            searchDates={searchDates}
            onUpdateSearchDates={setSearchDates}
          />
        )}

        {activeTab === 'bookings' && <GuestBookingsHistoryView />}

        {activeTab === 'payments' && <GuestPaymentsView />}

        {activeTab === 'profile' && (
          <GuestProfileView
            user={user}
            onProfileUpdated={(updated) => {
              if (onUserChanged) onUserChanged(updated);
            }}
          />
        )}
      </main>

      {/* 3. BOOKING MODAL */}
      {selectedHotelForBooking && (
        <GuestHotelBookingModal
          hotel={selectedHotelForBooking}
          isOpen={Boolean(selectedHotelForBooking)}
          onClose={() => setSelectedHotelForBooking(null)}
          currentUser={user}
          onRequireAuth={() => setAuthModalOpen(true)}
          initialDates={searchDates}
          onBookingSuccess={() => {
            setActiveTab('bookings');
          }}
        />
      )}

      {/* 4. GUEST AUTH MODAL (Login / Register / OTP) */}
      <GuestAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* 5. LUXURY FOOTER */}
      <footer className="mt-16 bg-[#090d18] border-t border-slate-800/80 text-xs text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-[#090d18] rounded-[10px] flex items-center justify-center">
                  <Compass className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <span className="font-extrabold text-white text-base tracking-tight">
                HotelCRM Stays
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Curated boutique properties and luxury hotels across prime destinations with real-time direct reservations.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase text-[10px] tracking-wider">
              Guest Protection
            </h4>
            <div className="space-y-1.5 text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Instant Guaranteed Confirmation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                <span>Secure Razorpay 256-bit Encryption</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Optional Pay at Hotel Check-In</span>
              </div>
            </div>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase text-[10px] tracking-wider">
              Popular Cities
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {['Hyderabad', 'Goa', 'Mumbai', 'Bengaluru', 'Delhi NCR', 'Jaipur'].map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-slate-400"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Col 4 */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[10px] tracking-wider">
              Management & Operations
            </h4>
            <p className="text-[11px] text-slate-400">
              Hotel owners and operations staff can access property administration portals:
            </p>
            <button
              onClick={onSwitchToAdmin}
              className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Admin & Staff Portal Login</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>&copy; 2026 HotelCRM Stays & Hospitality Suite. All rights reserved.</div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Built with precision for seamless guest experiences</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

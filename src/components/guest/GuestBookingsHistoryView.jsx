import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  CalendarDays,
  Building2,
  MapPin,
  Clock,
  DoorOpen,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  Filter,
  Receipt,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';

const STATUS_BADGES = {
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  checked_in: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  checked_out: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export default function GuestBookingsHistoryView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.guest.getBookings(params);
      if (res.success && res.data) {
        setBookings(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings history.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? The rooms will be released.')) {
      return;
    }

    setCancellingId(bookingId);
    try {
      await api.guest.cancelBooking(bookingId);
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-blue-400" />
            <span>My Reservations & Stay History</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track active reservations, check-in schedules, digital receipts, and payment transactions.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs overflow-x-auto">
          {['', 'pending', 'checked_in', 'checked_out', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st === '' ? 'All Bookings' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold">Retrieving your stay history...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && bookings.length === 0 && (
        <div className="py-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <CalendarDays className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No Reservations Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You don't have any bookings matching this filter. Explore available hotels and reserve your next stay!
          </p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const badgeClass = STATUS_BADGES[booking.status] || 'bg-slate-800 text-slate-400';
            const isPending = booking.status === 'pending';

            return (
              <div
                key={booking.id}
                className="p-5 sm:p-6 rounded-3xl bg-[#0e1424] border border-slate-800/80 hover:border-slate-700 transition-all shadow-xl space-y-4"
              >
                {/* Top: Hotel Name + Booking Code + Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {booking.hotel?.name || 'Hotel Stay'}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        <span>{booking.hotel?.address || booking.hotel?.city}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                      {booking.custom_booking_code}
                    </span>
                    <span
                      className={`text-xs px-3 py-1 rounded-lg border font-semibold capitalize ${badgeClass}`}
                    >
                      {booking.status?.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Middle Grid: Dates, Rooms, Pricing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  {/* Dates */}
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-medium">Dates of Stay</div>
                    <div className="text-white font-semibold">
                      {booking.check_in} &rarr; {booking.check_out}
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      {booking.duration_in_days} {booking.duration_in_days === 1 ? 'Night' : 'Nights'}
                    </div>
                  </div>

                  {/* Rooms */}
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-medium">Allocated Rooms</div>
                    <div className="flex flex-wrap gap-1">
                      {booking.rooms?.map((r) => (
                        <span
                          key={r.id}
                          className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-white font-bold text-xs"
                        >
                          Room {r.room_number}
                        </span>
                      ))}
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      {booking.no_of_guests} Guest(s)
                    </div>
                  </div>

                  {/* Payment Mode */}
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-medium">Payment Method</div>
                    <div className="font-semibold text-white uppercase text-[11px]">
                      {booking.payment_mode === 'razorpay' ? 'Razorpay Online' : 'Pay at Hotel'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                          booking.payment_status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {booking.payment_status}
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 font-medium">Total Bill</div>
                    <div className="text-base font-extrabold text-white">
                      &#8377;{Number(booking.total_price).toLocaleString('en-IN')}
                    </div>
                    {booking.balance_amount > 0 && (
                      <div className="text-rose-400 text-[11px]">
                        Due at Hotel: &#8377;{Number(booking.balance_amount).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    Booked on: {booking.created_at}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedReceiptBooking(booking)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5 text-blue-400" />
                      <span>View Receipt</span>
                    </button>

                    {isPending && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Stay</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* DIGITAL RECEIPT MODAL                                    */}
      {/* ======================================================== */}
      {selectedReceiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0e1424] border border-slate-800 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl space-y-5">
            <button
              onClick={() => setSelectedReceiptBooking(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Header */}
            <div className="text-center pb-4 border-b border-slate-800 space-y-1">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto mb-2">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Digital Stay Receipt</h3>
              <p className="text-xs text-slate-400">
                Official Booking Confirmation & Invoice Summary
              </p>
            </div>

            {/* Receipt Details */}
            <div className="text-xs space-y-2.5">
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Booking Code:</span>
                <span className="font-mono font-bold text-blue-400">
                  {selectedReceiptBooking.custom_booking_code}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Hotel Property:</span>
                <span className="text-white font-medium">
                  {selectedReceiptBooking.hotel?.name}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Location:</span>
                <span className="text-white">
                  {selectedReceiptBooking.hotel?.address || selectedReceiptBooking.hotel?.city}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Stay Period:</span>
                <span className="text-white">
                  {selectedReceiptBooking.check_in} &rarr; {selectedReceiptBooking.check_out} ({selectedReceiptBooking.duration_in_days} Nights)
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Rooms:</span>
                <span className="text-white">
                  {selectedReceiptBooking.rooms?.map((r) => `Room ${r.room_number}`).join(', ')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Payment Mode:</span>
                <span className="text-amber-300 font-semibold uppercase">
                  {selectedReceiptBooking.payment_mode === 'razorpay' ? 'Razorpay Online' : 'Pay at Hotel'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Payment Status:</span>
                <span className="font-bold uppercase text-emerald-400">
                  {selectedReceiptBooking.payment_status}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold">
                <span className="text-white">Total Amount:</span>
                <span className="text-emerald-400">
                  &#8377;{Number(selectedReceiptBooking.total_price).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md transition-all cursor-pointer"
              >
                Print / Save Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

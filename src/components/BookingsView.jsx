import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  CalendarDays,
  Plus,
  Search,
  Building2,
  DoorOpen,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  Clock,
  CreditCard,
  X,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ArrowRightLeft,
  Check,
  RefreshCw,
} from 'lucide-react';
import { useHotelWebSocket } from '../hooks/useHotelWebSocket';

export default function BookingsView({ onNavigateToGuests }) {
  const [bookings, setBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [hotelFilter, setHotelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [quickDateFilter, setQuickDateFilter] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [viewingBooking, setViewingBooking] = useState(null);

  // Live WebSocket listener to automatically refresh bookings table on new reservations
  useHotelWebSocket({
    channelType: 'notifications',
    enableChime: false, // Chime handled at layout level
    onNotification: (data) => {
      fetchBookings();
      setSuccessMsg(`🔔 Real-Time Update: ${data.message || 'New online reservation received.'}`);
      setTimeout(() => setSuccessMsg(''), 7000);
    },
  });

  // Room Change / Shift Modal State
  const [showChangeRoomModal, setShowChangeRoomModal] = useState(false);
  const [targetChangeBooking, setTargetChangeBooking] = useState(null);
  const [selectedOldRoomId, setSelectedOldRoomId] = useState('');
  const [selectedNewRoomId, setSelectedNewRoomId] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const [candidateRooms, setCandidateRooms] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [candidateMeta, setCandidateMeta] = useState(null);
  const [submittingChange, setSubmittingChange] = useState(false);
  const [changeError, setChangeError] = useState('');

  // New Booking Form State
  const [hotelId, setHotelId] = useState('');
  const [checkInDate, setCheckInDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [checkInTime, setCheckInTime] = useState('12:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');

  // Available Rooms for date range
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);

  // Guests in selected hotel
  const [hotelGuests, setHotelGuests] = useState([]);
  const [selectedGuestId, setSelectedGuestId] = useState('');
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);

  // Pricing & Meta
  const [bookingType, setBookingType] = useState('WALKIN');
  const [bookingStatus, setBookingStatus] = useState('checked_in');
  const [noOfGuests, setNoOfGuests] = useState(1);
  const [discountPrice, setDiscountPrice] = useState(0);
  const [advanceAmount, setAdvanceAmount] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchHotels();
    fetchBookings();
  }, []);

  // Fetch hotels for dropdown
  const fetchHotels = async () => {
    try {
      const res = await api.hotels.list();
      if (res.success && res.data) {
        const list = res.data.hotels || res.data || [];
        setHotels(list);
        if (list.length > 0 && !hotelId) {
          setHotelId(list[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch bookings list
  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (hotelFilter) params.hotel_id = hotelFilter;
      if (statusFilter) params.status = statusFilter;
      if (quickDateFilter) params.date = quickDateFilter;

      const res = await api.bookings.list(params);
      if (res.success && res.data) {
        setBookings(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings list.');
    } finally {
      setLoading(false);
    }
  };

  // Whenever hotel, checkInDate, or checkOutDate changes in the Modal, fetch available rooms & guests
  useEffect(() => {
    if (showAddModal && hotelId && checkInDate && checkOutDate) {
      fetchAvailableRooms();
      fetchGuestsForHotel(hotelId);
    }
  }, [showAddModal, hotelId, checkInDate, checkOutDate]);

  const fetchAvailableRooms = async () => {
    if (!hotelId || !checkInDate || !checkOutDate) return;
    setLoadingRooms(true);
    try {
      const res = await api.bookings.getAvailableRooms({
        hotel_id: hotelId,
        from_date: checkInDate,
        to_date: checkOutDate,
      });
      if (res.success && res.data) {
        setAvailableRooms(res.data.rooms || []);
        // Prune selected rooms that are no longer available
        const availIds = new Set((res.data.rooms || []).map((r) => r.id));
        setSelectedRoomIds((prev) => prev.filter((id) => availIds.has(id)));
      }
    } catch (err) {
      console.error(err);
      setAvailableRooms([]);
    } finally {
      setLoadingRooms(false);
    }
  };

  const fetchGuestsForHotel = async (hId) => {
    try {
      const res = await api.guests.list({ hotel_id: hId });
      if (res.success && res.data) {
        setHotelGuests(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // When selectedGuestId changes, update selectedGuest object
  useEffect(() => {
    const found = hotelGuests.find((g) => g.id === selectedGuestId);
    setSelectedGuest(found || null);
    setSelectedMemberIds([]);
  }, [selectedGuestId, hotelGuests]);

  // Calculate duration in nights
  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 1;
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  // Calculate pricing
  const nights = calculateNights();
  const selectedRoomsTotalPerNight = availableRooms
    .filter((r) => selectedRoomIds.includes(r.id))
    .reduce((sum, r) => sum + (Number(r.price) || 0), 0);
  const rawTotalPrice = selectedRoomsTotalPerNight * nights;
  const finalTotalPrice = Math.max(0, rawTotalPrice - (Number(discountPrice) || 0));
  const pendingBalance = Math.max(0, finalTotalPrice - (Number(advanceAmount) || 0));

  // Toggle room selection
  const toggleRoomSelection = (roomId) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  // Handle Create Booking
  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (selectedRoomIds.length === 0) {
      alert('Please select at least one available room.');
      return;
    }
    if (!selectedGuestId) {
      alert('Please select a primary guest.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await api.bookings.create({
        hotel_id: hotelId,
        guest_id: selectedGuestId,
        room_ids: selectedRoomIds,
        guest_member_ids: selectedMemberIds,
        check_in: checkInDate,
        check_out: checkOutDate,
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
        status: bookingStatus,
        booking_type: bookingType,
        total_price: finalTotalPrice,
        advance_amount: Number(advanceAmount) || 0,
        discount_price: Number(discountPrice) || 0,
        before_discount: rawTotalPrice,
        no_of_guests: Number(noOfGuests) || 1,
        special_requests: specialRequests,
      });

      setSuccessMsg(`Booking confirmed successfully! Code: ${res.data.custom_booking_code}`);
      setShowAddModal(false);
      resetModalForm();
      fetchBookings();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setError(err.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetModalForm = () => {
    setSelectedRoomIds([]);
    setSelectedGuestId('');
    setSelectedGuest(null);
    setSelectedMemberIds([]);
    setDiscountPrice(0);
    setAdvanceAmount(0);
    setSpecialRequests('');
  };

  // Update Booking Status (Check In / Check Out / Cancel)
  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await api.bookings.update(bookingId, { status: newStatus });
      setSuccessMsg(`Booking status updated to ${newStatus.replace('_', ' ').toUpperCase()}.`);
      fetchBookings();
      if (viewingBooking && viewingBooking.id === bookingId) {
        const updated = await api.bookings.get(bookingId);
        if (updated.data) setViewingBooking(updated.data);
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update booking status.');
    }
  };

  // Open Room Change / Shift Modal
  const handleOpenChangeRoomModal = (booking) => {
    setTargetChangeBooking(booking);
    const initialOldRoom = booking.rooms?.[0]?.id || '';
    setSelectedOldRoomId(initialOldRoom);
    setSelectedNewRoomId('');
    setChangeReason('AC / Cooling Problem');
    setChangeError('');
    setShowChangeRoomModal(true);
    fetchCandidateRoomsForChange(booking.id, initialOldRoom);
  };

  // Fetch available rooms for change (same or higher price, no overlap)
  const fetchCandidateRoomsForChange = async (bookingId, oldRoomId) => {
    setLoadingCandidates(true);
    setChangeError('');
    try {
      const res = await api.bookings.getAvailableRoomsForChange(bookingId, oldRoomId);
      if (res.success && res.data) {
        setCandidateMeta(res.data);
        setCandidateRooms(res.data.available_rooms || []);
      }
    } catch (err) {
      setChangeError(err.message || 'Failed to fetch candidate rooms for change.');
      setCandidateRooms([]);
    } finally {
      setLoadingCandidates(false);
    }
  };

  // Submit Room Swap
  const handleConfirmRoomChange = async (e) => {
    e.preventDefault();
    if (!selectedOldRoomId || !selectedNewRoomId) {
      setChangeError('Please select a new room to shift into.');
      return;
    }
    if (!changeReason.trim()) {
      setChangeError('Please enter a reason for the room change.');
      return;
    }

    setSubmittingChange(true);
    setChangeError('');
    try {
      const res = await api.bookings.changeRoom(targetChangeBooking.id, {
        old_room_id: selectedOldRoomId,
        new_room_id: selectedNewRoomId,
        reason: changeReason.trim(),
      });

      if (res.success) {
        setSuccessMsg(res.message || 'Room shifted successfully!');
        setShowChangeRoomModal(false);
        fetchBookings();
        setTimeout(() => setSuccessMsg(''), 5000);
      }
    } catch (err) {
      setChangeError(err.message || 'Failed to shift room.');
    } finally {
      setSubmittingChange(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'checked_in':
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Checked In
          </span>
        );
      case 'checked_out':
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
            Checked Out
          </span>
        );
      case 'pending':
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            Pending
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-blue-400" />
            <span>Room Bookings & Reservations</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Book vacant rooms by date range, manage check-ins & check-outs, and track bills.
          </p>
        </div>

        <button
          onClick={() => {
            resetModalForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Room Booking</span>
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="p-4 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchBookings()}
              placeholder="Search code, guest name, mobile, or room number..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={fetchBookings}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
          >
            Search
          </button>
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2">
          {/* Hotel Filter */}
          <select
            value={hotelFilter}
            onChange={(e) => setHotelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Hotels</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="checked_in">Checked In</option>
            <option value="pending">Pending</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Quick Date Filter */}
          <select
            value={quickDateFilter}
            onChange={(e) => setQuickDateFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Dates</option>
            <option value="today">Today's Check-ins</option>
            <option value="tomorrow">Tomorrow</option>
            <option value="thisweek">This Week</option>
            <option value="thismonth">This Month</option>
          </select>

          <button
            onClick={fetchBookings}
            className="px-3 py-2 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-semibold transition-all"
          >
            Apply
          </button>
        </div>
      </div>

      {/* BOOKINGS TABLE */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs">
          <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
          Loading reservations...
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#0c101c] border border-slate-800">
          <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-2" />
          <h4 className="font-bold text-slate-300">No Bookings Found</h4>
          <p className="text-xs text-slate-500 mt-1">
            Click "New Room Booking" to reserve vacant rooms for incoming guests.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0c101c] border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Booking Code</th>
                  <th className="py-3 px-4 font-semibold">Guest</th>
                  <th className="py-3 px-4 font-semibold">Hotel Property</th>
                  <th className="py-3 px-4 font-semibold">Rooms</th>
                  <th className="py-3 px-4 font-semibold">Check In / Out</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-900/40 transition-colors">
                    {/* Code */}
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-400">
                      {b.custom_booking_code}
                      <span className="block text-[10px] text-slate-500 font-sans font-normal uppercase">
                        {b.booking_type}
                      </span>
                    </td>

                    {/* Guest */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{b.guest?.name || 'Walk-in Guest'}</div>
                      <div className="text-slate-400 font-mono text-[11px]">{b.guest?.phone}</div>
                    </td>

                    {/* Hotel */}
                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>{b.hotel_name}</span>
                      </div>
                    </td>

                    {/* Rooms */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {b.rooms?.map((r) => (
                          <span
                            key={r.id}
                            className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700"
                          >
                            Room {r.room_number}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">
                        {b.duration_in_days} night(s)
                      </span>
                    </td>

                    {/* Dates */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                      <div>{b.check_in}</div>
                      <div className="text-slate-500 text-[10px]">to {b.check_out}</div>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 font-mono text-xs">
                      <div className="font-bold text-white">₹{b.total_price}</div>
                      <div className="text-[10px] text-slate-400">
                        Paid: <span className="text-emerald-400">₹{b.advance_amount}</span>
                        {b.balance_amount > 0 && (
                          <span className="text-rose-400 ml-1.5 block">Due: ₹{b.balance_amount}</span>
                        )}
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">{getStatusBadge(b.status)}</td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setViewingBooking(b);
                            setShowDetailModal(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                          title="View Booking Receipt"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Shift / Change Room Button */}
                        {b.status === 'checked_in' && (
                          <button
                            onClick={() => handleOpenChangeRoomModal(b)}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-colors flex items-center gap-1"
                            title="Shift guest to another room (AC/neatness issue, upgrade)"
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span>Shift Room</span>
                          </button>
                        )}

                        {/* Quick Check-Out Button */}
                        {b.status === 'checked_in' && (
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'checked_out')}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                            title="Check out guest"
                          >
                            Check Out
                          </button>
                        )}

                        {/* Quick Check-In Button */}
                        {b.status === 'pending' && (
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'checked_in')}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 transition-colors"
                            title="Confirm Check-In"
                          >
                            Check In
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* NEW ROOM BOOKING MODAL (WITH DATE-BASED AVAILABILITY)    */}
      {/* ======================================================== */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-3xl bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">New Room Booking</h3>
                  <p className="text-xs text-slate-400">
                    Real-time vacant room search for requested dates.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-4 text-xs">
              {/* Step 1: Hotel Selection */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  1. Select Hotel Property *
                </label>
                <select
                  value={hotelId}
                  onChange={(e) => setHotelId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select hotel...</option>
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: From Date & To Date Selection */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2 text-slate-300 font-semibold">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>2. Booking Stay Dates (From & To)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">
                      Check-In Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">
                      Check-Out Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={checkInDate}
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-blue-400 font-semibold flex items-center justify-between">
                  <span>Duration: {nights} Night(s)</span>
                  <span className="text-slate-400">
                    Standard Check-in: 12:00 PM • Check-out: 11:00 AM
                  </span>
                </div>
              </div>

              {/* Step 3: Available Rooms for Date Range */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-slate-300 font-semibold flex items-center gap-2">
                    <DoorOpen className="w-4 h-4 text-emerald-400" />
                    <span>3. Available Rooms for this Date Range *</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {loadingRooms
                      ? 'Checking availability...'
                      : `${availableRooms.length} room(s) vacant`}
                  </span>
                </div>

                {loadingRooms ? (
                  <div className="p-6 text-center text-slate-500 text-xs">
                    Checking room availability...
                  </div>
                ) : availableRooms.length === 0 ? (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>
                      No vacant rooms available for the selected dates. Try changing the stay dates
                      or select another hotel property.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                    {availableRooms.map((r) => {
                      const isSelected = selectedRoomIds.includes(r.id);
                      return (
                        <div
                          key={r.id}
                          onClick={() => toggleRoomSelection(r.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-500/10'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-sm">
                              Room {r.room_number}
                            </span>
                            <span
                              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[9px] ${
                                isSelected
                                  ? 'bg-blue-500 border-blue-400 text-white'
                                  : 'border-slate-600'
                              }`}
                            >
                              {isSelected && '✓'}
                            </span>
                          </div>
                          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                            <span>Floor {r.floor_number}</span>
                            <span className="font-bold text-slate-200">₹{r.price}/night</span>
                          </div>
                          <div className="mt-1 text-[9px] text-slate-500">
                            {r.is_ac ? 'AC Room' : 'Non-AC'} • {r.room_type}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {selectedRoomIds.length > 0 && (
                  <div className="mt-2 text-[11px] text-emerald-400 font-semibold">
                    {selectedRoomIds.length} room(s) selected (₹{selectedRoomsTotalPerNight}/night)
                  </div>
                )}
              </div>

              {/* Step 4: Primary Guest & Members */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-blue-400" />
                    <span>4. Primary Guest & Party</span>
                  </span>
                  {onNavigateToGuests && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        onNavigateToGuests();
                      }}
                      className="text-[10px] text-blue-400 hover:text-blue-300 font-semibold"
                    >
                      + Register New Guest
                    </button>
                  )}
                </div>

                <div>
                  <select
                    value={selectedGuestId}
                    onChange={(e) => setSelectedGuestId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select registered guest...</option>
                    {hotelGuests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} — {g.phone} ({g.id_proof_type_label || g.id_proof_type}:{' '}
                        {g.id_proof_number})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Accompanying members */}
                {selectedGuest && selectedGuest.members && selectedGuest.members.length > 0 && (
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">
                      Include Accompanying Members
                    </label>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto">
                      {selectedGuest.members.map((m) => {
                        const checked = selectedMemberIds.includes(m.id);
                        return (
                          <label
                            key={m.id}
                            className="flex items-center gap-2 text-slate-300 text-[11px] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedMemberIds((prev) => [...prev, m.id]);
                                } else {
                                  setSelectedMemberIds((prev) =>
                                    prev.filter((id) => id !== m.id)
                                  );
                                }
                              }}
                              className="rounded border-slate-700 text-blue-600 focus:ring-0"
                            />
                            <span>
                              {m.name} ({m.gender || 'N/A'}, {m.age} yrs)
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Step 5: Pricing & Payments */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Booking Type</label>
                  <select
                    value={bookingType}
                    onChange={(e) => setBookingType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="WALKIN">Walk-in</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Initial Status</label>
                  <select
                    value={bookingStatus}
                    onChange={(e) => setBookingStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="checked_in">Checked In (Instant Check-in)</option>
                    <option value="pending">Pending Reservation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Guests Count</label>
                  <input
                    type="number"
                    min="1"
                    value={noOfGuests}
                    onChange={(e) => setNoOfGuests(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Price Calculation Box */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex justify-between text-slate-400">
                  <span>
                    Gross Room Rate ({nights} nights × {selectedRoomIds.length} rooms)
                  </span>
                  <span className="font-mono text-slate-200">₹{rawTotalPrice}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Discount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">
                      Advance Paid (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={advanceAmount}
                      onChange={(e) => setAdvanceAmount(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-between text-xs pt-2 border-t border-slate-800 font-bold">
                  <span className="text-white">Net Total Bill: ₹{finalTotalPrice}</span>
                  <span className="text-amber-400">Balance Due: ₹{pendingBalance}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Special Requests</label>
                <textarea
                  rows="2"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Late checkout, extra pillows, vegetarian breakfast..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || selectedRoomIds.length === 0}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 shadow-md"
                >
                  {submitting ? 'Confirming...' : 'Confirm Room Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* BOOKING DETAILS & RECEIPT MODAL                          */}
      {/* ======================================================== */}
      {showDetailModal && viewingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <span>Booking {viewingBooking.custom_booking_code}</span>
                  {getStatusBadge(viewingBooking.status)}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{viewingBooking.hotel_name}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Guest & Dates Info */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[11px]">Primary Guest</span>
                  <span className="font-bold text-white text-sm">
                    {viewingBooking.guest?.name}
                  </span>
                  <span className="text-slate-400 block font-mono text-[11px]">
                    {viewingBooking.guest?.phone}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Stay Duration</span>
                  <span className="font-semibold text-slate-200">
                    {viewingBooking.check_in} → {viewingBooking.check_out}
                  </span>
                  <span className="text-slate-400 block text-[11px]">
                    {viewingBooking.duration_in_days} night(s)
                  </span>
                </div>
              </div>

              {/* Rooms Booked */}
              <div>
                <span className="text-slate-400 font-semibold block mb-1.5">Assigned Rooms</span>
                <div className="grid grid-cols-2 gap-2">
                  {viewingBooking.rooms?.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center"
                    >
                      <div>
                        <span className="font-mono font-bold text-white block">
                          Room {r.room_number}
                        </span>
                        <span className="text-[10px] text-slate-400">Floor {r.floor_number}</span>
                      </div>
                      <span className="font-mono text-slate-200 font-bold">₹{r.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Summary */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-400 text-xs">
                  <span>Total Amount</span>
                  <span className="font-bold text-white">₹{viewingBooking.total_price}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-xs">
                  <span>Advance Paid</span>
                  <span className="text-emerald-400 font-bold">
                    ₹{viewingBooking.advance_amount}
                  </span>
                </div>
                <div className="flex justify-between text-xs pt-1.5 border-t border-slate-800 font-bold">
                  <span className="text-slate-300 font-sans">Remaining Due</span>
                  <span className="text-rose-400">₹{viewingBooking.balance_amount}</span>
                </div>
              </div>

              {viewingBooking.special_requests && (
                <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-[11px]">
                  <span className="text-slate-400 font-semibold block mb-0.5">
                    Special Requests:
                  </span>
                  <span className="text-slate-300">{viewingBooking.special_requests}</span>
                </div>
              )}

              {/* Room Change History */}
              {viewingBooking.room_change_history?.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Room Change History</span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    {viewingBooking.room_change_history.map((log) => (
                      <div
                        key={log.id}
                        className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-white">
                            Room {log.old_room_number} &rarr; Room {log.new_room_number}
                          </span>
                          <div className="text-slate-400 text-[10px]">{log.reason}</div>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-400 font-mono font-semibold">
                            {log.price_difference > 0 ? `+₹${log.price_difference}` : '₹0 Extra'}
                          </span>
                          <div className="text-slate-500 text-[9px]">{log.changed_at}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Update Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  {viewingBooking.status !== 'checked_out' && (
                    <button
                      onClick={() => handleUpdateStatus(viewingBooking.id, 'checked_out')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                    >
                      Check Out Guest
                    </button>
                  )}
                  {viewingBooking.status !== 'cancelled' && (
                    <button
                      onClick={() => handleUpdateStatus(viewingBooking.id, 'cancelled')}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold border border-rose-500/20"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ROOM CHANGE / SHIFT MODAL                                */}
      {/* ======================================================== */}
      {showChangeRoomModal && targetChangeBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Guest Room Shift / Change</h3>
                  <p className="text-xs text-slate-400">
                    Shift guest to same or higher category room for remaining stay.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowChangeRoomModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {changeError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{changeError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmRoomChange} className="space-y-4 text-xs">
              {/* Stay Info Card */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-slate-500 block text-[10px]">Guest Name</span>
                  <span className="font-bold text-white truncate block">
                    {targetChangeBooking.guest?.name}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Check Out Date</span>
                  <span className="font-bold text-white">{targetChangeBooking.check_out}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Remaining Stay</span>
                  <span className="font-bold text-amber-400">
                    {candidateMeta?.remaining_nights ?? targetChangeBooking.duration_in_days} Night(s)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Booking Code</span>
                  <span className="font-mono text-blue-400">
                    {targetChangeBooking.custom_booking_code}
                  </span>
                </div>
              </div>

              {/* Current Room Selection (if multiple) */}
              {targetChangeBooking.rooms?.length > 1 && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Select Current Room to Swap
                  </label>
                  <select
                    value={selectedOldRoomId}
                    onChange={(e) => {
                      setSelectedOldRoomId(e.target.value);
                      setSelectedNewRoomId('');
                      fetchCandidateRoomsForChange(targetChangeBooking.id, e.target.value);
                    }}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none"
                  >
                    {targetChangeBooking.rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Room {r.room_number} (Floor {r.floor_number}) - ₹{r.price}/night
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Reason for Change with Preset Chips */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Reason for Room Change *
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[
                    'AC Not Cooling / Electrical Issue',
                    'Neatness / Bad Smell',
                    'Plumbing / Bathroom Issue',
                    'Noise / Disturbance',
                    'Guest Upgrade Request',
                    'Room Light Defective',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setChangeReason(preset)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        changeReason === preset
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  placeholder="Specify problem or reason for shifting..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Candidate Rooms List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-300">
                    Available Candidate Rooms (Same or Higher Category)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {candidateRooms.length} room(s) available
                  </span>
                </div>

                {loadingCandidates ? (
                  <div className="py-8 text-center text-slate-400 bg-slate-900/30 rounded-xl border border-slate-800">
                    <div className="w-5 h-5 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs">Finding available rooms without date conflicts...</p>
                  </div>
                ) : candidateRooms.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 bg-slate-900/30 rounded-xl border border-slate-800">
                    <DoorOpen className="w-8 h-8 text-slate-600 mx-auto mb-1.5" />
                    <p className="text-xs font-semibold text-slate-300">No Eligible Rooms Found</p>
                    <p className="text-[11px] text-slate-500">
                      No vacant rooms available at same or higher price without overlapping bookings.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto p-1">
                    {candidateRooms.map((r) => {
                      const isSelected = selectedNewRoomId === r.id;
                      return (
                        <div
                          key={r.id}
                          onClick={() => setSelectedNewRoomId(r.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-blue-600/15 border-blue-500 shadow-md shadow-blue-500/10'
                              : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                                isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-700'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                            <div>
                              <div className="font-bold text-white text-xs">
                                Room {r.room_number}
                                <span className="text-[10px] text-slate-400 font-normal ml-1.5">
                                  (Floor {r.floor_number})
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {r.room_type} &bull; {r.is_ac ? 'AC' : 'Non-AC'}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="font-extrabold text-white text-xs">₹{r.price}/night</div>
                            {r.daily_difference === 0 ? (
                              <span className="text-[10px] text-emerald-400 font-semibold">Same Price</span>
                            ) : (
                              <span className="text-[10px] text-amber-400 font-semibold">
                                +₹{r.additional_amount} Total
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Price Difference Summary */}
              {selectedNewRoomId && (() => {
                const sel = candidateRooms.find((r) => r.id === selectedNewRoomId);
                if (!sel) return null;
                const isUpgrade = sel.additional_amount > 0;
                return (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 text-[11px] block">Price Adjustment:</span>
                      <span className="font-bold text-white">
                        Room {candidateMeta?.old_room?.room_number} (₹{candidateMeta?.old_room?.price}) &rarr; Room {sel.room_number} (₹{sel.price})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">{sel.remaining_nights} Remaining Nights</span>
                      <span className={`text-sm font-black ${isUpgrade ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {isUpgrade ? `+₹${sel.additional_amount}` : '₹0 Extra'}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowChangeRoomModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingChange || !selectedNewRoomId}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {submittingChange ? (
                    <div className="w-4 h-4 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" />
                  ) : (
                    <>
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>Confirm Room Shift</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

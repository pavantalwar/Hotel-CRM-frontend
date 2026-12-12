import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  X,
  Building2,
  MapPin,
  Calendar,
  Users,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  DoorOpen,
  Layers,
  Phone,
  Mail,
  User,
  Clock,
  Check,
  Zap,
  AlertTriangle,
  Radio,
} from 'lucide-react';
import { useHotelWebSocket } from '../../hooks/useHotelWebSocket';

export default function GuestHotelBookingModal({
  hotel,
  isOpen,
  onClose,
  currentUser,
  onRequireAuth,
  initialDates,
  onBookingSuccess,
}) {
  if (!isOpen || !hotel) return null;

  // Dates & Duration
  const [checkIn, setCheckIn] = useState(
    initialDates?.checkIn || new Date().toISOString().split('T')[0]
  );
  const [checkOut, setCheckOut] = useState(() => {
    if (initialDates?.checkOut) return initialDates.checkOut;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });

  // Available Rooms
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  // Guest & Meta
  const [noOfGuests, setNoOfGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMode, setPaymentMode] = useState('pay_at_hotel'); // 'pay_at_hotel' | 'razorpay'

  // Guest details if not logged in
  const [guestName, setGuestName] = useState(currentUser?.full_name || '');
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || '');
  const [guestPhone, setGuestPhone] = useState(currentUser?.mobile || '');

  // Booking result & UI state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [liveNotice, setLiveNotice] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(null);

  // Real-Time WebSocket for Live Room Availability Sync (prevents race conditions)
  const { isConnected: isLiveConnected } = useHotelWebSocket({
    channelType: 'availability',
    hotelId: hotel?.id,
    enableChime: false,
    onAvailabilityChange: (data) => {
      // If event belongs to this hotel
      if (data.hotel_id && String(data.hotel_id) !== String(hotel?.id)) return;

      if (data.event === 'room_booked' || data.status === 'unavailable') {
        const bookedIds = new Set(data.room_ids || []);
        const bookedRoomNums = data.room_numbers || [];

        // If guest had this room selected, unselect and show instant warning alert
        setSelectedRoomIds((prev) => {
          const hadSelected = prev.filter((id) => bookedIds.has(id));
          if (hadSelected.length > 0) {
            setLiveNotice(
              `⚠️ Live Alert: Room ${bookedRoomNums.join(', ')} was just booked by the front desk or another guest! It has been deselected.`
            );
          }
          return prev.filter((id) => !bookedIds.has(id));
        });

        // Mark room as unavailable with live pulse tag
        setAvailableRooms((prev) =>
          prev.map((r) =>
            bookedIds.has(r.id) ? { ...r, is_unavailable: true, just_booked: true } : r
          )
        );
      } else if (data.event === 'room_freed') {
        fetchAvailableRooms();
      }
    },
  });

  useEffect(() => {
    if (hotel?.id && checkIn && checkOut) {
      fetchAvailableRooms();
    }
  }, [hotel?.id, checkIn, checkOut]);

  // Load Razorpay Script dynamically if needed
  useEffect(() => {
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const fetchAvailableRooms = async () => {
    setLoadingRooms(true);
    setError('');
    try {
      const res = await api.guest.getAvailableRooms({
        hotel_id: hotel.id,
        from_date: checkIn,
        to_date: checkOut,
      });
      if (res.success && res.data) {
        setAvailableRooms(res.data.rooms || []);
        // Prune selected rooms that are no longer available
        const availIds = new Set((res.data.rooms || []).map((r) => r.id));
        setSelectedRoomIds((prev) => prev.filter((id) => availIds.has(id)));
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch room availability.');
    } finally {
      setLoadingRooms(false);
    }
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();
  const selectedRoomsTotalPerNight = availableRooms
    .filter((r) => selectedRoomIds.includes(r.id))
    .reduce((sum, r) => sum + (Number(r.price) || 0), 0);
  const totalPrice = selectedRoomsTotalPerNight * nights;

  const toggleRoomSelection = (roomId) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // If user is not logged in, require auth or prompt
    if (!currentUser) {
      onRequireAuth();
      return;
    }

    if (selectedRoomIds.length === 0) {
      setError('Please select at least one available room.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        hotel_id: hotel.id,
        room_ids: selectedRoomIds,
        check_in: checkIn,
        check_out: checkOut,
        no_of_guests: Number(noOfGuests) || 1,
        special_requests: specialRequests,
        payment_mode: paymentMode,
        pay_full: true,
      };

      const res = await api.guest.createBooking(payload);

      if (res.success && res.data) {
        const booking = res.data.booking;
        const razorpayData = res.data.razorpay;

        // If Razorpay online payment selected and order generated
        if (paymentMode === 'razorpay' && razorpayData && window.Razorpay) {
          const options = {
            key: razorpayData.key_id,
            amount: razorpayData.amount,
            currency: razorpayData.currency || 'INR',
            name: hotel.name,
            description: `Room Booking ${booking.custom_booking_code}`,
            order_id: razorpayData.order_id,
            prefill: {
              name: currentUser.full_name,
              email: currentUser.email,
              contact: currentUser.mobile,
            },
            theme: {
              color: '#2563eb',
            },
            handler: async function (response) {
              try {
                // Verify payment on backend
                const verifyRes = await api.guest.verifyPayment({
                  booking_id: booking.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });

                if (verifyRes.success) {
                  booking.payment_status = 'paid';
                  setBookingConfirmed(booking);
                  if (onBookingSuccess) onBookingSuccess();
                }
              } catch (verErr) {
                alert('Payment captured by Razorpay, but verification check failed. Please check your bookings.');
                setBookingConfirmed(booking);
                if (onBookingSuccess) onBookingSuccess();
              }
            },
            modal: {
              ondismiss: function () {
                // User closed payment window without paying - booking remains pending (Pay at hotel or retry)
                setBookingConfirmed(booking);
                if (onBookingSuccess) onBookingSuccess();
              },
            },
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          // Pay at Hotel mode
          setBookingConfirmed(booking);
          if (onBookingSuccess) onBookingSuccess();
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0c1222] border border-slate-800 rounded-3xl shadow-2xl overflow-y-auto flex flex-col text-slate-100">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-[#0c1222]/95 backdrop-blur-md px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">{hotel.name}</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{hotel.address || `${hotel.city}, ${hotel.state}`}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Availability Sync Indicator */}
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                isLiveConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Real-time WebSocket synchronization active"
            >
              <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              <span>{isLiveConnected ? 'Live Availability Sync' : 'Connecting Sync...'}</span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Real-time Room Alert Banner (if room booked by front-desk while browsing) */}
        {liveNotice && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 text-amber-300 text-xs flex items-center justify-between gap-3 shadow-lg shadow-amber-500/10 animate-bounce">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-semibold">{liveNotice}</span>
            </div>
            <button
              onClick={() => setLiveNotice('')}
              className="p-1 rounded-lg text-amber-400 hover:text-white hover:bg-amber-500/20"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* CONFIRMATION SCREEN */}
          {bookingConfirmed ? (
            <div className="py-8 text-center space-y-5 animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                  Reservation Confirmed
                </span>
                <h3 className="text-2xl font-bold text-white mt-2">
                  Thank You for Your Booking!
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Your reservation at <span className="text-white font-medium">{hotel.name}</span> has been confirmed. A confirmation record is saved to your account.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="max-w-md mx-auto bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-left text-xs space-y-3">
                <div className="flex justify-between pb-3 border-b border-slate-800">
                  <span className="text-slate-400">Booking Reference:</span>
                  <span className="font-mono font-bold text-blue-400">
                    {bookingConfirmed.custom_booking_code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Stay Duration:</span>
                  <span className="text-white font-medium">
                    {bookingConfirmed.check_in} &rarr; {bookingConfirmed.check_out} ({bookingConfirmed.duration_in_days} Nights)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Rooms Allocated:</span>
                  <span className="text-white font-medium">
                    {bookingConfirmed.rooms?.join(', ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Option:</span>
                  <span className="font-semibold text-amber-300 uppercase">
                    {bookingConfirmed.payment_mode === 'razorpay' ? 'Razorpay Online (Paid)' : 'Pay at Hotel Arrival'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-bold">
                  <span className="text-white">Total Amount:</span>
                  <span className="text-emerald-400">
                    &#8377;{Number(bookingConfirmed.total_price).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
                >
                  View My Bookings
                </button>
              </div>
            </div>
          ) : (
            /* BOOKING CONFIGURATION & ROOM PICKER */
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* 1. Date Selection Bar */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>Check-In Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>Check-Out Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    min={checkIn || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                    <span>Number of Guests</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={noOfGuests}
                    onChange={(e) => setNoOfGuests(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* 2. Room Selection Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <DoorOpen className="w-4 h-4 text-blue-400" />
                      <span>Select Available Rooms for {nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Rooms shown are strictly vacant for the selected date window.
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {selectedRoomIds.length} room(s) selected
                  </span>
                </div>

                {loadingRooms ? (
                  <div className="py-10 text-center text-slate-400 bg-slate-900/40 rounded-2xl border border-slate-800">
                    <div className="w-6 h-6 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs">Checking real-time room vacancy...</p>
                  </div>
                ) : availableRooms.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 bg-slate-900/40 rounded-2xl border border-slate-800">
                    <DoorOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-300">
                      No vacant rooms available for these dates.
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Please try selecting different check-in or check-out dates.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {availableRooms.map((room) => {
                      const isSelected = selectedRoomIds.includes(room.id);
                      const isUnavailable = room.is_unavailable || room.just_booked;
                      return (
                        <div
                          key={room.id}
                          onClick={() => {
                            if (!isUnavailable) toggleRoomSelection(room.id);
                          }}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                            isUnavailable
                              ? 'bg-rose-950/20 border-rose-500/40 opacity-70 cursor-not-allowed select-none'
                              : isSelected
                              ? 'bg-blue-600/10 border-blue-500 shadow-md shadow-blue-500/10 cursor-pointer'
                              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                  isUnavailable
                                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                                    : isSelected
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'border-slate-700 bg-slate-950'
                                }`}
                              >
                                {isUnavailable ? (
                                  <Zap className="w-3.5 h-3.5" />
                                ) : (
                                  isSelected && <Check className="w-3.5 h-3.5" />
                                )}
                              </div>
                              <span className="font-bold text-white text-sm">
                                Room {room.room_number}
                              </span>
                            </div>

                            {isUnavailable ? (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold animate-pulse">
                                <Zap className="w-3 h-3 text-rose-400" />
                                <span>Just Booked</span>
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-medium">
                                Floor {room.floor_number}
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-400 space-y-0.5">
                            <div>{room.room_type}</div>
                            <div className={isUnavailable ? 'text-rose-400 font-medium' : 'text-emerald-400 font-semibold'}>
                              {isUnavailable ? '⚡ Unavailable (Locked)' : room.is_ac ? 'AC Room' : 'Non-AC'}
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">Per Night</span>
                            <span className="text-xs font-extrabold text-white">
                              &#8377;{Number(room.price).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Payment Mode Choice */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  <span>Choose How You Wish to Pay</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Pay at Hotel Option */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                      paymentMode === 'pay_at_hotel'
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_mode"
                      value="pay_at_hotel"
                      checked={paymentMode === 'pay_at_hotel'}
                      onChange={() => setPaymentMode('pay_at_hotel')}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-bold text-xs text-white">
                        Pay at Hotel (Free Reservation)
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        No advance payment needed now. Pay in cash, card or UPI when checking in at the front desk.
                      </p>
                    </div>
                  </label>

                  {/* Razorpay Online Option */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                      paymentMode === 'razorpay'
                        ? 'bg-blue-600/10 border-blue-500/40 text-blue-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_mode"
                      value="razorpay"
                      checked={paymentMode === 'razorpay'}
                      onChange={() => setPaymentMode('razorpay')}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-bold text-xs text-white flex items-center gap-1.5">
                        <span>Pay Online via Razorpay</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-semibold">
                          UPI / Cards / Netbanking
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Instant digital confirmation with secure bank-grade Razorpay checkout.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* 4. Price Summary & Final Button */}
              <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-[11px] text-slate-400">
                    {selectedRoomIds.length} Room(s) &times; {nights} Night(s)
                  </div>
                  <div className="text-xl font-black text-white">
                    Total: &#8377;{totalPrice.toLocaleString('en-IN')}
                    {paymentMode === 'pay_at_hotel' && (
                      <span className="text-xs font-medium text-amber-400 ml-2">
                        (Pay &#8377;0 now)
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || selectedRoomIds.length === 0}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : !currentUser ? (
                    <>
                      <span>Sign In to Confirm Booking</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : paymentMode === 'razorpay' ? (
                    <>
                      <span>Proceed to Razorpay (&#8377;{totalPrice.toLocaleString('en-IN')})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Confirm Reservation (Pay at Hotel)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  UserCheck,
  Plus,
  Search,
  Users,
  ShieldCheck,
  Car,
  Phone,
  Mail,
  Building2,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  KeyRound,
  X,
  UserPlus,
} from 'lucide-react';

const ID_PROOF_CHOICES = [
  { value: 'aadhar', label: 'Aadhar Card' },
  { value: 'passport', label: 'Passport' },
  { value: 'driving_license', label: 'Driving License' },
  { value: 'pan', label: 'PAN Card' },
  { value: 'voter', label: 'Voter ID' },
  { value: 'other', label: 'Other ID' },
];

const VEHICLE_CHOICES = [
  { value: 'car', label: 'Car' },
  { value: 'bike', label: 'Bike' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'bus', label: 'Bus' },
  { value: 'van', label: 'Van' },
  { value: 'truck', label: 'Truck' },
  { value: 'other', label: 'Other' },
];

export default function GuestsView() {
  const [guests, setGuests] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter
  const [search, setSearch] = useState('');
  const [selectedHotelFilter, setSelectedHotelFilter] = useState('');
  const [regularFilter, setRegularFilter] = useState('');

  // Modals
  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedGuestForMember, setSelectedGuestForMember] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [viewingGuest, setViewingGuest] = useState(null);

  // Form State for Add Guest
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestGender, setGuestGender] = useState('male');
  const [guestAge, setGuestAge] = useState('');
  const [guestHotelId, setGuestHotelId] = useState('');
  const [guestIdProofType, setGuestIdProofType] = useState('aadhar');
  const [guestIdProofNumber, setGuestIdProofNumber] = useState('');
  const [guestIsRegular, setGuestIsRegular] = useState(false);
  const [guestIsVehicle, setGuestIsVehicle] = useState(false);
  const [guestVehicleNumber, setGuestVehicleNumber] = useState('');
  const [guestVehicleType, setGuestVehicleType] = useState('car');
  const [guestFrontImg, setGuestFrontImg] = useState(null);
  const [guestBackImg, setGuestBackImg] = useState(null);
  const [guestPhotoImg, setGuestPhotoImg] = useState(null);

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpMsg, setOtpMsg] = useState('');

  // Form State for Add Member
  const [memberName, setMemberName] = useState('');
  const [memberAge, setMemberAge] = useState('');
  const [memberGender, setMemberGender] = useState('male');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberIdProofType, setMemberIdProofType] = useState('aadhar');
  const [memberIdProofNumber, setMemberIdProofNumber] = useState('');
  const [memberFrontImg, setMemberFrontImg] = useState(null);
  const [memberBackImg, setMemberBackImg] = useState(null);
  const [memberPhotoImg, setMemberPhotoImg] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchHotels();
    fetchGuests();
  }, []);

  const fetchHotels = async () => {
    try {
      const res = await api.hotels.list();
      if (res.success && res.data) {
        const list = res.data.hotels || res.data || [];
        setHotels(list);
        if (list.length > 0) setGuestHotelId(list[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchGuests = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedHotelFilter) params.hotel_id = selectedHotelFilter;
      if (regularFilter !== '') params.is_regular = regularFilter;

      const res = await api.guests.list(params);
      if (res.success && res.data) {
        setGuests(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch guest directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchGuests();
  };

  // OTP Handlers
  const handleSendOtp = async () => {
    if (!guestPhone || guestPhone.length < 10) {
      setOtpMsg('Please enter a valid 10-digit mobile number first.');
      return;
    }
    setOtpSending(true);
    setOtpMsg('');
    try {
      const res = await api.guests.generateOtp(guestPhone, guestName);
      setOtpSent(true);
      setOtpMsg(res.message || `OTP sent to +91 ${guestPhone}`);
    } catch (err) {
      setOtpMsg(err.message || 'Failed to send OTP. Check mobile number.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode) {
      setOtpMsg('Please enter the OTP received.');
      return;
    }
    setOtpVerifying(true);
    setOtpMsg('');
    try {
      await api.guests.verifyOtp(guestPhone, otpCode);
      setOtpVerified(true);
      setOtpMsg('Phone number verified successfully!');
    } catch (err) {
      setOtpMsg(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setOtpVerifying(false);
    }
  };

  // Add Guest Submit
  const handleCreateGuest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', guestName);
      formData.append('phone', guestPhone);
      if (guestEmail) formData.append('email', guestEmail);
      if (guestGender) formData.append('gender', guestGender);
      if (guestAge) formData.append('age', guestAge);
      if (guestHotelId) formData.append('hotel_id', guestHotelId);
      formData.append('id_proof_type', guestIdProofType);
      formData.append('id_proof_number', guestIdProofNumber);
      formData.append('is_regular', guestIsRegular);
      formData.append('is_vehicle', guestIsVehicle);
      if (guestIsVehicle) {
        if (guestVehicleNumber) formData.append('vehicle_number', guestVehicleNumber);
        if (guestVehicleType) formData.append('vehicle_type', guestVehicleType);
      }
      formData.append('otp_verified', otpVerified);

      if (guestFrontImg) formData.append('id_proof_image_front', guestFrontImg);
      if (guestBackImg) formData.append('id_proof_image_back', guestBackImg);
      if (guestPhotoImg) formData.append('guest_image', guestPhotoImg);

      await api.guests.create(formData);
      setSuccessMsg(`Guest "${guestName}" registered successfully!`);
      setShowAddGuestModal(false);
      resetGuestForm();
      fetchGuests();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to register guest.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetGuestForm = () => {
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setGuestGender('male');
    setGuestAge('');
    setGuestIdProofType('aadhar');
    setGuestIdProofNumber('');
    setGuestIsRegular(false);
    setGuestIsVehicle(false);
    setGuestVehicleNumber('');
    setGuestFrontImg(null);
    setGuestBackImg(null);
    setGuestPhotoImg(null);
    setOtpSent(false);
    setOtpCode('');
    setOtpVerified(false);
    setOtpMsg('');
  };

  // Add Member Submit
  const handleCreateMember = async (e) => {
    e.preventDefault();
    if (!selectedGuestForMember) return;
    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('guest_id', selectedGuestForMember.id);
      formData.append('name', memberName);
      if (memberAge) formData.append('age', memberAge);
      if (memberGender) formData.append('gender', memberGender);
      if (memberPhone) formData.append('phone', memberPhone);
      formData.append('id_proof_type', memberIdProofType);
      if (memberIdProofNumber) formData.append('id_proof_number', memberIdProofNumber);

      if (memberFrontImg) formData.append('id_proof_image_front', memberFrontImg);
      if (memberBackImg) formData.append('id_proof_image_back', memberBackImg);
      if (memberPhotoImg) formData.append('guest_image', memberPhotoImg);

      await api.guestMembers.create(formData);
      setSuccessMsg(`Member "${memberName}" added to ${selectedGuestForMember.name}'s party.`);
      setShowAddMemberModal(false);
      setMemberName('');
      setMemberAge('');
      setMemberPhone('');
      setMemberIdProofNumber('');
      setMemberFrontImg(null);
      setMemberBackImg(null);
      setMemberPhotoImg(null);
      fetchGuests();
      // If details modal is open, refresh viewing guest
      if (viewingGuest && viewingGuest.id === selectedGuestForMember.id) {
        const updated = await api.guests.get(selectedGuestForMember.id);
        if (updated.data) setViewingGuest(updated.data);
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to add guest member.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGuest = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete guest record "${name}"?`)) return;
    try {
      await api.guests.delete(id);
      setSuccessMsg(`Guest "${name}" removed.`);
      fetchGuests();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to delete guest.');
    }
  };

  const openAddMemberFor = (guest) => {
    setSelectedGuestForMember(guest);
    setShowAddMemberModal(true);
  };

  const openGuestDetails = (guest) => {
    setViewingGuest(guest);
    setShowDetailsModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-blue-400" />
            <span>Guests & Visitors Registry</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Register visitors, verify identity via MSG91 OTP, upload ID documents, and manage family/group members.
          </p>
        </div>

        <button
          onClick={() => {
            resetGuestForm();
            setShowAddGuestModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Guest</span>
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

      {/* SEARCH & FILTERS BAR */}
      <div className="p-4 rounded-2xl bg-[#0c101c] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, email, or ID number..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-blue-500 placeholder-slate-500"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          {/* Hotel Filter */}
          <select
            value={selectedHotelFilter}
            onChange={(e) => {
              setSelectedHotelFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Hotels</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          {/* Regular Guest Filter */}
          <select
            value={regularFilter}
            onChange={(e) => {
              setRegularFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="">All Guests</option>
            <option value="true">Regular Guests</option>
            <option value="false">First-time Guests</option>
          </select>

          <button
            onClick={fetchGuests}
            className="px-3 py-2 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-semibold transition-all"
          >
            Apply
          </button>
        </div>
      </div>

      {/* GUEST TABLE */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs">
          <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
          Loading guests directory...
        </div>
      ) : guests.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#0c101c] border border-slate-800">
          <UserCheck className="w-12 h-12 text-slate-600 mx-auto mb-2" />
          <h4 className="font-bold text-slate-300">No Guests Found</h4>
          <p className="text-xs text-slate-500 mt-1">
            Click "Register New Guest" to check-in your first guest.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0c101c] border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Guest</th>
                  <th className="py-3 px-4 font-semibold">Contact & OTP</th>
                  <th className="py-3 px-4 font-semibold">Hotel Property</th>
                  <th className="py-3 px-4 font-semibold">ID Proof</th>
                  <th className="py-3 px-4 font-semibold">Vehicle</th>
                  <th className="py-3 px-4 font-semibold">Party/Members</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {guests.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-900/40 transition-colors">
                    {/* Guest name & avatar */}
                    <td className="py-3.5 px-4 font-medium text-white">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600/30 to-indigo-600/30 text-blue-400 font-bold flex items-center justify-center border border-blue-500/20 text-xs shrink-0">
                          {g.name?.charAt(0) || 'G'}
                        </div>
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <span>{g.name}</span>
                            {g.is_regular && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                Regular
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {g.gender ? `${g.gender}` : ''}
                            {g.age ? `, ${g.age} yrs` : ''}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Phone & OTP badge */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-slate-200">{g.phone}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        {g.otp_verified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                            <ShieldCheck className="w-3 h-3" /> OTP Verified
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">Unverified OTP</span>
                        )}
                      </div>
                    </td>

                    {/* Hotel Property */}
                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>{g.hotel_name || 'N/A'}</span>
                      </div>
                    </td>

                    {/* ID Proof */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200 uppercase text-[11px]">
                        {g.id_proof_type_label || g.id_proof_type}
                      </div>
                      <div className="font-mono text-slate-400 text-[11px]">{g.id_proof_number}</div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3.5 px-4">
                      {g.is_vehicle ? (
                        <div className="text-[11px]">
                          <span className="text-indigo-400 font-semibold uppercase">
                            {g.vehicle_type}
                          </span>
                          <span className="text-slate-400 block font-mono text-[10px]">
                            {g.vehicle_number || 'No plate'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px]">None</span>
                      )}
                    </td>

                    {/* Members Count & Add Member */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          {g.members_count || 0} Members
                        </span>
                        <button
                          onClick={() => openAddMemberFor(g)}
                          className="p-1 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 text-[10px] flex items-center gap-1 font-semibold"
                          title="Add family/group member"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openGuestDetails(g)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                          title="View Guest & Members Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteGuest(g.id, g.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Guest"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
      {/* ADD GUEST MODAL                                          */}
      {/* ======================================================== */}
      {showAddGuestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Register New Guest</h3>
                  <p className="text-xs text-slate-400">Add primary guest details, verify OTP, and upload ID.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddGuestModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGuest} className="space-y-4 text-xs">
              {/* Hotel selection */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Assign Hotel Property *
                </label>
                <select
                  value={guestHotelId}
                  onChange={(e) => setGuestHotelId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  required
                >
                  <option value="">Select a hotel...</option>
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Full Name & Age */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Guest Full Name *</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={guestAge}
                    onChange={(e) => setGuestAge(e.target.value)}
                    placeholder="e.g. 32"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Mobile with OTP Verification using MSG91 */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Contact Mobile (10-Digit) *
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    maxLength="15"
                    value={guestPhone}
                    onChange={(e) => {
                      setGuestPhone(e.target.value);
                      setOtpVerified(false);
                      setOtpSent(false);
                    }}
                    placeholder="9876543210"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpSending || !guestPhone}
                    className="px-3.5 py-2 rounded-xl bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 font-semibold shrink-0 disabled:opacity-50 transition-all"
                  >
                    {otpSending ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP via MSG91'}
                  </button>
                </div>

                {/* OTP input box if sent */}
                {otpSent && !otpVerified && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-2 animate-in fade-in">
                    <KeyRound className="w-4 h-4 text-blue-400 shrink-0" />
                    <input
                      type="text"
                      maxLength="6"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 4-6 digit OTP"
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono text-center tracking-widest text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpVerifying || !otpCode}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {otpVerifying ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </div>
                )}

                {/* OTP Status Notice */}
                {otpMsg && (
                  <div className={`mt-1 text-[11px] font-medium ${otpVerified ? 'text-emerald-400' : 'text-blue-300'}`}>
                    {otpMsg}
                  </div>
                )}
                {otpVerified && (
                  <div className="mt-1 text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Mobile number verified successfully!
                  </div>
                )}
              </div>

              {/* Email & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Gender</label>
                  <select
                    value={guestGender}
                    onChange={(e) => setGuestGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* ID Proof Type & Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">ID Proof Type *</label>
                  <select
                    value={guestIdProofType}
                    onChange={(e) => setGuestIdProofType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                    required
                  >
                    {ID_PROOF_CHOICES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">ID Proof Number *</label>
                  <input
                    type="text"
                    required
                    value={guestIdProofNumber}
                    onChange={(e) => setGuestIdProofNumber(e.target.value)}
                    placeholder="e.g. 5432 1098 7654"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Vehicle Options */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_vehicle"
                    checked={guestIsVehicle}
                    onChange={(e) => setGuestIsVehicle(e.target.checked)}
                    className="rounded border-slate-700 text-blue-600 focus:ring-0"
                  />
                  <label htmlFor="is_vehicle" className="text-slate-300 font-semibold cursor-pointer">
                    Guest has a Vehicle
                  </label>
                </div>

                {guestIsVehicle && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Vehicle Type</label>
                      <select
                        value={guestVehicleType}
                        onChange={(e) => setGuestVehicleType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                      >
                        {VEHICLE_CHOICES.map((v) => (
                          <option key={v.value} value={v.value}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Vehicle License Plate</label>
                      <input
                        type="text"
                        value={guestVehicleNumber}
                        onChange={(e) => setGuestVehicleNumber(e.target.value)}
                        placeholder="TS 09 AB 1234"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono uppercase"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Regular Customer Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_regular"
                  checked={guestIsRegular}
                  onChange={(e) => setGuestIsRegular(e.target.checked)}
                  className="rounded border-slate-700 text-amber-500 focus:ring-0"
                />
                <label htmlFor="is_regular" className="text-slate-300 font-semibold cursor-pointer">
                  Mark as Regular / VIP Guest
                </label>
              </div>

              {/* Document Images Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">ID Front Image</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setGuestFrontImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[11px] file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">ID Back Image</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setGuestBackImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[11px] file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Guest Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGuestPhotoImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[11px] file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddGuestModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 shadow-md"
                >
                  {submitting ? 'Registering...' : 'Register Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ADD GUEST MEMBER MODAL                                   */}
      {/* ======================================================== */}
      {showAddMemberModal && selectedGuestForMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Add Party / Family Member</h3>
                  <p className="text-xs text-slate-400">
                    Belongs to Primary Guest: <span className="text-white font-semibold">{selectedGuestForMember.name}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddMemberModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Member Full Name *</label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Priya Kumar"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={memberAge}
                    onChange={(e) => setMemberAge(e.target.value)}
                    placeholder="e.g. 28"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Gender</label>
                  <select
                    value={memberGender}
                    onChange={(e) => setMemberGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Member Contact Phone (Optional)</label>
                <input
                  type="tel"
                  maxLength="15"
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  placeholder="Optional phone number"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">ID Proof Type</label>
                  <select
                    value={memberIdProofType}
                    onChange={(e) => setMemberIdProofType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    {ID_PROOF_CHOICES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">ID Proof Number</label>
                  <input
                    type="text"
                    value={memberIdProofNumber}
                    onChange={(e) => setMemberIdProofNumber(e.target.value)}
                    placeholder="Optional ID number"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">ID Front</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setMemberFrontImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[10px] file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-slate-800 file:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">ID Back</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setMemberBackImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[10px] file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-slate-800 file:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setMemberPhotoImg(e.target.files[0])}
                    className="w-full text-slate-400 text-[10px] file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-slate-800 file:text-slate-200"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddMemberModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* GUEST DETAILS & MEMBERS MODAL                            */}
      {/* ======================================================== */}
      {showDetailsModal && viewingGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#0c101c] rounded-2xl border border-slate-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center border border-blue-500/20 text-base">
                  {viewingGuest.name?.charAt(0) || 'G'}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <span>{viewingGuest.name}</span>
                    {viewingGuest.is_regular && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Regular Guest
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Checked in at {viewingGuest.hotel_name || 'Hotel'} • {viewingGuest.created_at}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs mb-4">
              <div>
                <span className="text-slate-500 block text-[11px]">Contact Phone</span>
                <span className="font-mono text-slate-200 font-semibold">{viewingGuest.phone}</span>
                {viewingGuest.otp_verified && (
                  <span className="text-[10px] text-emerald-400 block font-semibold">✓ OTP Verified</span>
                )}
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Email Address</span>
                <span className="text-slate-200">{viewingGuest.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Demographics</span>
                <span className="text-slate-200">
                  {viewingGuest.gender || 'N/A'}{viewingGuest.age ? `, ${viewingGuest.age} yrs` : ''}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">ID Proof</span>
                <span className="font-semibold text-slate-200 uppercase">
                  {viewingGuest.id_proof_type_label || viewingGuest.id_proof_type}
                </span>
                <span className="font-mono text-slate-400 block text-[11px]">{viewingGuest.id_proof_number}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Vehicle Details</span>
                {viewingGuest.is_vehicle ? (
                  <span className="text-indigo-400 font-semibold uppercase font-mono">
                    {viewingGuest.vehicle_type} - {viewingGuest.vehicle_number || 'N/A'}
                  </span>
                ) : (
                  <span className="text-slate-400">No Vehicle</span>
                )}
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Hotel Property</span>
                <span className="text-slate-200 font-semibold">{viewingGuest.hotel_name || 'N/A'}</span>
              </div>
            </div>

            {/* Members Section */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>Accompanying Members ({viewingGuest.members?.length || 0})</span>
                </h4>
                <button
                  onClick={() => openAddMemberFor(viewingGuest)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              </div>

              {!viewingGuest.members || viewingGuest.members.length === 0 ? (
                <div className="p-4 text-center rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-500">
                  No family or party members added under this guest yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {viewingGuest.members.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{m.name}</span>
                          <span className="text-[10px] text-slate-400">
                            ({m.gender || 'N/A'}{m.age ? `, ${m.age} yrs` : ''})
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] mt-0.5">
                          {m.phone && <span className="mr-3">Phone: {m.phone}</span>}
                          {m.id_proof_number && (
                            <span>
                              {m.id_proof_type_label || m.id_proof_type}: {m.id_proof_number}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800 mt-5">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

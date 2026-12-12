import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  AlertCircle,
  CheckCircle2,
  X,
  MapPin,
  Layers,
  DoorOpen,
  Phone,
  Mail,
} from 'lucide-react';

export default function SuperHotelsView() {
  const [hotels, setHotels] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteConfirmHotel, setDeleteConfirmHotel] = useState(null);

  // Selected hotel for edit or assign
  const [selectedHotel, setSelectedHotel] = useState(null);

  // Form states for Create / Edit
  const [hotelForm, setHotelForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    no_of_floors: 3,
    contact_email: '',
    contact_phone: '',
    owner_id: '',
  });

  // Assign form state
  const [selectedAdminId, setSelectedAdminId] = useState('');

  useEffect(() => {
    loadData();
  }, [search]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [hotelsRes, adminsRes] = await Promise.all([
        api.superAdmin.getHotels(search),
        api.superAdmin.getHotelAdmins(),
      ]);

      if (hotelsRes.success) {
        setHotels(hotelsRes.data || []);
      }
      if (adminsRes.success) {
        setAdmins(adminsRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setHotelForm({
      name: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      no_of_floors: 3,
      contact_email: '',
      contact_phone: '',
      owner_id: '',
    });
    setCreateModalOpen(true);
  };

  const handleCreateHotel = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...hotelForm,
        owner_id: hotelForm.owner_id ? hotelForm.owner_id : null,
      };
      const res = await api.superAdmin.createHotel(payload);
      if (res.success) {
        setSuccess('Hotel created successfully with auto-generated floors!');
        setCreateModalOpen(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to create hotel');
    }
  };

  const handleOpenEdit = (hotel) => {
    setSelectedHotel(hotel);
    setHotelForm({
      name: hotel.name || '',
      address: hotel.address || '',
      city: hotel.city || '',
      state: hotel.state || '',
      country: hotel.country || 'India',
      pincode: hotel.pincode || '',
      contact_email: hotel.contact_email || '',
      contact_phone: hotel.contact_phone || '',
      owner_id: hotel.owner?.id || '',
    });
    setEditModalOpen(true);
  };

  const handleUpdateHotel = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.updateHotel(selectedHotel.id, hotelForm);
      if (res.success) {
        setSuccess('Hotel updated successfully!');
        setEditModalOpen(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update hotel');
    }
  };

  const handleOpenAssign = (hotel) => {
    setSelectedHotel(hotel);
    setSelectedAdminId(hotel.owner?.id || '');
    setAssignModalOpen(true);
  };

  const handleAssignAdmin = async (adminId) => {
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.assignHotel(selectedHotel.id, adminId || null);
      if (res.success) {
        setSuccess(res.message || 'Hotel owner updated successfully!');
        setAssignModalOpen(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to assign hotel admin');
    }
  };

  const handleDeleteHotel = async () => {
    if (!deleteConfirmHotel) return;
    try {
      const res = await api.superAdmin.deleteHotel(deleteConfirmHotel.id);
      if (res.success) {
        setSuccess('Hotel deactivated successfully!');
        setDeleteConfirmHotel(null);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete hotel');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Hotels & Properties</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage all registered properties, floors, and assigned hotel administrators</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Hotel</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by hotel name, city, or owner..."
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121620] border border-slate-800 text-slate-200 text-xs placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Hotels Table */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Hotel Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Floors / Rooms</th>
                <th className="py-3 px-4">Assigned Hotel Admin</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">
                    Loading hotels...
                  </td>
                </tr>
              ) : hotels.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500">
                    No hotels found. Click "Create Hotel" to add one.
                  </td>
                </tr>
              ) : (
                hotels.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{h.name}</div>
                        <div className="text-[11px] font-normal text-slate-500">{h.address}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{h.city}{h.state ? `, ${h.state}` : ''}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="flex items-center gap-1 text-slate-400">
                          <Layers className="w-3 h-3 text-slate-500" />
                          {h.no_of_floors} Floors
                        </span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <DoorOpen className="w-3 h-3 text-slate-500" />
                          {h.rooms_count || 0} Rooms
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {h.owner ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px]">
                          <UserCheck className="w-3 h-3" />
                          <span>{h.owner.full_name}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]">
                          <UserX className="w-3 h-3" />
                          <span>Unassigned</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenAssign(h)}
                          title="Assign or Change Hotel Admin"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(h)}
                          title="Edit Hotel Details"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-300" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmHotel(h)}
                          title="Deactivate Hotel"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE HOTEL MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-500" />
                <span>Create New Hotel</span>
              </h2>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateHotel} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hotel Name *</label>
                <input
                  type="text"
                  required
                  value={hotelForm.name}
                  onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                  placeholder="Grand Horizon Hotel"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Assign Hotel Admin (Owner) - Optional</label>
                <select
                  value={hotelForm.owner_id}
                  onChange={(e) => setHotelForm({ ...hotelForm, owner_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">No Hotel Admin (Assign Later)</option>
                  {admins.map((admin) => (
                    <option key={admin.id} value={admin.id}>
                      {admin.full_name} ({admin.email}) - {admin.plan ? admin.plan.name : 'No Active Plan'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={hotelForm.city}
                    onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                    placeholder="Mumbai"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Number of Floors *</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={hotelForm.no_of_floors}
                    onChange={(e) => setHotelForm({ ...hotelForm, no_of_floors: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Address *</label>
                <textarea
                  rows="2"
                  required
                  value={hotelForm.address}
                  onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                  placeholder="Plot 42, Marine Drive"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={hotelForm.contact_email}
                    onChange={(e) => setHotelForm({ ...hotelForm, contact_email: e.target.value })}
                    placeholder="contact@grandhorizon.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={hotelForm.contact_phone}
                    onChange={(e) => setHotelForm({ ...hotelForm, contact_phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/20"
                >
                  Create Hotel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT HOTEL MODAL */}
      {editModalOpen && selectedHotel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-blue-500" />
                <span>Edit Hotel Details</span>
              </h2>
              <button onClick={() => setEditModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateHotel} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hotel Name *</label>
                <input
                  type="text"
                  required
                  value={hotelForm.name}
                  onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={hotelForm.city}
                    onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">State</label>
                  <input
                    type="text"
                    value={hotelForm.state}
                    onChange={(e) => setHotelForm({ ...hotelForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Address *</label>
                <textarea
                  rows="2"
                  required
                  value={hotelForm.address}
                  onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN / CHANGE / UNLINK HOTEL ADMIN MODAL */}
      {assignModalOpen && selectedHotel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-500" />
                <span>Link Hotel Admin</span>
              </h2>
              <button onClick={() => setAssignModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="font-semibold text-white">{selectedHotel.name}</div>
                <div className="text-slate-400 text-[11px] mt-0.5">{selectedHotel.city} &bull; {selectedHotel.no_of_floors} Floors</div>
                <div className="mt-2 text-slate-300">
                  Current Owner: <span className="font-semibold text-blue-400">{selectedHotel.owner?.full_name || 'None (Unassigned)'}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Select New Hotel Admin</label>
                <select
                  value={selectedAdminId}
                  onChange={(e) => setSelectedAdminId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Choose Hotel Admin --</option>
                  {admins.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.full_name} ({a.email}) - Limit: {a.plan ? `${a.hotels_count || 0}/${a.plan.no_of_buildings} Hotels` : 'No Plan'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => handleAssignAdmin(null)}
                  className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 font-medium"
                >
                  Unlink Current Owner
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAssignModalOpen(false)}
                    className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!selectedAdminId}
                    onClick={() => handleAssignAdmin(selectedAdminId)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold"
                  >
                    Assign Owner
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmHotel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Deactivate Hotel?</h3>
              <p className="text-slate-400 mt-1">
                Are you sure you want to deactivate <span className="text-white font-semibold">{deleteConfirmHotel.name}</span>?
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmHotel(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteHotel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold"
              >
                Yes, Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

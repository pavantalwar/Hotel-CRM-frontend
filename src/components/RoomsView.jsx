import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { BedDouble, Plus, Filter, Trash2, Edit3, CheckCircle2, AlertCircle, Sparkles, Building2, Layers } from 'lucide-react';

const STATUS_COLORS = {
  vacant: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  occupied: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  cleaning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  maintenance: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  reserved: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
};

export default function RoomsView({ initialHotel = null, initialFloorId = null }) {
  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(initialHotel?.id || '');
  const [floorsForHotel, setFloorsForHotel] = useState([]);
  const [selectedFloorId, setSelectedFloorId] = useState(initialFloorId || '');
  const [statusFilter, setStatusFilter] = useState('');

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalHotelId, setModalHotelId] = useState(initialHotel?.id || '');
  const [modalFloors, setModalFloors] = useState([]);
  const [modalFloorId, setModalFloorId] = useState('');
  const [modalRoomNumber, setModalRoomNumber] = useState('');
  const [modalPrice, setModalPrice] = useState('3500');
  const [modalIsAc, setModalIsAc] = useState(true);
  const [modalStatus, setModalStatus] = useState('vacant');
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Edit Modal
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedHotelId) {
      loadFloorsForFilter(selectedHotelId);
    } else {
      setFloorsForHotel([]);
      setSelectedFloorId('');
    }
  }, [selectedHotelId]);

  useEffect(() => {
    fetchRooms();
  }, [selectedHotelId, selectedFloorId, statusFilter]);

  // When modal hotel changes, fetch floors ONLY for that hotel
  useEffect(() => {
    if (modalHotelId) {
      loadModalFloors(modalHotelId);
    } else {
      setModalFloors([]);
      setModalFloorId('');
    }
  }, [modalHotelId]);

  const loadInitialData = async () => {
    try {
      const res = await api.hotels.list();
      if (res.success && res.data) {
        const hotelList = res.data.hotels || res.data || [];
        setHotels(hotelList);
        if (!selectedHotelId && hotelList.length > 0) {
          setSelectedHotelId(hotelList[0].id);
          setModalHotelId(hotelList[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadFloorsForFilter = async (hotelId) => {
    try {
      const res = await api.hotels.getFloors(hotelId);
      if (res.success && res.data) {
        setFloorsForHotel(res.data.floors || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadModalFloors = async (hotelId) => {
    try {
      const res = await api.hotels.getFloors(hotelId);
      if (res.success && res.data) {
        const fList = res.data.floors || [];
        setModalFloors(fList);
        if (fList.length > 0) {
          setModalFloorId(fList[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedHotelId) params.hotel_id = selectedHotelId;
      if (selectedFloorId) params.floor_id = selectedFloorId;
      if (statusFilter) params.status = statusFilter;

      const res = await api.rooms.list(params);
      if (res.success && res.data) {
        setRooms(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch rooms.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!modalFloorId) {
      setError('Please select a floor.');
      return;
    }
    setModalSubmitting(true);
    setError('');
    try {
      await api.rooms.create({
        hotel_id: modalHotelId,
        floor_id: modalFloorId,
        room_number: modalRoomNumber,
        price: parseInt(modalPrice) || 0,
        is_ac: modalIsAc,
        status: modalStatus,
      });

      setSuccessMsg(`Room #${modalRoomNumber} created successfully!`);
      setShowAddModal(false);
      setModalRoomNumber('');
      fetchRooms();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to create room.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    if (!editingRoom) return;
    setModalSubmitting(true);
    try {
      await api.rooms.update(editingRoom.id, {
        room_number: editingRoom.room_number,
        price: parseInt(editingRoom.price) || 0,
        status: editingRoom.status,
        is_ac: editingRoom.is_ac,
      });
      setSuccessMsg(`Room #${editingRoom.room_number} updated.`);
      setEditingRoom(null);
      fetchRooms();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update room.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteRoom = async (roomId, roomNum) => {
    if (!window.confirm(`Are you sure you want to delete Room #${roomNum}?`)) return;
    try {
      await api.rooms.delete(roomId);
      setSuccessMsg(`Room #${roomNum} deleted.`);
      fetchRooms();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to delete room.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Room Inventory & Management</h2>
          <p className="text-xs text-slate-400 mt-1">
            Assign rooms to specific floors of your hotels with real-time status tracking.
          </p>
        </div>

        <button
          onClick={() => {
            setShowAddModal(true);
            if (selectedHotelId) setModalHotelId(selectedHotelId);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-lg shadow-indigo-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Room</span>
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

      {/* Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Hotel Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Filter by Hotel
          </label>
          <select
            value={selectedHotelId}
            onChange={(e) => {
              setSelectedHotelId(e.target.value);
              setSelectedFloorId('');
            }}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Hotels</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.city})
              </option>
            ))}
          </select>
        </div>

        {/* Floor Filter (Linked strictly to selected Hotel!) */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Filter by Floor
          </label>
          <select
            value={selectedFloorId}
            disabled={!selectedHotelId}
            onChange={(e) => setSelectedFloorId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          >
            <option value="">{selectedHotelId ? 'All Floors' : 'Select a Hotel first'}</option>
            {floorsForHotel.map((f) => (
              <option key={f.id} value={f.id}>
                Floor {f.floor_number}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Room Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="vacant">Vacant</option>
            <option value="occupied">Occupied</option>
            <option value="cleaning">Cleaning</option>
            <option value="maintenance">Maintenance</option>
            <option value="reserved">Reserved</option>
          </select>
        </div>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-2" />
          Loading room inventory...
        </div>
      ) : rooms.length === 0 ? (
        <div className="p-12 text-center glass-panel rounded-2xl border-slate-800">
          <BedDouble className="w-12 h-12 text-slate-600 mx-auto mb-2" />
          <h4 className="font-bold text-slate-300">No Rooms Found</h4>
          <p className="text-xs text-slate-500 mt-1">
            Select a hotel and floor, then click "Add New Room" to add rooms.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {rooms.map((room) => {
            const statusClass = STATUS_COLORS[room.status] || STATUS_COLORS.vacant;
            return (
              <div
                key={room.id}
                className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-extrabold text-white">Room #{room.room_number}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusClass}`}>
                      {room.status}
                    </span>
                  </div>

                  <p className="text-xs text-indigo-400 font-medium truncate">{room.hotel_name}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <Layers className="w-3 h-3 text-slate-500" /> Floor {room.floor_number}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Nightly Rate</span>
                      <span className="font-bold text-slate-200">₹{room.price}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${room.is_ac ? 'bg-indigo-500/10 text-indigo-300' : 'bg-slate-800 text-slate-400'}`}>
                      {room.is_ac ? 'AC' : 'Non-AC'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setEditingRoom({ ...room })}
                    className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                    title="Edit Room"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteRoom(room.id, room.room_number)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Delete Room"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD ROOM MODAL (Floors dropdown strictly scoped to selected Hotel!) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md glass-panel rounded-2xl border border-slate-700 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-indigo-400" />
                Add New Room to Hotel
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="mt-4 space-y-3.5">
              {/* Step 1: Select Hotel */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  1. Select Hotel <span className="text-rose-400">*</span>
                </label>
                <select
                  required
                  value={modalHotelId}
                  onChange={(e) => setModalHotelId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Select Hotel</option>
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Select Floor (Strictly populated only for selected hotel!) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  2. Select Floor <span className="text-rose-400">*</span>
                </label>
                <select
                  required
                  value={modalFloorId}
                  onChange={(e) => setModalFloorId(e.target.value)}
                  disabled={!modalHotelId || modalFloors.length === 0}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                >
                  {modalFloors.length === 0 ? (
                    <option value="">No floors found for this hotel</option>
                  ) : (
                    modalFloors.map((f) => (
                      <option key={f.id} value={f.id}>
                        Floor {f.floor_number}
                      </option>
                    ))
                  )}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">
                  * Only floors linked to the selected hotel appear in this dropdown.
                </p>
              </div>

              {/* Room Number & Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Room Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 101"
                    value={modalRoomNumber}
                    onChange={(e) => setModalRoomNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Price / Night (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={modalPrice}
                    onChange={(e) => setModalPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Status & AC Toggle */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="vacant">Vacant</option>
                    <option value="occupied">Occupied</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="reserved">Reserved</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                    <input
                      type="checkbox"
                      checked={modalIsAc}
                      onChange={(e) => setModalIsAc(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700"
                    />
                    Air Conditioned (AC)
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting || !modalFloorId}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50"
                >
                  {modalSubmitting ? 'Saving Room...' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROOM MODAL */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm glass-panel rounded-2xl border border-slate-700 shadow-2xl p-6">
            <h3 className="font-bold text-white text-base mb-3">Edit Room #{editingRoom.room_number}</h3>

            <form onSubmit={handleUpdateRoom} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Room Number</label>
                <input
                  type="text"
                  value={editingRoom.room_number}
                  onChange={(e) => setEditingRoom({ ...editingRoom, room_number: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Price / Night (₹)</label>
                <input
                  type="number"
                  value={editingRoom.price}
                  onChange={(e) => setEditingRoom({ ...editingRoom, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Status</label>
                <select
                  value={editingRoom.status}
                  onChange={(e) => setEditingRoom({ ...editingRoom, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs"
                >
                  <option value="vacant">Vacant</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editAc"
                  checked={editingRoom.is_ac}
                  onChange={(e) => setEditingRoom({ ...editingRoom, is_ac: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                />
                <label htmlFor="editAc" className="text-xs font-semibold text-slate-300">
                  Air Conditioned (AC)
                </label>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

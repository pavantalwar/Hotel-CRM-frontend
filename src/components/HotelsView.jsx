import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Building2, Layers, BedDouble, MapPin, ArrowRight, Sparkles, AlertCircle, ChevronLeft } from 'lucide-react';

export default function HotelsView({ onSelectHotelForRooms, onOpenPlans }) {
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requiresPlan, setRequiresPlan] = useState(false);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    setLoading(true);
    setError('');
    setRequiresPlan(false);
    try {
      const res = await api.hotels.list();
      if (res.success && res.data) {
        setHotels(res.data.hotels || res.data || []);
      }
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('subscription') || msg.toLowerCase().includes('plan')) {
        setRequiresPlan(true);
      }
      setError(msg || 'Failed to load hotels.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnterHotel = async (hotel) => {
    setSelectedHotel(hotel);
    setFloors([]);
    try {
      const res = await api.hotels.getFloors(hotel.id);
      if (res.success && res.data) {
        setFloors(res.data.floors || []);
      }
    } catch (err) {
      console.error('Failed to load hotel floors:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-400">
        <div className="w-10 h-10 border-3 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-sm">Loading your luxury hotel properties...</p>
      </div>
    );
  }

  if (requiresPlan) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 glass-panel rounded-2xl text-center border-amber-500/30">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 text-amber-400">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white">Subscription Plan Required</h3>
        <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
          To enter the platform, access your hotels, and manage floors and rooms, you need an active subscription plan.
        </p>
        <button
          onClick={onOpenPlans}
          className="mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-900 bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-500/20 transition-all"
        >
          View Plans & Subscribe via Razorpay
        </button>
      </div>
    );
  }

  // Selected Hotel Detailed View
  if (selectedHotel) {
    return (
      <div className="space-y-6">
        {/* Back Button & Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedHotel(null)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Hotels Directory
          </button>

          <button
            onClick={() => onSelectHotelForRooms(selectedHotel)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all"
          >
            <BedDouble className="w-4 h-4" />
            Manage / Add Rooms in {selectedHotel.name}
          </button>
        </div>

        {/* Hotel Banner */}
        <div className="glass-panel p-6 rounded-2xl border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/20">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedHotel.name}</h2>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    {selectedHotel.address}, {selectedHotel.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <div className="text-center sm:text-right">
                <p className="text-xs text-slate-400">Total Floors</p>
                <p className="text-xl font-bold text-white">{selectedHotel.no_of_floors}</p>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-xs text-slate-400">Total Rooms</p>
                <p className="text-xl font-bold text-indigo-400">{selectedHotel.rooms_count || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floors Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Hotel Floors Overview</h3>
              <p className="text-xs text-slate-400">
                All floors belonging to <span className="text-indigo-400 font-semibold">{selectedHotel.name}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {floors.map((floor) => (
              <div
                key={floor.id}
                className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 flex items-center justify-center font-bold text-indigo-400 border border-slate-700/60">
                    #{floor.floor_number}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active Floor
                  </span>
                </div>

                <h4 className="font-bold text-white text-base">Floor {floor.floor_number}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Rooms on this floor: <span className="font-bold text-slate-200">{floor.total_rooms || 0}</span>
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">ID: {floor.id.slice(0, 8)}...</span>
                  <button
                    onClick={() => onSelectHotelForRooms(selectedHotel, floor.id)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-all"
                  >
                    View Rooms <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default Hotel Directory List
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Your Hotel Properties</h2>
          <p className="text-xs text-slate-400 mt-1">
            Properties assigned to your account. Click on any hotel to view its floors and rooms.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {hotels.length === 0 ? (
        <div className="p-12 text-center glass-panel rounded-2xl border-slate-800">
          <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-300">No Hotels Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Hotels are created and linked to your account by the Super Administrator based on your active plan.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-indigo-500/40 transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-tr from-indigo-600/30 to-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {hotel.no_of_floors} Floors
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                  {hotel.name}
                </h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{hotel.city}, {hotel.address}</span>
                </p>

                <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Floors</span>
                    <span className="font-bold text-slate-200">{hotel.floors_count || hotel.no_of_floors}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Rooms Active</span>
                    <span className="font-bold text-slate-200">{hotel.rooms_count || 0}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleEnterHotel(hotel)}
                className="mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-indigo-600 text-slate-200 hover:text-white transition-all flex items-center justify-center gap-1.5 border border-slate-700/60 hover:border-indigo-500"
              >
                <span>Enter Hotel & View Floors</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Building2,
  MapPin,
  Calendar,
  Users,
  Search,
  Sparkles,
  Star,
  Wifi,
  Wind,
  Coffee,
  Car,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Layers,
} from 'lucide-react';

export default function GuestHotelsView({
  onSelectHotel,
  searchDates,
  onUpdateSearchDates,
}) {
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => {
    fetchHotels();
  }, [selectedCity]);

  const fetchHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedCity) params.city = selectedCity;
      if (searchKeyword) params.search = searchKeyword;

      const res = await api.guest.getHotels(params);
      if (res.success && res.data) {
        setHotels(res.data.hotels || []);
        if (res.data.available_cities) {
          setCities(res.data.available_cities);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load hotels.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHotels();
  };

  return (
    <div className="space-y-8">
      {/* ======================================================== */}
      {/* HERO SECTION                                             */}
      {/* ======================================================== */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#111827] via-[#0f172a] to-[#1e1b4b] border border-slate-800 p-6 sm:p-10 lg:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Direct Guest Reservation Engine</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Discover Exceptional Stays & Luxury Escapes
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Reserve premium rooms with guaranteed instant confirmation. Choose between convenient online Razorpay checkout or pay when you arrive at the property.
          </p>
        </div>

        {/* Floating Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative z-10 mt-8 p-3 sm:p-4 bg-[#0a0f1d]/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {/* Destination / Search */}
          <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search hotel or location..."
              className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          {/* City Filter */}
          <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl">
            <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-slate-900 text-white">All Destinations</option>
              {cities.map((city) => (
                <option key={city} value={city} className="bg-slate-900 text-white">
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Picker (From & To) */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl">
            <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="flex items-center gap-1.5 w-full text-xs text-slate-200">
              <input
                type="date"
                value={searchDates.checkIn}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) =>
                  onUpdateSearchDates({ ...searchDates, checkIn: e.target.value })
                }
                className="bg-transparent text-[11px] text-white focus:outline-none"
                title="Check In Date"
              />
              <span className="text-slate-500">&rarr;</span>
              <input
                type="date"
                value={searchDates.checkOut}
                min={searchDates.checkIn || new Date().toISOString().split('T')[0]}
                onChange={(e) =>
                  onUpdateSearchDates({ ...searchDates, checkOut: e.target.value })
                }
                className="bg-transparent text-[11px] text-white focus:outline-none"
                title="Check Out Date"
              />
            </div>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Availability</span>
          </button>
        </form>
      </div>

      {/* ======================================================== */}
      {/* HOTEL PROPERTIES LIST                                    */}
      {/* ======================================================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Featured Properties & Resorts
            </h2>
            <p className="text-xs text-slate-400">
              {hotels.length} verified {hotels.length === 1 ? 'property' : 'properties'} available for reservation
            </p>
          </div>

          {/* Quick city pills */}
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <button
              onClick={() => setSelectedCity('')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                selectedCity === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All
            </button>
            {cities.slice(0, 4).map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCity(c)}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  selectedCity === c
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="py-20 text-center text-slate-400">
            <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-semibold">Finding available hotel destinations...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && hotels.length === 0 && (
          <div className="py-16 text-center rounded-2xl bg-slate-900/40 border border-slate-800/80 p-8">
            <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-200">No Hotels Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search criteria or selecting a different city.
            </p>
          </div>
        )}

        {/* Hotels Grid */}
        {!loading && hotels.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="group relative rounded-3xl bg-[#0e1424] border border-slate-800/90 hover:border-slate-700/80 overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Image Banner / Aesthetic Header */}
                <div className="relative h-44 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 p-5 flex flex-col justify-between overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-600/10 via-transparent to-transparent pointer-events-none" />

                  <div className="flex items-center justify-between z-10">
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{hotel.city}</span>
                    </span>

                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                      <Star className="w-3 h-3 fill-emerald-400" />
                      <span>{hotel.rating || 4.9}</span>
                    </span>
                  </div>

                  <div className="z-10">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 backdrop-blur-md flex items-center justify-center text-blue-400 mb-2">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-blue-400 transition-colors">
                      {hotel.name}
                    </h3>
                  </div>
                </div>

                {/* Hotel Content */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-400 line-clamp-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>{hotel.address || `${hotel.city}, ${hotel.state}`}</span>
                    </p>

                    {/* Stats pills */}
                    <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                      <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5">
                        <Layers className="w-3 h-3 text-slate-500" />
                        <span>{hotel.no_of_floors} Floors</span>
                      </div>
                      <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        <span>{hotel.total_rooms} Rooms</span>
                      </div>
                    </div>

                    {/* Amenities tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {hotel.amenities?.slice(0, 3).map((amenity, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-slate-900/80 border border-slate-800/80 text-[10px] text-slate-400"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                        Starting From
                      </div>
                      <div className="text-lg font-extrabold text-white">
                        &#8377;{Number(hotel.starting_price).toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-slate-400"> /night</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectHotel(hotel)}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 flex items-center gap-1.5 group-hover:scale-105 transition-all cursor-pointer"
                    >
                      <span>View & Book</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  AlertCircle,
  CheckCircle2,
  X,
  Mail,
  Phone,
  Briefcase,
  ShieldCheck,
  Building2,
  Check,
} from 'lucide-react';

export default function SuperHotelAdminsView() {
  const [admins, setAdmins] = useState([]);
  const [planDurations, setPlanDurations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalAdmin, setViewModalAdmin] = useState(null);
  const [deleteConfirmAdmin, setDeleteConfirmAdmin] = useState(null);

  // Form states
  const [adminForm, setAdminForm] = useState({
    full_name: '',
    email: '',
    password: '',
    mobile: '',
    gender: 'male',
    business_name: '',
    gst_number: '',
    address: '',
    state: '',
    pincode: '',
    plan_duration_id: '',
    is_active: true,
  });

  const [selectedAdminId, setSelectedAdminId] = useState(null);

  useEffect(() => {
    loadData();
  }, [search]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [adminsRes, plansRes] = await Promise.all([
        api.superAdmin.getHotelAdmins(search),
        api.superAdmin.getPlanDurations(),
      ]);

      if (adminsRes.success) {
        setAdmins(adminsRes.data || []);
      }
      if (plansRes.success) {
        setPlanDurations(plansRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load hotel admins');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setAdminForm({
      full_name: '',
      email: '',
      password: '',
      mobile: '',
      gender: 'male',
      business_name: '',
      gst_number: '',
      address: '',
      state: '',
      pincode: '',
      plan_duration_id: '',
      is_active: true,
    });
    setCreateModalOpen(true);
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...adminForm,
        plan_duration_id: adminForm.plan_duration_id || null,
        gst_number: adminForm.gst_number ? adminForm.gst_number.trim() : null,
        mobile: adminForm.mobile ? adminForm.mobile.trim() : null,
        business_name: adminForm.business_name ? adminForm.business_name.trim() : null,
        address: adminForm.address ? adminForm.address.trim() : null,
        state: adminForm.state ? adminForm.state.trim() : null,
        pincode: adminForm.pincode ? adminForm.pincode.trim() : null,
      };
      const res = await api.superAdmin.createHotelAdmin(payload);
      if (res.success) {
        setSuccess('Hotel admin created successfully!');
        setCreateModalOpen(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to create hotel admin');
    }
  };

  const handleOpenEdit = (admin) => {
    setSelectedAdminId(admin.id);
    setAdminForm({
      full_name: admin.full_name || '',
      email: admin.email || '',
      mobile: admin.mobile || '',
      gender: admin.gender || 'male',
      business_name: admin.business_name || '',
      gst_number: admin.gst_number || '',
      address: admin.address || '',
      state: admin.state || '',
      pincode: admin.pincode || '',
      plan_duration_id: admin.plan?.id || '',
      is_active: admin.is_active ?? true,
    });
    setEditModalOpen(true);
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...adminForm,
        plan_duration_id: adminForm.plan_duration_id || null,
        gst_number: adminForm.gst_number ? adminForm.gst_number.trim() : null,
        mobile: adminForm.mobile ? adminForm.mobile.trim() : null,
        business_name: adminForm.business_name ? adminForm.business_name.trim() : null,
        address: adminForm.address ? adminForm.address.trim() : null,
        state: adminForm.state ? adminForm.state.trim() : null,
        pincode: adminForm.pincode ? adminForm.pincode.trim() : null,
      };
      const res = await api.superAdmin.updateHotelAdmin(selectedAdminId, payload);
      if (res.success) {
        setSuccess('Hotel admin updated successfully!');
        setEditModalOpen(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update hotel admin');
    }
  };

  const handleOpenView = async (admin) => {
    try {
      const res = await api.superAdmin.getHotelAdmin(admin.id);
      if (res.success && res.data) {
        setViewModalAdmin(res.data);
      } else {
        setViewModalAdmin(admin);
      }
    } catch {
      setViewModalAdmin(admin);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!deleteConfirmAdmin) return;
    try {
      const res = await api.superAdmin.deleteHotelAdmin(deleteConfirmAdmin.id);
      if (res.success) {
        setSuccess('Hotel admin deactivated successfully!');
        setDeleteConfirmAdmin(null);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete hotel admin');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Hotel Admins (Clients)</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage hotel owners, business verification, and active subscription plans</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Hotel Admin</span>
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

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by admin name, email, mobile, or business..."
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121620] border border-slate-800 text-slate-200 text-xs placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Admins Table */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Hotel Admin</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Business / GST</th>
                <th className="py-3 px-4">Assigned Plan</th>
                <th className="py-3 px-4">Hotels</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    Loading hotel admins...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    No hotel admins found. Click "Create Hotel Admin" to add one.
                  </td>
                </tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xs">
                          {a.full_name?.charAt(0) || 'A'}
                        </div>
                        <div>
                          <div>{a.full_name}</div>
                          <div className="text-[11px] font-normal text-slate-500 capitalize">{a.gender}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5 text-[11px]">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Mail className="w-3 h-3 text-slate-500" />
                          <span>{a.email}</span>
                        </div>
                        {a.mobile && (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3 h-3 text-slate-500" />
                            <span>{a.mobile}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-[11px]">
                        <div className="text-slate-200 font-medium">{a.business_name || 'Individual'}</div>
                        {a.gst_number && <div className="text-slate-500 font-mono text-[10px]">GST: {a.gst_number}</div>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {a.plan ? (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px]">
                          <span>{a.plan.name}</span>
                          <span className="text-[10px] text-blue-400">({a.plan.no_of_buildings} max)</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px]">No Plan</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        {a.hotels_count || 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {a.is_active ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-medium">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenView(a)}
                          title="View Details"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-400" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(a)}
                          title="Edit Hotel Admin"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-300" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmAdmin(a)}
                          title="Deactivate Hotel Admin"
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

      {/* CREATE HOTEL ADMIN MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span>Create New Hotel Admin</span>
              </h2>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={adminForm.full_name}
                    onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                    placeholder="Rajesh Kumar"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Gender *</label>
                  <select
                    value={adminForm.gender}
                    onChange={(e) => setAdminForm({ ...adminForm, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="others">Others</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                    placeholder="rajesh@hotelgroup.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={adminForm.password}
                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={adminForm.mobile}
                    onChange={(e) => setAdminForm({ ...adminForm, mobile: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Subscription Plan Duration</label>
                  <select
                    value={adminForm.plan_duration_id}
                    onChange={(e) => setAdminForm({ ...adminForm, plan_duration_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">No Plan (Assign Later)</option>
                    {planDurations.map((pd) => (
                      <option key={pd.id} value={pd.id}>
                        {pd.plan_name} - {pd.duration_label} (₹{pd.price}, {pd.no_of_buildings} Hotels)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Business Name</label>
                  <input
                    type="text"
                    value={adminForm.business_name}
                    onChange={(e) => setAdminForm({ ...adminForm, business_name: e.target.value })}
                    placeholder="Taj Hospitality Group"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">GST Number</label>
                  <input
                    type="text"
                    value={adminForm.gst_number}
                    onChange={(e) => setAdminForm({ ...adminForm, gst_number: e.target.value })}
                    placeholder="22AAAAA0000A1Z5"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Address</label>
                <input
                  type="text"
                  value={adminForm.address}
                  onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
                  placeholder="Street Address, City"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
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
                  Create Hotel Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT HOTEL ADMIN MODAL */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-blue-500" />
                <span>Edit Hotel Admin</span>
              </h2>
              <button onClick={() => setEditModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateAdmin} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={adminForm.full_name}
                    onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Mobile</label>
                  <input
                    type="text"
                    value={adminForm.mobile}
                    onChange={(e) => setAdminForm({ ...adminForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Business Name</label>
                  <input
                    type="text"
                    value={adminForm.business_name}
                    onChange={(e) => setAdminForm({ ...adminForm, business_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Subscription Plan</label>
                  <select
                    value={adminForm.plan_duration_id}
                    onChange={(e) => setAdminForm({ ...adminForm, plan_duration_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">No Plan</option>
                    {planDurations.map((pd) => (
                      <option key={pd.id} value={pd.id}>
                        {pd.plan_name} - {pd.duration_label} (Limit: {pd.no_of_buildings} Hotels)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Address</label>
                <input
                  type="text"
                  value={adminForm.address}
                  onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="admin_active"
                  checked={adminForm.is_active}
                  onChange={(e) => setAdminForm({ ...adminForm, is_active: e.target.checked })}
                  className="rounded border-slate-700 text-blue-600 focus:ring-0"
                />
                <label htmlFor="admin_active" className="text-slate-300 font-medium">Account is Active</label>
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

      {/* VIEW DETAILS MODAL */}
      {viewModalAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                  {viewModalAdmin.full_name?.charAt(0) || 'A'}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">{viewModalAdmin.full_name}</h3>
                  <span className="text-[11px] text-slate-400">{viewModalAdmin.email}</span>
                </div>
              </div>
              <button onClick={() => setViewModalAdmin(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Mobile:</span>
                <span className="font-medium text-white">{viewModalAdmin.mobile || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Business Name:</span>
                <span className="font-medium text-white">{viewModalAdmin.business_name || 'Individual'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Subscription Plan:</span>
                <span className="font-medium text-blue-400">{viewModalAdmin.plan?.name || 'No Active Plan'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Building Limit:</span>
                <span className="font-medium text-white">{viewModalAdmin.plan?.no_of_buildings ? `${viewModalAdmin.plan.no_of_buildings} Hotels Max` : 'None'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Status:</span>
                <span className={viewModalAdmin.is_active ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                  {viewModalAdmin.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {viewModalAdmin.hotels && viewModalAdmin.hotels.length > 0 && (
              <div className="pt-2">
                <span className="block font-semibold text-slate-300 mb-1.5">Owned Hotels ({viewModalAdmin.hotels.length}):</span>
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {viewModalAdmin.hotels.map((h) => (
                    <div key={h.id} className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                      <span className="font-medium text-white">{h.name}</span>
                      <span className="text-[11px] text-slate-400">{h.city} ({h.no_of_floors} fl)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewModalAdmin(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Deactivate Hotel Admin?</h3>
              <p className="text-slate-400 mt-1">
                Are you sure you want to deactivate <span className="text-white font-semibold">{deleteConfirmAdmin.full_name}</span>?
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmAdmin(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAdmin}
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

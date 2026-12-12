import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  Building,
  Sparkles,
} from 'lucide-react';

export default function SuperPlansView({ initialSubTab = 'durations' }) {
  const [subTab, setSubTab] = useState(initialSubTab); // 'plans' or 'durations'
  const [plans, setPlans] = useState([]);
  const [durations, setDurations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Plan Modals
  const [createPlanModal, setCreatePlanModal] = useState(false);
  const [editPlanModal, setEditPlanModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planForm, setPlanForm] = useState({ name: '', status: 'active' });

  // Duration Modals
  const [createDurationModal, setCreateDurationModal] = useState(false);
  const [editDurationModal, setEditDurationModal] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [durationForm, setDurationForm] = useState({
    plan_id: '',
    duration: 'one_month',
    price: 999,
    no_of_buildings: 2,
    features: 'Multi-hotel management, automated floor generation, staff assignment',
  });

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'plan' | 'duration', item: ... }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansRes, durationsRes] = await Promise.all([
        api.superAdmin.getPlans(),
        api.superAdmin.getPlanDurations(),
      ]);

      if (plansRes.success) {
        setPlans(plansRes.data || []);
      }
      if (durationsRes.success) {
        setDurations(durationsRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load plans data');
    } finally {
      setLoading(false);
    }
  };

  // Base Plan Handlers
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.createPlan(planForm);
      if (res.success) {
        setSuccess('Base plan created successfully!');
        setCreatePlanModal(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to create plan');
    }
  };

  const handleUpdatePlan = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.updatePlan(selectedPlan.id, planForm);
      if (res.success) {
        setSuccess('Base plan updated successfully!');
        setEditPlanModal(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update plan');
    }
  };

  // Duration Handlers
  const handleCreateDuration = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.createPlanDuration(durationForm);
      if (res.success) {
        setSuccess('Plan duration created successfully!');
        setCreateDurationModal(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to create plan duration');
    }
  };

  const handleUpdateDuration = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.superAdmin.updatePlanDuration(selectedDuration.id, durationForm);
      if (res.success) {
        setSuccess('Plan duration updated successfully!');
        setEditDurationModal(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to update plan duration');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'plan') {
        await api.superAdmin.deletePlan(deleteTarget.item.id);
        setSuccess('Base plan deactivated successfully!');
      } else {
        await api.superAdmin.deletePlanDuration(deleteTarget.item.id);
        setSuccess('Plan duration deactivated successfully!');
      }
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Top Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Plans & Subscriptions</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage subscription tiers, pricing, duration intervals, and building allowances</p>
        </div>

        {/* Tab Switcher & Create Button */}
        <div className="flex items-center gap-3">
          <div className="bg-[#121620] border border-slate-800 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setSubTab('durations')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subTab === 'durations' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Subscription Plans
            </button>
            <button
              onClick={() => setSubTab('plans')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subTab === 'plans' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Base Plans
            </button>
          </div>

          <button
            onClick={() => {
              if (subTab === 'plans') {
                setPlanForm({ name: '', status: 'active' });
                setCreatePlanModal(true);
              } else {
                setDurationForm({
                  plan_id: plans.length > 0 ? plans[0].id : '',
                  duration: 'one_month',
                  price: 999,
                  no_of_buildings: 2,
                  features: '',
                });
                setCreateDurationModal(true);
              }
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{subTab === 'plans' ? 'Create Base Plan' : 'Create Plan Duration'}</span>
          </button>
        </div>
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

      {/* SUBTAB 1: PLAN DURATIONS (SUBSCRIPTION PLANS) */}
      {subTab === 'durations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full py-12 text-center text-slate-500 text-xs">
              Loading subscription plans...
            </div>
          ) : durations.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500 text-xs">
              No subscription plans configured yet. Click "Create Plan Duration" to add one.
            </div>
          ) : (
            durations.map((d) => (
              <div
                key={d.id}
                className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-blue-500/30 transition-all shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20">
                        {d.plan_name}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-2">{d.duration_label}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setSelectedDuration(d);
                          setDurationForm({
                            plan_id: d.plan_id,
                            duration: d.duration,
                            price: d.price,
                            no_of_buildings: d.no_of_buildings,
                            features: d.features || '',
                          });
                          setEditDurationModal(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Edit Duration"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ type: 'duration', item: d })}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                        title="Delete Duration"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="my-4">
                    <span className="text-3xl font-extrabold text-white">₹{d.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 ml-1">/ {d.duration_label}</span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300 py-3 border-t border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-emerald-400" />
                      <span>Allows up to <strong className="text-white">{d.no_of_buildings} Hotels</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-blue-400" />
                      <span>Razorpay Auto-Order enabled</span>
                    </div>
                  </div>

                  {d.features && (
                    <p className="mt-3 text-[11px] text-slate-400 line-clamp-3">
                      {d.features}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUBTAB 2: BASE PLANS TABLE */}
      {subTab === 'plans' && (
        <div className="bg-[#121620] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Plan Name</th>
                  <th className="py-3 px-4">Configured Durations</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-slate-500">
                      Loading base plans...
                    </td>
                  </tr>
                ) : plans.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-slate-500">
                      No base plans created. Click "Create Base Plan".
                    </td>
                  </tr>
                ) : (
                  plans.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white text-sm">{p.name}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {p.durations && p.durations.length > 0 ? (
                            p.durations.map((dur) => (
                              <span
                                key={dur.id}
                                className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10px]"
                              >
                                {dur.duration_label} (₹{dur.price})
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-[11px]">No durations configured</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold uppercase">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedPlan(p);
                              setPlanForm({ name: p.name, status: p.status });
                              setEditPlanModal(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Edit Base Plan"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ type: 'plan', item: p })}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                            title="Delete Base Plan"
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
      )}

      {/* CREATE BASE PLAN MODAL */}
      {createPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-sm">Create Base Plan</h3>
              <button onClick={() => setCreatePlanModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreatePlan} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  placeholder="e.g. Enterprise Plan"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreatePlanModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BASE PLAN MODAL */}
      {editPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-sm">Edit Base Plan</h3>
              <button onClick={() => setEditPlanModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleUpdatePlan} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditPlanModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PLAN DURATION MODAL */}
      {createDurationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-sm">Create Plan Duration</h3>
              <button onClick={() => setCreateDurationModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateDuration} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Base Plan *</label>
                <select
                  required
                  value={durationForm.plan_id}
                  onChange={(e) => setDurationForm({ ...durationForm, plan_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Choose Base Plan --</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Duration Cycle *</label>
                  <select
                    value={durationForm.duration}
                    onChange={(e) => setDurationForm({ ...durationForm, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="fifteen_days">15 Days</option>
                    <option value="one_month">1 Month</option>
                    <option value="three_months">3 Months</option>
                    <option value="six_months">6 Months</option>
                    <option value="one_year">1 Year</option>
                    <option value="free_plan">Free Plan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={durationForm.price}
                    onChange={(e) => setDurationForm({ ...durationForm, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Max Buildings / Hotels Allowed *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={durationForm.no_of_buildings}
                  onChange={(e) => setDurationForm({ ...durationForm, no_of_buildings: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Features Description</label>
                <textarea
                  rows="2"
                  value={durationForm.features}
                  onChange={(e) => setDurationForm({ ...durationForm, features: e.target.value })}
                  placeholder="e.g. Analytics dashboard, staff management, 24/7 priority support"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateDurationModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Create Duration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PLAN DURATION MODAL */}
      {editDurationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-sm">Edit Plan Duration</h3>
              <button onClick={() => setEditDurationModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleUpdateDuration} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={durationForm.price}
                    onChange={(e) => setDurationForm({ ...durationForm, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Buildings *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={durationForm.no_of_buildings}
                    onChange={(e) => setDurationForm({ ...durationForm, no_of_buildings: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Features Description</label>
                <textarea
                  rows="2"
                  value={durationForm.features}
                  onChange={(e) => setDurationForm({ ...durationForm, features: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditDurationModal(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#121620] border border-slate-800 rounded-2xl shadow-2xl p-6 text-xs text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Deactivate {deleteTarget.type === 'plan' ? 'Base Plan' : 'Plan Duration'}?</h3>
              <p className="text-slate-400 mt-1">
                Are you sure you want to deactivate <span className="text-white font-semibold">{deleteTarget.item.name || deleteTarget.item.duration_label}</span>?
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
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

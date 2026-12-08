import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  Bell,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Users,
  CreditCard,
  Bed,
  ChevronRight,
  ChevronLeft,
  X,
  Stethoscope,
  Siren,
  Clock,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { UserRole, PortalType } from '../../types';

interface AiSummarySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onNavigatePortal: (portal: PortalType, role?: UserRole) => void;
  activeRole: UserRole;
  activePortal: PortalType;
}

export const AiSummarySidebar: React.FC<AiSummarySidebarProps> = ({
  isOpen,
  onToggle,
  onNavigatePortal,
  activeRole,
  activePortal,
}) => {
  const [activeTab, setActiveTab] = useState<'ai-summary' | 'widgets' | 'notifications'>('ai-summary');

  const patients = db.getPatients();
  const doctors = db.getDoctors();
  const admissions = db.getAdmissions();
  const bills = db.getBills();
  const appointments = db.getAppointments();
  const stretchersAndBays = db.getStretchersAndBays();
  const notifications = db.getNotifications();
  const beds = db.getBeds();

  const occupiedBeds = beds.filter((b) => b.isOccupied).length;
  const totalBeds = beds.length;
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const totalRevenue = bills
    .filter((b) => b.status === 'PAID')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const pendingBillsCount = bills.filter((b) => b.status === 'PENDING').length;
  const emergencyOccupied = stretchersAndBays.filter((b) => b.isOccupied).length;
  const todayAppointments = appointments.filter((a) => a.appointmentDate === '2026-09-22');

  return (
    <>
      {/* Floating Toggle Button (Always visible when sidebar is collapsed) */}
      {!isOpen && (
        <button
          id="btn-open-ai-summary-sidebar"
          onClick={onToggle}
          title="Open AI Clinical Summary & Quick Widgets"
          className="fixed left-0 top-28 z-40 bg-slate-900 text-white hover:bg-slate-800 p-2.5 rounded-r-2xl shadow-xl border-y border-r border-slate-700/60 flex items-center gap-2 group transition-all cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-sky-400 group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span className="text-xs font-bold tracking-tight pr-1 hidden sm:inline">
            AI Summary &amp; Widgets
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-2xs z-40 lg:hidden"
        />
      )}

      {/* Sliding Sidebar Panel */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-50 w-80 sm:w-96 bg-white border-r border-slate-200 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                <span>MediQueue AI Insights</span>
                <span className="text-[10px] bg-sky-500/30 text-sky-200 px-1.5 py-0.2 rounded border border-sky-400/30 font-mono">
                  LIVE
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Hospital Operations Co-Pilot</p>
            </div>
          </div>

          <button
            id="btn-close-ai-sidebar"
            onClick={onToggle}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher: AI Summary / Clickable Widgets / Notifications */}
        <div className="flex items-center bg-slate-100 p-1 border-b border-slate-200 text-xs font-bold">
          <button
            id="btn-sidebar-tab-ai"
            onClick={() => setActiveTab('ai-summary')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'ai-summary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>AI Summary</span>
          </button>

          <button
            id="btn-sidebar-tab-widgets"
            onClick={() => setActiveTab('widgets')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'widgets'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span>Widgets</span>
          </button>

          <button
            id="btn-sidebar-tab-notifications"
            onClick={() => setActiveTab('notifications')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
              activeTab === 'notifications'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5 text-amber-600" />
            <span>Alerts</span>
            {notifications.filter((n) => !n.read).length > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-mono flex items-center justify-center font-bold">
                {notifications.filter((n) => !n.read).length}
              </span>
            )}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* ========================================================================= */}
          {/* TAB 1: AI SUMMARY CO-PILOT */}
          {/* ========================================================================= */}
          {activeTab === 'ai-summary' && (
            <div className="space-y-3 animate-in fade-in">
              {/* Executive Summary Card */}
              <div className="p-3.5 bg-gradient-to-br from-sky-50 to-indigo-50/60 rounded-2xl border border-sky-200/80 space-y-2">
                <div className="flex items-center gap-2 text-sky-950 font-black text-xs">
                  <Bot className="w-4 h-4 text-sky-600" />
                  <span>Shift Synthesis (Clinical &amp; Revenue)</span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  Hospital census is active with <strong>{patients.length} diverse patients</strong> registered. Verified realized revenue is sitting comfortably at <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong> in tens of thousands across surgery, cardiology, and in-patient wards.
                </p>
                <div className="pt-2 border-t border-sky-200/60 flex items-center justify-between text-[10px] text-sky-800 font-semibold">
                  <span>Occupancy: {occupancyPct}%</span>
                  <span>Emergency: {emergencyOccupied} bay(s) active</span>
                </div>
              </div>

              {/* Clickable AI Operational Insights */}
              <div className="space-y-2">
                <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                  AI Actionable Suggestions
                </div>

                <div
                  onClick={() => onNavigatePortal('hospital', 'billing')}
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-purple-300 rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                    <span className="flex items-center gap-1.5 text-purple-700">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Settlement &amp; Insurance Ledgers</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    {pendingBillsCount} pending invoice(s) awaiting payment or TPA claim authorization. Click to review in Billing Desk.
                  </p>
                </div>

                <div
                  onClick={() => onNavigatePortal('hospital', 'emergency')}
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-rose-300 rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                    <span className="flex items-center gap-1.5 text-rose-700">
                      <Siren className="w-3.5 h-3.5" />
                      <span>Trauma &amp; Emergency Fleet</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    Level-1 trauma center has {emergencyOccupied} acute stretcher(s) allocated. Inbound cardiac ICU on wheels arriving in ~4 mins.
                  </p>
                </div>

                <div
                  onClick={() => onNavigatePortal('hospital', 'doctor')}
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-sky-300 rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                    <span className="flex items-center gap-1.5 text-sky-700">
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>OPD Rounds &amp; Discharge Orders</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    {todayAppointments.length} patient consultation(s) slotted for OPD suites. Attending specialists active.
                  </p>
                </div>

                <div
                  onClick={() => onNavigatePortal('hospital', 'nurse')}
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-teal-300 rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                    <span className="flex items-center gap-1.5 text-teal-700">
                      <Activity className="w-3.5 h-3.5" />
                      <span>Bedside Vitals &amp; Nurse Station</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    {admissions.filter((a) => a.status === 'ADMITTED').length} admitted in-patients require continuous vital monitoring &amp; infusion charting.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: CLICKABLE WIDGETS */}
          {/* ========================================================================= */}
          {activeTab === 'widgets' && (
            <div className="space-y-3 animate-in fade-in">
              <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Interactive Hospital Widgets
              </div>

              {/* Revenue Widget */}
              <div
                onClick={() => onNavigatePortal('hospital', 'admin')}
                className="p-4 bg-gradient-to-br from-emerald-500 to-teal-700 text-white rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1 opacity-90">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Total Realized Revenue</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div className="text-2xl font-black tracking-tight">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] opacity-80 mt-1 flex items-center justify-between">
                  <span>Verified Financial Settlements</span>
                  <span className="underline">View Admin Reports</span>
                </div>
              </div>

              {/* Patient Diversity Widget */}
              <div
                onClick={() => onNavigatePortal('hospital', 'receptionist')}
                className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1 text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Registered Patients</span>
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {patients.length} Active
                  </span>
                </div>
                <div className="text-xs text-slate-700 mt-2 font-medium">
                  Spanning Cardiology, Orthopedics, Pediatrics, Nephrology, Surgery &amp; Endocrinology.
                </div>
                <div className="mt-3 text-[10px] text-emerald-700 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Reception &amp; Admission Desk</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>

              {/* Emergency Department Widget */}
              <div
                onClick={() => onNavigatePortal('hospital', 'emergency')}
                className="p-4 bg-gradient-to-br from-rose-500 to-red-700 text-white rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1 opacity-90">
                  <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Siren className="w-3.5 h-3.5" />
                    <span>Level-1 Trauma &amp; Emergency</span>
                  </span>
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                    24/7 OPEN
                  </span>
                </div>
                <div className="text-lg font-black mt-1">
                  {emergencyOccupied} Bay(s) Occupied • 3 Inbound
                </div>
                <div className="text-[10px] opacity-80 mt-1 flex items-center justify-between">
                  <span>Fast-Track Triage &amp; Code Blue</span>
                  <span className="underline">Launch ER Console</span>
                </div>
              </div>

              {/* Bed Occupancy Widget */}
              <div
                onClick={() => onNavigatePortal('hospital', 'nurse')}
                className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1 text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-sky-600" />
                    <span>Inpatient Bed Capacity</span>
                  </span>
                  <span className="text-xs font-bold text-sky-700 font-mono">
                    {occupiedBeds}/{totalBeds} ({occupancyPct}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-sky-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${occupancyPct}%` }}
                  />
                </div>
                <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                  <span>General, Semi-Private, Deluxe, ICU</span>
                  <span className="font-bold text-sky-700">Open Nurse Station</span>
                </div>
              </div>

              {/* Patient Portal Switch Widget */}
              <div
                onClick={() => onNavigatePortal('patient', 'patient')}
                className="p-4 bg-gradient-to-br from-indigo-600 to-sky-700 text-white rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1 opacity-90">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Patient Self-Service Portal</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-[11px] opacity-90 mt-1 leading-snug">
                  Switch instantly to the patient view: book doctors, review prescriptions, view invoices, and log complaints.
                </p>
                <div className="mt-3 text-[10px] font-bold bg-white/10 px-2 py-1 rounded-lg text-center">
                  Switch to Patient Portal (Rahul Sharma)
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: NOTIFICATIONS & ALERTS */}
          {/* ========================================================================= */}
          {activeTab === 'notifications' && (
            <div className="space-y-2.5 animate-in fade-in">
              <div className="flex items-center justify-between text-[11px] font-black uppercase text-slate-400 tracking-wider">
                <span>Recent Live Notifications</span>
                <span>{notifications.length} total</span>
              </div>

              {notifications.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">No active alerts</div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => {
                      if (notif.recipientRole === 'patient') {
                        onNavigatePortal('patient', 'patient');
                      } else if (notif.recipientRole && notif.recipientRole !== 'all') {
                        onNavigatePortal('hospital', notif.recipientRole as UserRole);
                      } else {
                        onNavigatePortal('hospital', 'doctor');
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer hover:shadow-xs ${
                      !notif.read
                        ? 'bg-sky-50/60 border-sky-200'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="font-bold text-slate-900 text-xs">{notif.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{notif.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">{notif.message}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="font-bold uppercase text-slate-400 font-mono">
                        Target: {notif.recipientRole}
                      </span>
                      <span className="text-sky-600 font-bold hover:underline flex items-center gap-0.5">
                        <span>Go to Desk</span>
                        <ChevronRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sidebar Footer with Portal Switcher */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="font-semibold text-slate-700">Current View:</span>
            <span className="font-bold text-slate-900 uppercase">
              {activePortal} ({activeRole})
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onNavigatePortal('hospital', 'doctor')}
              className={`py-1.5 px-2 rounded-lg font-bold transition-colors cursor-pointer ${
                activePortal === 'hospital'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Hospital Portal
            </button>
            <button
              onClick={() => onNavigatePortal('patient', 'patient')}
              className={`py-1.5 px-2 rounded-lg font-bold transition-colors cursor-pointer ${
                activePortal === 'patient'
                  ? 'bg-sky-600 text-white'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Patient Portal
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

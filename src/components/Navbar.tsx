import React, { useState } from 'react';
import {
  Activity,
  User,
  ShieldCheck,
  Stethoscope,
  Building2,
  Pill,
  CreditCard,
  UserCheck,
  Terminal,
  Code2,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  KeyRound,
  Lock,
  Database,
  LogOut,
  Siren,
  Sparkles,
} from 'lucide-react';
import { UserRole, PortalType, AppNotification } from '../types';

interface NavbarProps {
  activePortal: PortalType;
  setActivePortal: (portal: PortalType) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  onOpenSqlTerminal: () => void;
  onOpenSpringBootExporter: () => void;
  onOpenDatabaseSeeder?: () => void;
  onOpenLoginGateway?: () => void;
  onOpenAiSidebar?: () => void;
  onLogout?: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePortal,
  setActivePortal,
  activeRole,
  setActiveRole,
  onOpenSqlTerminal,
  onOpenSpringBootExporter,
  onOpenDatabaseSeeder,
  onOpenLoginGateway,
  onOpenAiSidebar,
  onLogout,
  notifications,
  onMarkNotificationRead,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const roleLabels: Record<UserRole, { label: string; icon: any; color: string }> = {
    patient: { label: 'Patient (Rahul)', icon: User, color: 'text-sky-600 bg-sky-50 border-sky-200' },
    doctor: { label: 'Dr. A. Sharma', icon: Stethoscope, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
    receptionist: { label: 'Receptionist (Priya)', icon: UserCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    nurse: { label: 'Nurse (Sister Anita)', icon: Activity, color: 'text-pink-600 bg-pink-50 border-pink-200' },
    pharmacist: { label: 'Pharmacist (Vikram)', icon: Pill, color: 'text-amber-600 bg-amber-50 border-amber-200' },
    billing: { label: 'Billing Staff (Sunil)', icon: CreditCard, color: 'text-purple-600 bg-purple-50 border-purple-200' },
    admin: { label: 'Administrator', icon: ShieldCheck, color: 'text-rose-600 bg-rose-50 border-rose-200' },
    emergency: { label: 'ER & Trauma', icon: Siren, color: 'text-red-600 bg-red-50 border-red-200' },
  };

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    if (role === 'patient') {
      setActivePortal('patient');
    } else {
      setActivePortal('hospital');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-sm ring-2 ring-sky-100">
              <Activity className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  MEDI<span className="text-sky-600">QUEUE</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                  SQL + Spring Boot
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Hospital Operations &amp; Patient Care Synchronization
              </p>
            </div>
          </div>

          {/* Portal Switcher (Hospital Operations vs Patient Portal) */}
          <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200">
            <button
              id="btn-portal-hospital"
              onClick={() => {
                setActivePortal('hospital');
                if (activeRole === 'patient') {
                  setActiveRole('doctor');
                }
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activePortal === 'hospital'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden md:inline">Hospital Portal</span>
              <span className="md:hidden">Hospital</span>
            </button>
            <button
              id="btn-portal-patient"
              onClick={() => {
                setActivePortal('patient');
                setActiveRole('patient');
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activePortal === 'patient'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden md:inline">Patient Portal</span>
              <span className="md:hidden">Patient</span>
            </button>
          </div>

          {/* Role Selector & Developer Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI Summary & Quick Widgets Button */}
            {onOpenAiSidebar && (
              <button
                id="btn-nav-ai-sidebar"
                onClick={onOpenAiSidebar}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                title="Open Live AI Summary & Widgets"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                <span className="hidden sm:inline">AI Co-Pilot</span>
              </button>
            )}

            {/* Login Gateway Button */}
            <button
              id="btn-nav-login-gateway"
              onClick={onOpenLoginGateway}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              title="Open Role-Based Login Gateway"
            >
              <KeyRound className="w-3.5 h-3.5 text-sky-600" />
              <span>Login Gateway</span>
            </button>

            {/* Quick Role Switcher */}
            <div className="relative">
              <label htmlFor="select-user-role" className="sr-only">
                Select System Role
              </label>
              <select
                id="select-user-role"
                value={activeRole}
                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                className="text-xs font-semibold bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
              >
                <optgroup label="👤 Patient Access">
                  <option value="patient">Patient (Rahul PT-2026-00452)</option>
                </optgroup>
                <optgroup label="🏥 Hospital Operations">
                  <option value="doctor">Doctor (Dr. A. Sharma)</option>
                  <option value="receptionist">Receptionist (Priya)</option>
                  <option value="nurse">Nurse (Sister Anita)</option>
                  <option value="emergency">ER &amp; Trauma (Acute Bays)</option>
                  <option value="pharmacist">Pharmacist (Vikram)</option>
                  <option value="billing">Billing Staff (Sunil)</option>
                  <option value="admin">Administrator (Full Access)</option>
                </optgroup>
              </select>
            </div>

            {/* SQL Console Button */}
            <button
              id="btn-open-sql-terminal"
              onClick={onOpenSqlTerminal}
              title="Open Real-Time SQL Query Terminal & Hibernate Log"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden lg:inline font-mono">SQL</span>
            </button>

            {/* Spring Boot & JPA Architecture */}
            <button
              id="btn-open-spring-boot-exporter"
              onClick={onOpenSpringBootExporter}
              title="View Spring Boot & Hibernate Architecture & Download ZIP"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden lg:inline">Spring Boot</span>
            </button>

            {/* Database Seeder (100+ Patients & Clean State) */}
            <button
              id="btn-open-db-seeder"
              onClick={onOpenDatabaseSeeder}
              title="Database Seeder & Zero-State Switcher (100+ Connected Patients)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">100+ Seeder</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="btn-toggle-notifications"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                aria-label="View system notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-sky-600" />
                      <span className="font-bold text-sm text-slate-900">Hospital Notifications</span>
                    </div>
                    <span className="text-xs text-slate-400">{unreadCount} unread</span>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">No recent notifications</div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => onMarkNotificationRead(notif.id)}
                          className={`p-3 text-left hover:bg-slate-50 transition-colors cursor-pointer ${
                            !notif.read ? 'bg-sky-50/40' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {notif.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
                            {notif.type === 'alert' && <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                            {notif.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />}
                            {notif.type === 'info' && <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />}

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-semibold text-xs text-slate-900 truncate">
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">{notif.timestamp}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{notif.message}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout / Switch Account Button */}
            {onLogout && (
              <button
                id="btn-logout-switch-user"
                onClick={onLogout}
                title="Switch User / Return to Welcome Gateway"
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 border border-slate-300 hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import {
  Stethoscope,
  Activity,
  CreditCard,
  Pill,
  UserCheck,
  ShieldCheck,
  Building2,
  Sparkles,
  Siren,
} from 'lucide-react';
import { UserRole } from '../../types';
import { DoctorWorkspace } from './DoctorWorkspace';
import { NurseWorkspace } from './NurseWorkspace';
import { BillingWorkspace } from './BillingWorkspace';
import { PharmacyWorkspace } from './PharmacyWorkspace';
import { ReceptionWorkspace } from './ReceptionWorkspace';
import { AdminWorkspace } from './AdminWorkspace';
import { EmergencyWorkspace } from './EmergencyWorkspace';
import { ReturningBar } from '../common/ReturningBar';

interface HospitalOperationsPortalProps {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  onNavigatePortal?: (portal: 'hospital' | 'patient', role?: UserRole) => void;
  onOpenAiSidebar?: () => void;
}

export const HospitalOperationsPortal: React.FC<HospitalOperationsPortalProps> = ({
  activeRole,
  setActiveRole,
  onNavigatePortal,
  onOpenAiSidebar,
}) => {
  const roleBadges: {
    id: UserRole;
    label: string;
    sublabel: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      id: 'doctor',
      label: 'Doctor Clinical Desk',
      sublabel: 'OPD, Patient Filing, In-Patient Rounds & Discharge',
      icon: <Stethoscope className="w-4 h-4" />,
      color: 'bg-sky-600 text-white border-sky-600',
    },
    {
      id: 'nurse',
      label: 'Nurse Station',
      sublabel: 'Tasks, Beds & Stretchers, Bedside Vitals & Care',
      icon: <Activity className="w-4 h-4" />,
      color: 'bg-teal-600 text-white border-teal-600',
    },
    {
      id: 'emergency',
      label: 'ER & Trauma Center',
      sublabel: 'Bays, Fast Triage, Ambulances & Code Blue',
      icon: <Siren className="w-4 h-4" />,
      color: 'bg-red-600 text-white border-red-600',
    },
    {
      id: 'billing',
      label: 'Billing & TPA Insurance',
      sublabel: 'Automated Ledgers, Claims & Dispute Resolution',
      icon: <CreditCard className="w-4 h-4" />,
      color: 'bg-purple-600 text-white border-purple-600',
    },
    {
      id: 'pharmacist',
      label: 'Pharmacy & Stock Inventory',
      sublabel: 'Rx Dispensing, Supplements & Batch Restocking',
      icon: <Pill className="w-4 h-4" />,
      color: 'bg-amber-600 text-white border-amber-600',
    },
    {
      id: 'receptionist',
      label: 'Reception & Admissions',
      sublabel: 'New Patient IDs, OPD Booking & Bed Allocation',
      icon: <UserCheck className="w-4 h-4" />,
      color: 'bg-emerald-600 text-white border-emerald-600',
    },
    {
      id: 'admin',
      label: 'Super Admin',
      sublabel: 'Executive Analytics, Rates & Database Audit',
      icon: <ShieldCheck className="w-4 h-4" />,
      color: 'bg-rose-600 text-white border-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Returning / Navigation Options Bar */}
      <ReturningBar
        currentPortal="hospital"
        currentRole={activeRole}
        onNavigate={(portal, role) => {
          if (onNavigatePortal) onNavigatePortal(portal, role);
        }}
        pageTitle={`${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Operations Console`}
        badgeText="Hospital Staff Access"
        onOpenAiSidebar={onOpenAiSidebar}
      />

      {/* Role Navigation Bar with strict separation */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-slate-700" />
            <div>
              <h2 className="text-sm font-black text-slate-900">Hospital Duty Console</h2>
              <p className="text-[11px] text-slate-500">
                Seamless multi-department operations: Doctors, Nursing, Emergency, Billing, Pharmacy, Reception &amp; Admin.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Clinical actions automatically update patient bills &amp; stock in real-time</span>
          </div>
        </div>

        {/* Duty Role Switcher Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {roleBadges.map((badge) => {
            const isActive = activeRole === badge.id;

            return (
              <button
                key={badge.id}
                id={`role-switch-${badge.id}`}
                onClick={() => setActiveRole(badge.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? `${badge.color} shadow-xs ring-2 ring-slate-900/10`
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>
                    {badge.icon}
                  </span>
                  <span className="text-xs font-bold truncate">{badge.label.split(' ')[0]}</span>
                </div>
                <span
                  className={`text-[10px] leading-tight line-clamp-1 ${
                    isActive ? 'text-white/80' : 'text-slate-400'
                  }`}
                >
                  {badge.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Strict Role Workspace Render */}
      <div className="transition-all">
        {activeRole === 'doctor' && <DoctorWorkspace />}
        {activeRole === 'nurse' && <NurseWorkspace />}
        {activeRole === 'emergency' && <EmergencyWorkspace />}
        {activeRole === 'billing' && <BillingWorkspace />}
        {activeRole === 'pharmacist' && <PharmacyWorkspace />}
        {activeRole === 'receptionist' && <ReceptionWorkspace />}
        {activeRole === 'admin' && <AdminWorkspace />}
      </div>
    </div>
  );
};

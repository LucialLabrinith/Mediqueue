import React, { useState } from 'react';
import {
  User,
  ShieldCheck,
  Stethoscope,
  Building2,
  Lock,
  ArrowRight,
  Activity,
  UserCheck,
  Pill,
  CreditCard,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { UserRole, PortalType, Patient } from '../../types';
import { db } from '../../db/sqlEngine';

interface LoginGatewayProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (role: UserRole, portal: PortalType, patientId?: string) => void;
  requiredPortal?: PortalType; // If triggered because a patient tried to access hospital portal
}

export const LoginGateway: React.FC<LoginGatewayProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  requiredPortal,
}) => {
  const [authTab, setAuthTab] = useState<'staff' | 'patient'>(
    requiredPortal === 'hospital' ? 'staff' : 'staff'
  );

  // Staff Login State
  const [selectedStaffRole, setSelectedStaffRole] = useState<UserRole>('doctor');
  const [staffId, setStaffId] = useState('DOC-101');
  const [staffPassword, setStaffPassword] = useState('••••••••');

  // Patient Login State
  const patients = db.getPatients();
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || 'PT-2026-00452');
  const [patientPhone, setPatientPhone] = useState('+91 98765 43210');

  if (!isOpen) return null;

  const staffProfiles: Array<{
    role: UserRole;
    id: string;
    name: string;
    title: string;
    icon: any;
    color: string;
  }> = [
    { role: 'doctor', id: 'DOC-101', name: 'Dr. A. Sharma', title: 'Consultant Cardiologist', icon: Stethoscope, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
    { role: 'receptionist', id: 'REC-201', name: 'Priya Deshmukh', title: 'Front Desk & Admissions', icon: UserCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { role: 'nurse', id: 'NUR-301', name: 'Sister Anita Roy', title: 'Ward Head Nurse', icon: Activity, color: 'text-pink-600 bg-pink-50 border-pink-200' },
    { role: 'pharmacist', id: 'PHARM-401', name: 'Vikram Joshi', title: 'Chief Pharmacist', icon: Pill, color: 'text-amber-600 bg-amber-50 border-amber-200' },
    { role: 'billing', id: 'BILL-501', name: 'Sunil Kulkarni', title: 'Accounts & Billing Officer', icon: CreditCard, color: 'text-purple-600 bg-purple-50 border-purple-200' },
    { role: 'admin', id: 'ADM-001', name: 'Hospital Administrator', title: 'Operations Management', icon: ShieldCheck, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  ];

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(selectedStaffRole, 'hospital');
  };

  const handlePatientLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess('patient', 'patient', selectedPatientId);
  };

  const handleQuickStaffSelect = (p: typeof staffProfiles[0]) => {
    setSelectedStaffRole(p.role);
    setStaffId(p.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Top Header */}
        <div className="p-6 bg-slate-900 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-tight">MediQueue Authentication Gateway</h3>
                <p className="text-[11px] text-slate-400">Role-Based Access Control &amp; Portal Security</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg text-sm"
            >
              ✕
            </button>
          </div>

          {requiredPortal === 'hospital' && (
            <div className="mt-3 p-2.5 bg-rose-500/20 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Restricted Area:</strong> Patients cannot access the Hospital Operations Portal. Please authenticate with staff credentials.
              </span>
            </div>
          )}

          {/* Portal Tabs Selector */}
          <div className="mt-4 grid grid-cols-2 p-1 bg-slate-800 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setAuthTab('staff')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authTab === 'staff'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Hospital Staff Login</span>
            </button>
            <button
              onClick={() => setAuthTab('patient')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authTab === 'patient'
                  ? 'bg-sky-600 text-white shadow-xs font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Patient Portal Login</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {/* TAB 1: HOSPITAL STAFF LOGIN */}
          {authTab === 'staff' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Select Staff Role to Sign In:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {staffProfiles.map((p) => {
                    const isSelected = selectedStaffRole === p.role;
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.role}
                        type="button"
                        onClick={() => handleQuickStaffSelect(p)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-sky-600' : 'text-slate-500'}`} />
                          <span className="font-bold text-xs text-slate-900 truncate">{p.name.split(' ')[0]}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block truncate mt-0.5">{p.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleStaffLogin} className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Staff Employee ID</label>
                  <input
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 font-mono text-xs focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Security PIN / Password</label>
                  <input
                    type="password"
                    required
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 font-mono text-xs focus:bg-white"
                  />
                </div>

                <button
                  id="btn-submit-staff-login"
                  type="submit"
                  className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authenticate to Hospital Operations Portal</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: PATIENT PORTAL LOGIN */}
          {authTab === 'patient' && (
            <div className="space-y-4 text-xs">
              <div className="bg-sky-50 p-3 rounded-xl border border-sky-200 text-sky-900 leading-snug">
                <span className="font-bold block">Patient Access Environment:</span>
                Patients have access only to their appointments, prescriptions, bed availability, and bills. Hospital administrative controls are isolated.
              </div>

              <form onSubmit={handlePatientLogin} className="space-y-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Select Patient Account</label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white text-xs"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id}) • {p.bloodGroup} • {p.phone}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Registered Mobile Number</label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white text-xs font-mono"
                  />
                </div>

                <button
                  id="btn-submit-patient-login"
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <User className="w-4 h-4" />
                  <span>Access Patient Health Portal</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

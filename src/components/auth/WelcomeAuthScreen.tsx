import React, { useState, useEffect } from 'react';
import {
  Activity,
  User,
  ShieldCheck,
  Stethoscope,
  Building2,
  Lock,
  ArrowRight,
  UserCheck,
  Pill,
  CreditCard,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  Clock,
  HeartHandshake,
  Users,
  AlertCircle,
  FileText,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Bed,
} from 'lucide-react';
import { UserRole, PortalType, Patient, Doctor } from '../../types';
import { db } from '../../db/sqlEngine';

interface WelcomeAuthScreenProps {
  onLoginSuccess: (role: UserRole, portal: PortalType, patientId?: string) => void;
  onOpenSqlTerminal?: () => void;
  onOpenDatabaseSeeder?: () => void;
}

export const WelcomeAuthScreen: React.FC<WelcomeAuthScreenProps> = ({
  onLoginSuccess,
  onOpenSqlTerminal,
  onOpenDatabaseSeeder,
}) => {
  // Top-level selection: 'select' | 'staff' | 'patient'
  const [selectedUserType, setSelectedUserType] = useState<'select' | 'staff' | 'patient'>('select');

  // Staff Login State
  const [selectedStaffRole, setSelectedStaffRole] = useState<UserRole>('doctor');
  const [selectedStaffId, setSelectedStaffId] = useState('DOC-101');

  // Patient Sub-mode: 're-login' | 'new-id'
  const [patientMode, setPatientMode] = useState<'re-login' | 'new-id'>('re-login');

  // Re-login Search / Query State
  const [searchQuery, setSearchQuery] = useState('PT-2026-00452');
  const [matchedPatients, setMatchedPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('PT-2026-00452');

  // Modal / Form state for "+ Add Family Member to this ID"
  const [isAddingFamilyMember, setIsAddingFamilyMember] = useState(false);
  const [famMemberName, setFamMemberName] = useState('');
  const [famMemberDob, setFamMemberDob] = useState('2018-05-12');
  const [famMemberAge, setFamMemberAge] = useState(8);
  const [famMemberGender, setFamMemberGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [famMemberRelation, setFamMemberRelation] = useState('Child');
  const [famMemberBlood, setFamMemberBlood] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('B+');
  const [famMemberAllergies, setFamMemberAllergies] = useState('Dust mites');

  // New Patient ID Registration Form State
  const [newName, setNewName] = useState('');
  const [newDob, setNewDob] = useState('1994-06-15');
  const [newAge, setNewAge] = useState(32);
  const [newGender, setNewGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [newPhone, setNewPhone] = useState('+91 98220 54321');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('Flat 402, Greenfield Residences, Pune');
  const [newBlood, setNewBlood] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('O+');
  const [newEmergency, setNewEmergency] = useState('Suman Verma (Spouse)');
  const [newEmergencyPhone, setNewEmergencyPhone] = useState('+91 98220 54322');
  const [newAllergies, setNewAllergies] = useState('Penicillin');
  const [newConditions, setNewConditions] = useState('None');
  const [newMedicalHistory, setNewMedicalHistory] = useState('Routine checkup, no prior surgeries');
  const [newInsurance, setNewInsurance] = useState('Star Health & Allied Insurance');
  const [newPolicyNum, setNewPolicyNum] = useState('POL-882109');
  const [isFamilyAccount, setIsFamilyAccount] = useState(true);

  // Success / Feedback Message
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Auto-lookup matching patients whenever searchQuery changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setMatchedPatients([]);
      return;
    }
    const found = db.getPatientsByFamilyOrPhone(searchQuery);
    setMatchedPatients(found);
    if (found.length > 0 && !found.some((p) => p.id === selectedPatientId)) {
      setSelectedPatientId(found[0].id);
    }
  }, [searchQuery]);

  // Initial lookup on mount
  useEffect(() => {
    const found = db.getPatientsByFamilyOrPhone('PT-2026-00452');
    setMatchedPatients(found);
    if (found.length > 0) setSelectedPatientId(found[0].id);
  }, []);

  // Staff Profiles List
  const staffProfiles: Array<{
    role: UserRole;
    id: string;
    name: string;
    department: string;
    specialty: string;
    icon: any;
    color: string;
    badge: string;
    recommendedTab?: string;
  }> = [
    {
      role: 'doctor',
      id: 'DOC-101',
      name: 'Dr. A. Sharma',
      department: 'Cardiology',
      specialty: 'Interventional Cardiology',
      icon: Stethoscope,
      color: 'from-indigo-600 to-indigo-800 text-indigo-700 bg-indigo-50 border-indigo-200',
      badge: 'OPD Consultations & Rx',
    },
    {
      role: 'nurse',
      id: 'NUR-301',
      name: 'Sister Anita Roy',
      department: 'In-Patient Wards',
      specialty: 'Ward Management & Bed Triage',
      icon: Bed,
      color: 'from-sky-600 to-sky-800 text-sky-700 bg-sky-50 border-sky-200',
      badge: 'Room & Bed Occupancy Board',
    },
    {
      role: 'receptionist',
      id: 'REC-201',
      name: 'Priya Deshmukh',
      department: 'Front Desk',
      specialty: 'Walk-ins, Bookings & Admissions',
      icon: UserCheck,
      color: 'from-emerald-600 to-emerald-800 text-emerald-700 bg-emerald-50 border-emerald-200',
      badge: 'Registration & Admissions',
    },
    {
      role: 'pharmacist',
      id: 'PHARM-401',
      name: 'Vikram Joshi',
      department: 'Central Pharmacy',
      specialty: 'Prescription Dispensing & Stock',
      icon: Pill,
      color: 'from-amber-600 to-amber-800 text-amber-700 bg-amber-50 border-amber-200',
      badge: 'Pharmacy & Drug Inventory',
    },
    {
      role: 'billing',
      id: 'BILL-501',
      name: 'Sunil Kulkarni',
      department: 'Finance & Accounts',
      specialty: 'Discharge Ledgers & Payments',
      icon: CreditCard,
      color: 'from-purple-600 to-purple-800 text-purple-700 bg-purple-50 border-purple-200',
      badge: 'Billing Engine & Invoices',
    },
    {
      role: 'admin',
      id: 'ADM-001',
      name: 'Hospital Administrator',
      department: 'Hospital Management',
      specialty: 'Rates, Doctor Schedules & Metrics',
      icon: ShieldCheck,
      color: 'from-rose-600 to-rose-800 text-rose-700 bg-rose-50 border-rose-200',
      badge: 'Full Operations Control',
    },
  ];

  // Helper to calculate age when DOB changes
  const handleDobChange = (dobStr: string, isDependent = false) => {
    if (isDependent) {
      setFamMemberDob(dobStr);
      const bYear = new Date(dobStr).getFullYear();
      if (!isNaN(bYear)) {
        setFamMemberAge(Math.max(0, 2026 - bYear));
      }
    } else {
      setNewDob(dobStr);
      const bYear = new Date(dobStr).getFullYear();
      if (!isNaN(bYear)) {
        setNewAge(Math.max(0, 2026 - bYear));
      }
    }
  };

  // Staff Login Handler
  const handleStaffLogin = (role: UserRole) => {
    onLoginSuccess(role, 'hospital');
  };

  // Patient Re-Login Handler
  const handleExistingPatientLogin = () => {
    if (!selectedPatientId) {
      setFeedbackMsg({ text: 'Please select a patient from the identified account.', type: 'error' });
      return;
    }
    onLoginSuccess('patient', 'patient', selectedPatientId);
  };

  // Add Family Member / Dependent to Existing ID
  const handleAddFamilyMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!famMemberName.trim()) {
      setFeedbackMsg({ text: 'Please enter the family member name.', type: 'error' });
      return;
    }

    const primaryPatient = matchedPatients.find((p) => p.id === selectedPatientId) || matchedPatients[0];
    if (!primaryPatient) {
      setFeedbackMsg({ text: 'No primary patient account selected.', type: 'error' });
      return;
    }

    const newDep = db.addDependentToAccount(primaryPatient.id, {
      name: famMemberName.trim(),
      dob: famMemberDob,
      age: famMemberAge,
      gender: famMemberGender,
      phone: primaryPatient.phone,
      email: `${famMemberName.toLowerCase().replace(/\s+/g, '.')}@family.example.com`,
      address: primaryPatient.address,
      emergencyContact: `${primaryPatient.name} (${famMemberRelation})`,
      emergencyPhone: primaryPatient.phone,
      bloodGroup: famMemberBlood,
      allergies: famMemberAllergies ? [famMemberAllergies] : [],
      existingConditions: [],
      medicalHistory: `Dependent (${famMemberRelation}) linked to primary account ${primaryPatient.id}`,
      insuranceProvider: primaryPatient.insuranceProvider,
      insurancePolicyNumber: primaryPatient.insurancePolicyNumber,
      relationToPrimary: famMemberRelation,
    });

    // Refresh matched patients
    const updated = db.getPatientsByFamilyOrPhone(searchQuery);
    setMatchedPatients(updated);
    setSelectedPatientId(newDep.id);
    setIsAddingFamilyMember(false);
    setFamMemberName('');
    setFeedbackMsg({
      text: `Family member ${newDep.name} successfully linked to this ID with Patient ID: ${newDep.id}!`,
      type: 'success',
    });
  };

  // New Patient ID Registration Handler
  const handleCreateNewPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFeedbackMsg({ text: 'Please enter patient full legal name.', type: 'error' });
      return;
    }

    const created = db.registerPatient({
      name: newName.trim(),
      dob: newDob,
      age: newAge,
      gender: newGender,
      phone: newPhone,
      email: newEmail || `${newName.toLowerCase().replace(/\s+/g, '.')}@patient.example.com`,
      address: newAddress,
      emergencyContact: newEmergency,
      emergencyPhone: newEmergencyPhone,
      bloodGroup: newBlood,
      allergies: newAllergies ? newAllergies.split(',').map((s) => s.trim()) : [],
      existingConditions: newConditions ? newConditions.split(',').map((s) => s.trim()) : [],
      medicalHistory: newMedicalHistory,
      insuranceProvider: newInsurance,
      insurancePolicyNumber: newPolicyNum,
      familyAccountId: isFamilyAccount ? undefined : undefined,
      relationToPrimary: 'Self (Primary Account Holder)',
    });

    setFeedbackMsg({
      text: `Registration Successful! Permanent Patient ID: ${created.id} has been generated.`,
      type: 'success',
    });

    setTimeout(() => {
      onLoginSuccess('patient', 'patient', created.id);
    }, 800);
  };

  // Selected patient details for clinical history preview
  const activeSelectedPatient = db.getPatient(selectedPatientId);
  const patientAppointments = activeSelectedPatient
    ? db.getAppointments().filter((a) => a.patientId === activeSelectedPatient.id)
    : [];
  const patientPrescriptions = activeSelectedPatient
    ? db.getConsultations().filter((c) => c.patientId === activeSelectedPatient.id)
    : [];
  const patientAdmissions = activeSelectedPatient
    ? db.getAdmissions().filter((a) => a.patientId === activeSelectedPatient.id)
    : [];
  const patientBills = activeSelectedPatient
    ? db.getBills().filter((b) => b.patientId === activeSelectedPatient.id)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100 flex flex-col justify-between selection:bg-sky-500 selection:text-white relative overflow-hidden">
      {/* Background Glow Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-sky-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Header / Brand Bar */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/40 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg ring-2 ring-sky-400/30">
              <Activity className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-white">
                  MEDI<span className="text-sky-400">QUEUE</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30">
                  Clinical Operating System
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Hospital Operations, Bed Occupancy &amp; Patient Synchronized Care
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDatabaseSeeder && (
              <button
                id="btn-welcome-seeder"
                onClick={onOpenDatabaseSeeder}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-xl transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>100+ Patient Seeder</span>
              </button>
            )}
            {onOpenSqlTerminal && (
              <button
                id="btn-welcome-sql"
                onClick={onOpenSqlTerminal}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <span>SQL Engine</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full flex-1 flex flex-col justify-center">
        {/* Hero Tagline Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs font-semibold text-slate-300 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Unified Real-Time Hospital &amp; Patient Gateway</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            Intelligent Hospital Operations &amp;
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-300 block">
              Synchronized Patient Care Architecture
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Choose your access portal to manage real-time bed allocations, OPD consultations, central pharmacy inventory, or access your family medical records and history.
          </p>
        </div>

        {/* Global Feedback Alert Banner */}
        {feedbackMsg && (
          <div
            className={`max-w-2xl mx-auto mb-6 p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 animate-in fade-in ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedbackMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
            <button
              onClick={() => setFeedbackMsg(null)}
              className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
            >
              ✕
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 1: TOP-LEVEL PORTAL SELECTION (HOSPITAL STAFF vs PATIENT) */}
        {/* ========================================================================= */}
        {selectedUserType === 'select' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
            {/* 1. Hospital Staff Portal Card */}
            <button
              id="card-select-hospital-staff"
              onClick={() => setSelectedUserType('staff')}
              className="group relative p-8 rounded-3xl bg-slate-800/60 hover:bg-slate-800/90 border border-slate-700/80 hover:border-sky-500/60 transition-all text-left flex flex-col justify-between shadow-xl hover:shadow-sky-500/10 cursor-pointer overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />

              <div className="space-y-4 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-lg ring-4 ring-sky-500/20 group-hover:scale-105 transition-transform">
                  <Stethoscope className="w-7 h-7" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-white group-hover:text-sky-300 transition-colors">
                      Hospital Staff Portal
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      Operations
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Designed for Doctors, In-Patient Ward Nurses, Receptionists, Pharmacists, and Billing Officers.
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span><strong>Room &amp; Bed Occupancy Board</strong> (Live Green / Red bed matrix)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>Doctor OPD Consultations, Vitals &amp; E-Prescriptions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>Central Pharmacy Dispensing &amp; Atomic Stock Deduction</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between text-xs font-bold text-sky-400 group-hover:translate-x-1 transition-transform">
                <span>Select Staff Role &amp; Enter Portal</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>

            {/* 2. Patient / Family Portal Card */}
            <button
              id="card-select-patient-portal"
              onClick={() => setSelectedUserType('patient')}
              className="group relative p-8 rounded-3xl bg-slate-800/60 hover:bg-slate-800/90 border border-slate-700/80 hover:border-emerald-500/60 transition-all text-left flex flex-col justify-between shadow-xl hover:shadow-emerald-500/10 cursor-pointer overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />

              <div className="space-y-4 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-lg ring-4 ring-emerald-500/20 group-hover:scale-105 transition-transform">
                  <HeartHandshake className="w-7 h-7" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-white group-hover:text-emerald-300 transition-colors">
                      Patient &amp; Family Care
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Family Account
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Access personal and family medical history, book specialist consultations, and view itemized bills.
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span><strong>Re-Login with Existing ID</strong> to pull complete clinical history</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    <span><strong>Multi-Patient Accounts:</strong> One ID can link family dependents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span><strong>Create New ID</strong> with demographics, blood group &amp; allergies</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 relative z-10 flex items-center justify-between text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                <span>Login or Register New Patient ID</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: HOSPITAL STAFF ROLE SELECTOR */}
        {/* ========================================================================= */}
        {selectedUserType === 'staff' && (
          <div className="max-w-4xl mx-auto w-full bg-slate-850/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Hospital Staff Gateway</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                  <span className="text-xs text-slate-400">Select Clinical Role</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Authenticate for Hospital Operations Portal
                </h2>
              </div>
              <button
                onClick={() => setSelectedUserType('select')}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 border border-slate-600 transition-colors"
              >
                ← Back
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Select your staff role below to enter the matching operational console. In-Patient Nurses have instant access to the <strong>Room &amp; Bed Occupancy Board</strong>.
            </p>

            {/* Staff Role Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {staffProfiles.map((p) => {
                const Icon = p.icon;
                const isSelected = selectedStaffRole === p.role;
                return (
                  <button
                    key={p.role}
                    id={`btn-staff-role-${p.role}`}
                    onClick={() => {
                      setSelectedStaffRole(p.role);
                      setSelectedStaffId(p.id);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-sky-500/10 border-sky-400 ring-2 ring-sky-500/30 text-white'
                        : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-sky-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-700">
                        {p.id}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-extrabold text-white block">{p.name}</span>
                      <span className="text-[11px] text-slate-400 block">{p.department}</span>
                      <span className="text-[10px] text-sky-300 font-semibold block mt-1">{p.badge}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">{isSelected ? '✓ Selected' : 'Click to select'}</span>
                      <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-sky-400' : 'bg-slate-600'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Launch Action */}
            <div className="pt-4 border-t border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                Logging in as <strong className="text-white">{staffProfiles.find((s) => s.role === selectedStaffRole)?.name}</strong> (
                {selectedStaffRole.toUpperCase()})
              </div>

              <button
                id="btn-launch-hospital-portal"
                onClick={() => handleStaffLogin(selectedStaffRole)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Enter Hospital Operations Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: PATIENT PORTAL LOGIN & REGISTRATION */}
        {/* ========================================================================= */}
        {selectedUserType === 'patient' && (
          <div className="max-w-4xl mx-auto w-full bg-slate-850/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-6 animate-in fade-in">
            {/* Header & Back Button */}
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Patient Healthcare Gateway</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-xs text-slate-400">Single or Multi-Patient Family Accounts</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Access Your Medical History &amp; Consultations
                </h2>
              </div>
              <button
                onClick={() => setSelectedUserType('select')}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 border border-slate-600 transition-colors"
              >
                ← Back
              </button>
            </div>

            {/* Sub-Tabs: Re-Login (Existing ID) vs Create New ID */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-900 rounded-2xl border border-slate-800">
              <button
                id="tab-patient-relogin"
                onClick={() => setPatientMode('re-login')}
                className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  patientMode === 're-login'
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Re-Login with Existing ID / Phone</span>
              </button>

              <button
                id="tab-patient-new-id"
                onClick={() => setPatientMode('new-id')}
                className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  patientMode === 'new-id'
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Create New Patient ID (Registration)</span>
              </button>
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* SUB-FLOW A: RE-LOGIN WITH EXISTING ID OR PHONE */}
            {/* --------------------------------------------------------------------- */}
            {patientMode === 're-login' && (
              <div className="space-y-6">
                {/* Search Bar for ID or Phone */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">
                    Enter Patient ID, Family Account ID, or Registered Phone Number:
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. PT-2026-00452 or +91 98765 43210 or Rahul..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>

                  {/* Demo Quick Selector Chips */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="text-[11px] text-slate-400 font-semibold">Quick Demo IDs:</span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('PT-2026-00452')}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-[11px] font-mono cursor-pointer"
                    >
                      PT-2026-00452 (Rahul Sharma - 3 Linked Family Members)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('PT-2026-00003')}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 text-[11px] font-mono cursor-pointer"
                    >
                      PT-2026-00003 (OPD Consultation Record)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('PT-2026-00007')}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-[11px] font-mono cursor-pointer"
                    >
                      PT-2026-00007 (In-Patient Ward Stay)
                    </button>
                  </div>
                </div>

                {/* Account Result: Multi-Patient Family Selector */}
                {matchedPatients.length > 0 ? (
                  <div className="space-y-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-white">
                            Account Found ({matchedPatients.length} Patient{matchedPatients.length > 1 ? 's' : ''} Linked under this ID)
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Family Account Active
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Select which family member's clinical dossier you wish to access, or link another dependent.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsAddingFamilyMember(!isAddingFamilyMember)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Family Member to this ID</span>
                      </button>
                    </div>

                    {/* Inline Form to Add Dependent to this Account */}
                    {isAddingFamilyMember && (
                      <form
                        onSubmit={handleAddFamilyMemberSubmit}
                        className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-3 animate-in fade-in"
                      >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <span className="text-xs font-bold text-emerald-300">
                            Add New Dependent to Family Account ({searchQuery})
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsAddingFamilyMember(false)}
                            className="text-slate-400 hover:text-white text-xs"
                          >
                            ✕ Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Full Name</label>
                            <input
                              type="text"
                              required
                              value={famMemberName}
                              onChange={(e) => setFamMemberName(e.target.value)}
                              placeholder="e.g. Aarav Sharma"
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Date of Birth (DOB)</label>
                            <input
                              type="date"
                              required
                              value={famMemberDob}
                              onChange={(e) => handleDobChange(e.target.value, true)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Age (Years)</label>
                            <input
                              type="number"
                              min={0}
                              max={120}
                              value={famMemberAge}
                              onChange={(e) => setFamMemberAge(Number(e.target.value))}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Gender</label>
                            <select
                              value={famMemberGender}
                              onChange={(e) => setFamMemberGender(e.target.value as any)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                            >
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Relationship to Primary</label>
                            <select
                              value={famMemberRelation}
                              onChange={(e) => setFamMemberRelation(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                            >
                              <option value="Spouse">Spouse</option>
                              <option value="Child">Child (Son / Daughter)</option>
                              <option value="Parent">Parent (Mother / Father)</option>
                              <option value="Sibling">Sibling</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">Blood Group</label>
                            <select
                              value={famMemberBlood}
                              onChange={(e) => setFamMemberBlood(e.target.value as any)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                            >
                              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                                <option key={b} value={b}>{b}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsAddingFamilyMember(false)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                          >
                            Save Dependent to Account
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Patient Cards in this Account */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {matchedPatients.map((pt) => {
                        const isSelected = selectedPatientId === pt.id;
                        return (
                          <div
                            key={pt.id}
                            onClick={() => setSelectedPatientId(pt.id)}
                            className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-emerald-950/40 border-emerald-400 ring-2 ring-emerald-500/30 text-white'
                                : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-xs text-white">{pt.name}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                                {pt.bloodGroup}
                              </span>
                            </div>

                            <p className="text-[11px] text-slate-400 mt-1">
                              {pt.relationToPrimary || 'Self'} • Age {pt.age} ({pt.gender})
                            </p>

                            <p className="text-[10px] font-mono text-emerald-400 mt-1">
                              ID: {pt.id}
                            </p>

                            <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px]">
                              <span className="text-slate-500">DOB: {pt.dob}</span>
                              <span className={`font-bold ${isSelected ? 'text-emerald-400' : 'text-slate-600'}`}>
                                {isSelected ? '● Active' : 'Select'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Clinical History Preview of Selected Patient */}
                    {activeSelectedPatient && (
                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-sky-400" />
                            <span>Clinical History Record for {activeSelectedPatient.name}</span>
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Registered: {activeSelectedPatient.registrationDate}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-center">
                            <span className="text-base font-black text-white block">{patientAppointments.length}</span>
                            <span className="text-[10px] text-slate-400">Appointments</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-center">
                            <span className="text-base font-black text-emerald-400 block">{patientPrescriptions.length}</span>
                            <span className="text-[10px] text-slate-400">Consultations</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-center">
                            <span className="text-base font-black text-sky-400 block">{patientAdmissions.length}</span>
                            <span className="text-[10px] text-slate-400">In-Patient Stays</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-center">
                            <span className="text-base font-black text-amber-400 block">{patientBills.length}</span>
                            <span className="text-[10px] text-slate-400">Invoices Billed</span>
                          </div>
                        </div>

                        {activeSelectedPatient.allergies.length > 0 && (
                          <div className="text-[11px] text-rose-300 pt-1">
                            <strong>Known Allergies:</strong> {activeSelectedPatient.allergies.join(', ')}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Launch into Patient Portal */}
                    <div className="pt-2 flex justify-end">
                      <button
                        id="btn-login-selected-patient"
                        onClick={handleExistingPatientLogin}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <span>Open Patient Portal as {activeSelectedPatient?.name || 'Patient'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
                    <p className="text-xs text-slate-400">
                      No registered patient matches query "<strong>{searchQuery}</strong>".
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Try searching with <code className="text-sky-400">PT-2026-00452</code> or click "Create New Patient ID" above.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* SUB-FLOW B: CREATE NEW PATIENT ID (REGISTRATION WITH COMPLETE DETAILS) */}
            {/* --------------------------------------------------------------------- */}
            {patientMode === 'new-id' && (
              <form onSubmit={handleCreateNewPatientSubmit} className="space-y-4 text-xs animate-in fade-in">
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs">
                  Registering generates a permanent <strong>Patient ID</strong> (e.g. <code>PT-2026-XXXXX</code>) and creates an encrypted clinical chart in the database.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Rohit Deshmukh"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Date of Birth (DOB) *</label>
                    <input
                      type="date"
                      required
                      value={newDob}
                      onChange={(e) => handleDobChange(e.target.value, false)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Age (Years) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={120}
                      value={newAge}
                      onChange={(e) => setNewAge(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Gender *</label>
                    <select
                      value={newGender}
                      onChange={(e) => setNewGender(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Blood Group *</label>
                    <select
                      value={newBlood}
                      onChange={(e) => setNewBlood(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Primary Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+91 98220 54321"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="patient@example.com"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Residential Address</label>
                    <input
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Apartment, Street, City"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Emergency Contact Person</label>
                    <input
                      type="text"
                      value={newEmergency}
                      onChange={(e) => setNewEmergency(e.target.value)}
                      placeholder="e.g. Suman Verma (Spouse)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Emergency Contact Phone</label>
                    <input
                      type="tel"
                      value={newEmergencyPhone}
                      onChange={(e) => setNewEmergencyPhone(e.target.value)}
                      placeholder="+91 98220 54322"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Known Allergies (if any)</label>
                    <input
                      type="text"
                      value={newAllergies}
                      onChange={(e) => setNewAllergies(e.target.value)}
                      placeholder="e.g. Penicillin, Sulfa, Dust mites (or None)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Pre-existing Health Conditions</label>
                    <input
                      type="text"
                      value={newConditions}
                      onChange={(e) => setNewConditions(e.target.value)}
                      placeholder="e.g. Hypertension, Diabetes, Asthma (or None)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Brief Medical History / Notes</label>
                  <textarea
                    rows={2}
                    value={newMedicalHistory}
                    onChange={(e) => setNewMedicalHistory(e.target.value)}
                    placeholder="Past surgeries, routine checkups, chronic issues..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Insurance / TPA Provider</label>
                    <input
                      type="text"
                      value={newInsurance}
                      onChange={(e) => setNewInsurance(e.target.value)}
                      placeholder="e.g. Star Health, HDFC ERGO, or Self-Pay"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Policy Number</label>
                    <input
                      type="text"
                      value={newPolicyNum}
                      onChange={(e) => setNewPolicyNum(e.target.value)}
                      placeholder="e.g. POL-882109"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="chk-family-account"
                    checked={isFamilyAccount}
                    onChange={(e) => setIsFamilyAccount(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="chk-family-account" className="text-slate-300 text-xs">
                    Enable Multi-Patient Family Account (allows adding dependents like spouse, children, or parents under this phone/ID)
                  </label>
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end">
                  <button
                    id="btn-submit-new-patient-id"
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <span>Register &amp; Generate Patient ID</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Clean Bottom Footer Bar */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 backdrop-blur-md px-6 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <span className="font-extrabold text-slate-400">MediQueue Enterprise v2.6</span> • Real-Time Ward Bed Matrix &amp; Spring Boot Architecture
          </div>
          <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
            <span>Port 3000 Ingress</span>
            <span>•</span>
            <span>ACID Transaction Isolation</span>
            <span>•</span>
            <span>Indexed Relational Tables</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

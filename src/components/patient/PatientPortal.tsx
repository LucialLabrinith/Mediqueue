import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Building2,
  FileText,
  CreditCard,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  CalendarCheck2,
  XCircle,
  Sparkles,
  QrCode,
  ShieldCheck,
  Search,
  ArrowRight,
  MessageSquare,
  RotateCcw,
  Pill,
  Leaf,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  Patient,
  Doctor,
  Appointment,
  Room,
  Bed,
  Bill,
  Consultation,
  HospitalRate,
  PatientComplaint,
} from '../../types';
import { db } from '../../db/sqlEngine';
import { Users, UserPlus } from 'lucide-react';
import { ReturningBar } from '../common/ReturningBar';

interface PatientPortalProps {
  currentPatientId: string;
  onSelectPatient?: (patientId: string) => void;
  onOpenAiSidebar?: () => void;
  onNavigatePortal?: (portal: 'hospital' | 'patient', role?: any) => void;
}

export const PatientPortal: React.FC<PatientPortalProps> = ({
  currentPatientId,
  onSelectPatient,
  onOpenAiSidebar,
  onNavigatePortal,
}) => {
  const [activeTab, setActiveTab] = useState<
    'appointments' | 'book' | 'rooms' | 'prescriptions' | 'bills' | 'history' | 'complaints' | 'supplements'
  >('book');

  const [activePatientId, setActivePatientId] = useState(currentPatientId);

  useEffect(() => {
    setActivePatientId(currentPatientId);
  }, [currentPatientId]);

  // Database snapshot
  const patient = db.getPatient(activePatientId) || db.getPatient(currentPatientId) || db.getPatients()[0];
  const linkedMembers = db.getLinkedFamilyMembers(patient.id);
  const doctors = db.getDoctors();
  const rooms = db.getRooms();
  const beds = db.getBeds();
  const appointments = db.getAppointments().filter((a) => a.patientId === patient.id);
  const consultations = db.getConsultations().filter((c) => c.patientId === patient.id);
  const bills = db.getBills().filter((b) => b.patientId === patient.id);
  const complaints = db.getPatientComplaints().filter((c) => c.patientId === patient.id);
  const dietarySupplements = db.getMedicines().filter((m) => m.type === 'Supplement');
  const rates = db.getRates();

  // Complaint & Discrepancy Submission State
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintCategory, setComplaintCategory] = useState<
    'Billed Service / Item Not Received' | 'Medication Discrepancy' | 'Nursing / Care Grievance' | 'Billing Dispute' | 'Other'
  >('Billed Service / Item Not Received');
  const [complaintDisputedItem, setComplaintDisputedItem] = useState('');
  const [complaintDisputedAmt, setComplaintDisputedAmt] = useState<number | undefined>(undefined);
  const [complaintDescription, setComplaintDescription] = useState('');
  const [complaintPriority, setComplaintPriority] = useState<'NORMAL' | 'HIGH' | 'URGENT'>('URGENT');
  const [complaintSuccessMsg, setComplaintSuccessMsg] = useState<string | null>(null);

  const handleCreateComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintSubject.trim() || !complaintDescription.trim()) return;

    db.createPatientComplaint({
      patientId: patient.id,
      patientName: patient.name,
      raisedBy: `${patient.name} (Patient)`,
      subject: complaintSubject.trim(),
      category: complaintCategory,
      description: complaintDescription.trim(),
      priority: complaintPriority,
      disputedItemDescription: complaintDisputedItem.trim() || undefined,
      disputedAmount: complaintDisputedAmt ? Number(complaintDisputedAmt) : undefined,
    });

    setComplaintSuccessMsg(
      'Grievance registered in priority queue. The Billing & Patient Care desk investigates and resolves discrepancies promptly.'
    );
    setComplaintSubject('');
    setComplaintDescription('');
    setComplaintDisputedItem('');
    setComplaintDisputedAmt(undefined);

    setTimeout(() => {
      setComplaintSuccessMsg(null);
    }, 4000);
  };

  // Family Member Modal State inside Portal
  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [depName, setDepName] = useState('');
  const [depDob, setDepDob] = useState('2018-05-12');
  const [depAge, setDepAge] = useState(8);
  const [depGender, setDepGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [depRelation, setDepRelation] = useState('Child');
  const [depBlood, setDepBlood] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('B+');
  const [depAllergies, setDepAllergies] = useState('Dust mites');

  const handleSwitchPatient = (newId: string) => {
    setActivePatientId(newId);
    if (onSelectPatient) {
      onSelectPatient(newId);
    }
  };

  const handleAddDependentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depName.trim()) return;

    const newDep = db.addDependentToAccount(patient.id, {
      name: depName.trim(),
      dob: depDob,
      age: depAge,
      gender: depGender,
      phone: patient.phone,
      email: `${depName.toLowerCase().replace(/\s+/g, '.')}@family.example.com`,
      address: patient.address,
      emergencyContact: `${patient.name} (${depRelation})`,
      emergencyPhone: patient.phone,
      bloodGroup: depBlood,
      allergies: depAllergies ? [depAllergies] : [],
      existingConditions: [],
      medicalHistory: `Dependent (${depRelation}) added from Patient Portal under account ${patient.id}`,
      insuranceProvider: patient.insuranceProvider,
      insurancePolicyNumber: patient.insurancePolicyNumber,
      relationToPrimary: depRelation,
    });

    handleSwitchPatient(newDep.id);
    setShowAddFamilyModal(false);
    setDepName('');
  };

  // Booking Form State
  const [selectedDept, setSelectedDept] = useState<string>('Cardiology');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('DOC-101');
  const [selectedDate, setSelectedDate] = useState<string>('2026-09-22');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [appointmentType, setAppointmentType] = useState<Appointment['appointmentType']>('New Consultation');
  const [symptomNotes, setSymptomNotes] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<Appointment | null>(null);

  // Reschedule Modal State
  const [reschedulingApt, setReschedulingApt] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>('2026-09-23');
  const [rescheduleSlot, setRescheduleSlot] = useState<string>('');
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  // Payment Modal State
  const [payingBill, setPayingBill] = useState<Bill | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Net Banking'>('UPI');
  const [upiVpa, setUpiVpa] = useState<string>('rahul.sharma@okaxis');
  const [cardNumber, setCardNumber] = useState<string>('4111 2222 3333 8821');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccessTxn, setPaymentSuccessTxn] = useState<string | null>(null);

  // Department list
  const departments = Array.from(new Set(doctors.map((d) => d.department)));
  const filteredDoctors = doctors.filter((d) => d.department === selectedDept);
  const activeDoctor = doctors.find((d) => d.id === selectedDoctorId) || filteredDoctors[0] || doctors[0];

  // Doctor Time Slots generation (e.g. 09:00 to 13:00 in 15m intervals)
  const timeSlots = [
    '09:00',
    '09:15',
    '09:30',
    '09:45',
    '10:00',
    '10:15',
    '10:30',
    '10:45',
    '11:00',
    '11:15',
    '11:30',
    '11:45',
    '12:00',
    '12:15',
    '12:30',
  ];

  // Existing bookings for selected doctor on selected date
  const doctorBookings = db
    .getAppointments()
    .filter(
      (a) =>
        a.doctorId === activeDoctor?.id &&
        a.appointmentDate === selectedDate &&
        a.status !== 'CANCELLED'
    );

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);

    if (!selectedSlot) {
      setBookingError('Please choose an available appointment time slot.');
      return;
    }

    const res = db.bookAppointment({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: activeDoctor.id,
      appointmentDate: selectedDate,
      timeSlot: selectedSlot,
      appointmentType,
      notes: symptomNotes,
    });

    if (!res.success) {
      setBookingError(res.error || 'Failed to book appointment.');
    } else {
      setBookingSuccess(res.appointment || null);
      setSelectedSlot('');
      setSymptomNotes('');
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
      } catch (e) {
        // ignore
      }
    }
  };

  const handleExecuteReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingApt || !rescheduleSlot) {
      setRescheduleError('Please select a valid time slot.');
      return;
    }

    const res = db.rescheduleAppointment(reschedulingApt.id, rescheduleDate, rescheduleSlot);
    if (!res.success) {
      setRescheduleError(res.error || 'Failed to reschedule.');
    } else {
      setReschedulingApt(null);
      setRescheduleSlot('');
      setRescheduleError(null);
    }
  };

  const handleCancelAppointment = (aptId: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment? The slot will immediately become available for other patients.')) {
      db.cancelAppointment(aptId);
    }
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;

    setIsProcessingPayment(true);
    setTimeout(() => {
      const res = db.processPayment({
        billId: payingBill.id,
        paymentMethod,
        upiVpa: paymentMethod === 'UPI' ? upiVpa : undefined,
        cardNumber: paymentMethod === 'Card' ? cardNumber : undefined,
      });

      setIsProcessingPayment(false);
      if (res.success && res.transactionId) {
        setPaymentSuccessTxn(res.transactionId);
        try {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch (e) {
          // ignore
        }
      }
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Returning / Navigation Options Bar */}
      <ReturningBar
        currentPortal="patient"
        currentRole="patient"
        onNavigate={(portal, role) => {
          if (onNavigatePortal) onNavigatePortal(portal, role);
        }}
        pageTitle={`Patient Portal — ${patient.name}`}
        badgeText={`${patient.id} • ${patient.age}y/${patient.gender}`}
        onOpenAiSidebar={onOpenAiSidebar}
      />

      {/* Patient Dossier Header Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-black text-2xl shrink-0">
              {patient.name.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-tight">{patient.name}</h1>
                <span className="bg-sky-500/20 text-sky-200 border border-sky-400/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold tracking-wider">
                  {patient.id}
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  Blood: {patient.bloodGroup}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                <span>{patient.age} yrs, {patient.gender}</span>
                <span>• {patient.phone}</span>
                <span>• Insurance: {patient.insuranceProvider}</span>
              </p>
              {patient.allergies.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-[11px] uppercase tracking-wider text-rose-300 font-bold">Allergies:</span>
                  <div className="flex gap-1.5">
                    {patient.allergies.map((all, i) => (
                      <span key={i} className="text-[11px] bg-rose-500/20 text-rose-200 px-2 py-0.5 rounded-md border border-rose-500/30">
                        {all}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10">
            <div className="text-center px-3 border-r border-white/10">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Appointments</span>
              <span className="text-lg font-bold text-white">{appointments.length}</span>
            </div>
            <div className="text-center px-3 border-r border-white/10">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Prescriptions</span>
              <span className="text-lg font-bold text-white">{consultations.length}</span>
            </div>
            <div className="text-center px-3">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Unpaid Bills</span>
              <span className="text-lg font-bold text-amber-300">
                {bills.filter((b) => b.status === 'PENDING').length}
              </span>
            </div>
          </div>
        </div>

        {/* Multi-Patient Family Account Switcher Bar */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-300 font-bold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-300" />
              <span>Family Members on this Account:</span>
            </span>
            {linkedMembers.map((m) => {
              const isCurrent = m.id === patient.id;
              return (
                <button
                  key={m.id}
                  id={`btn-switch-family-${m.id}`}
                  onClick={() => handleSwitchPatient(m.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-white text-slate-900 shadow-sm font-bold ring-2 ring-sky-300'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <span>{m.name}</span>
                  <span className="text-[10px] opacity-75">({m.relationToPrimary || 'Self'})</span>
                  {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>
              );
            })}
          </div>

          <button
            id="btn-add-family-member-portal"
            onClick={() => setShowAddFamilyModal(true)}
            className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Family Member to this ID</span>
          </button>
        </div>
      </div>

      {/* Add Family Member Modal */}
      {showAddFamilyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Add Family Member / Dependent</h3>
                <p className="text-xs text-slate-500">Link a spouse, child, or parent to account ID: {patient.id}</p>
              </div>
              <button
                onClick={() => setShowAddFamilyModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDependentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  value={depName}
                  onChange={(e) => setDepName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Date of Birth (DOB) *</label>
                  <input
                    type="date"
                    required
                    value={depDob}
                    onChange={(e) => {
                      setDepDob(e.target.value);
                      const yr = new Date(e.target.value).getFullYear();
                      if (!isNaN(yr)) setDepAge(Math.max(0, 2026 - yr));
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Age (Years)</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={depAge}
                    onChange={(e) => setDepAge(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Gender</label>
                  <select
                    value={depGender}
                    onChange={(e) => setDepGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Relation</label>
                  <select
                    value={depRelation}
                    onChange={(e) => setDepRelation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Blood Group</label>
                  <select
                    value={depBlood}
                    onChange={(e) => setDepBlood(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Known Allergies (if any)</label>
                <input
                  type="text"
                  value={depAllergies}
                  onChange={(e) => setDepAllergies(e.target.value)}
                  placeholder="e.g. Dust mites, Penicillin, or None"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFamilyModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
                >
                  Add Dependent &amp; Switch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('book')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'book'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Book Appointment</span>
        </button>

        <button
          onClick={() => setActiveTab('appointments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'appointments'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck2 className="w-4 h-4" />
          <span>My Appointments ({appointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('rooms')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'rooms'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Room &amp; Ward Availability</span>
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'prescriptions'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Prescriptions &amp; Consultations</span>
        </button>

        <button
          onClick={() => setActiveTab('bills')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'bills'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Bills &amp; Payments</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'history'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Longitudinal Medical Record</span>
        </button>

        <button
          id="tab-patient-complaints"
          onClick={() => setActiveTab('complaints')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all relative ${
            activeTab === 'complaints'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-300" />
          <span>Report Discrepancy &amp; Grievances</span>
          {complaints.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
              {complaints.length}
            </span>
          )}
        </button>

        <button
          id="tab-patient-supplements"
          onClick={() => setActiveTab('supplements')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'supplements'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
          }`}
        >
          <Leaf className="w-4 h-4 text-emerald-400" />
          <span>Dietary Supplements ({dietarySupplements.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: BOOK APPOINTMENT MODULE (STRICT NO DOUBLE BOOKING CHECK) */}
      {/* ========================================================================= */}
      {activeTab === 'book' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Doctor Selection & Department */}
          <div className="lg:col-span-5 space-y-5">
            {/* Department Selection */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                1. Select Department
              </label>
              <div className="flex flex-wrap gap-2">
                {departments.map((dept) => (
                  <button
                    key={dept}
                    onClick={() => {
                      setSelectedDept(dept);
                      const docs = doctors.filter((d) => d.department === dept);
                      if (docs.length > 0) setSelectedDoctorId(docs[0].id);
                      setSelectedSlot('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedDept === dept
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            {/* Doctor Selection Card List */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                2. Select Specialist Doctor ({filteredDoctors.length} available)
              </label>
              <div className="space-y-2.5">
                {filteredDoctors.map((doc) => {
                  const isSelected = doc.id === activeDoctor?.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => {
                        setSelectedDoctorId(doc.id);
                        setSelectedSlot('');
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sky-50/70 border-sky-400 ring-1 ring-sky-300'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{doc.name}</h4>
                          <p className="text-xs text-sky-700 font-medium">{doc.specialization}</p>
                          <p className="text-[11px] text-slate-500 mt-1">{doc.qualification}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-slate-900 block">₹{doc.consultationFee}</span>
                          <span className="text-[10px] text-slate-500">Consultation Fee</span>
                        </div>
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Clinic: {doc.roomClinic}</span>
                        <span>Working: {doc.shiftStart} – {doc.shiftEnd}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Date, Dynamic Slot Grid & Confirmation */}
          <div className="lg:col-span-7 space-y-5">
            <form
              onSubmit={handleBookAppointment}
              className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-5"
            >
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  3. Select Date &amp; Check Real-Time Slot Availability
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Slot availability is verified against real-time relational constraints to prevent double-booking.
                </p>
              </div>

              {/* Date Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="apt-date" className="text-xs font-semibold text-slate-700 block mb-1">
                    Consultation Date
                  </label>
                  <input
                    id="apt-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedSlot('');
                    }}
                    className="w-full text-xs font-medium border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label htmlFor="apt-type" className="text-xs font-semibold text-slate-700 block mb-1">
                    Appointment Type
                  </label>
                  <select
                    id="apt-type"
                    value={appointmentType}
                    onChange={(e) => setAppointmentType(e.target.value as any)}
                    className="w-full text-xs font-medium border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="New Consultation">New Consultation</option>
                    <option value="Follow-up">Follow-up Review</option>
                    <option value="Routine Checkup">Routine Preventive Checkup</option>
                    <option value="Emergency">Urgent OPD Attention</option>
                  </select>
                </div>
              </div>

              {/* Slot Grid with 🟢 Available & 🔴 Booked markers */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Available Time Slots for {activeDoctor?.name}
                  </span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Available
                    </span>
                    <span className="flex items-center gap-1 text-rose-700 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Booked
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {timeSlots.map((slot) => {
                    const isBooked = doctorBookings.some((b) => b.timeSlot === slot);
                    const isSelected = selectedSlot === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setBookingError(null);
                        }}
                        className={`py-2 px-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all ${
                          isBooked
                            ? 'bg-rose-50 border border-rose-200 text-rose-400 cursor-not-allowed opacity-75'
                            : isSelected
                            ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
                            : 'bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-800'
                        }`}
                      >
                        <span className="font-mono text-xs">{slot}</span>
                        <span className="text-[9px] mt-0.5 font-medium">
                          {isBooked ? '🔴 Booked' : isSelected ? 'Selected' : '🟢 Free'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chief Complaints / Notes */}
              <div>
                <label htmlFor="apt-symptoms" className="text-xs font-semibold text-slate-700 block mb-1">
                  Symptoms or Reason for Visit (Optional)
                </label>
                <textarea
                  id="apt-symptoms"
                  rows={2}
                  value={symptomNotes}
                  onChange={(e) => setSymptomNotes(e.target.value)}
                  placeholder="e.g. Mild palpitations after running, breathlessness for 3 days..."
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Concurrency Error Banner */}
              {bookingError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Booking Conflict:</strong>
                    <span>{bookingError}</span>
                  </div>
                </div>
              )}

              {/* Success Notification Banner */}
              {bookingSuccess && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-900 text-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <strong className="block font-bold text-sm">
                      Appointment Confirmed! Token #{bookingSuccess.tokenNumber}
                    </strong>
                    <p className="text-emerald-800 leading-snug">
                      Your appointment with <strong>{bookingSuccess.doctorName}</strong> has been saved with ID{' '}
                      <span className="font-mono font-bold">{bookingSuccess.id}</span> on{' '}
                      <strong>{bookingSuccess.appointmentDate}</strong> at{' '}
                      <strong>{bookingSuccess.timeSlot}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <div className="text-xs text-slate-500">
                  Total Payable at Desk/Online:{' '}
                  <span className="font-bold text-slate-900">₹{activeDoctor?.consultationFee}</span>
                </div>
                <button
                  id="btn-confirm-appointment"
                  type="submit"
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" />
                  <span>Confirm Appointment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MY APPOINTMENTS LIST (WITH RESCHEDULE & CANCEL) */}
      {/* ========================================================================= */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">My Appointments</h3>
            <button
              onClick={() => setActiveTab('book')}
              className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              <span>+ Book New Appointment</span>
            </button>
          </div>

          {appointments.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No appointments recorded yet.</p>
              <p className="text-xs text-slate-500 mt-1">Book your first doctor consultation to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appointments.map((apt) => {
                const isConfirmed = apt.status === 'CONFIRMED' || apt.status === 'WAITING';
                return (
                  <div
                    key={apt.id}
                    className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3 relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-500">{apt.id}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              apt.status === 'CONFIRMED'
                                ? 'bg-sky-100 text-sky-800'
                                : apt.status === 'WAITING'
                                ? 'bg-amber-100 text-amber-800'
                                : apt.status === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {apt.status}
                          </span>
                          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Token #{apt.tokenNumber}
                          </span>
                        </div>
                        <h4 className="font-bold text-base text-slate-900 mt-1">{apt.doctorName}</h4>
                        <p className="text-xs text-sky-700 font-medium">{apt.department} • {apt.appointmentType}</p>
                      </div>

                      <div className="text-right shrink-0 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                          <Calendar className="w-3.5 h-3.5 text-sky-600" />
                          <span>{apt.appointmentDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mt-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="font-mono">{apt.timeSlot}</span>
                        </div>
                      </div>
                    </div>

                    {apt.notes && (
                      <p className="text-xs bg-slate-50 p-2.5 rounded-lg text-slate-600 border border-slate-100">
                        <span className="font-semibold text-slate-700">Notes: </span>
                        {apt.notes}
                      </p>
                    )}

                    {/* Actions */}
                    {isConfirmed && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setReschedulingApt(apt);
                            setRescheduleDate(apt.appointmentDate);
                            setRescheduleSlot('');
                            setRescheduleError(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(apt.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedulingApt && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Reschedule Appointment</h3>
                <p className="text-xs text-slate-500">With {reschedulingApt.doctorName}</p>
              </div>
              <button
                onClick={() => setReschedulingApt(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteReschedule} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Select New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-300 rounded-lg px-3 py-2 bg-slate-50"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Select New Time Slot</label>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                  {timeSlots.map((slot) => {
                    const isOccupied = db
                      .getAppointments()
                      .some(
                        (a) =>
                          a.id !== reschedulingApt.id &&
                          a.doctorId === reschedulingApt.doctorId &&
                          a.appointmentDate === rescheduleDate &&
                          a.timeSlot === slot &&
                          a.status !== 'CANCELLED'
                      );
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isOccupied}
                        onClick={() => setRescheduleSlot(slot)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                          isOccupied
                            ? 'bg-rose-50 text-rose-300 border border-rose-100 cursor-not-allowed'
                            : rescheduleSlot === slot
                            ? 'bg-sky-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {rescheduleError && (
                <p className="text-xs text-rose-600 font-semibold">{rescheduleError}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReschedulingApt(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!rescheduleSlot}
                  className="px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-lg shadow-xs hover:bg-sky-700 disabled:opacity-50"
                >
                  Confirm Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ROOM & WARD AVAILABILITY EXPLORER */}
      {/* ========================================================================= */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div>
            <h3 className="font-bold text-base text-slate-900">Hospital Ward &amp; Bed Occupancy Matrix</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live room status dynamically synchronized with patient admissions, multi-day bookings, and discharges.
            </p>
          </div>

          {/* Rate Card Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rates
              .filter((r) => r.category === 'Room')
              .map((r) => (
                <div key={r.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    {r.name}
                  </span>
                  <span className="text-lg font-black text-slate-900 block mt-1">₹{r.rate.toLocaleString('en-IN')}</span>
                  <span className="text-[11px] text-slate-500">{r.unit}</span>
                </div>
              ))}
          </div>

          {/* Ward Rooms Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((room) => {
              const roomBeds = beds.filter((b) => b.roomId === room.id);
              const isFull = room.occupiedBeds >= room.totalBeds;

              return (
                <div
                  key={room.id}
                  className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-slate-900">Room {room.roomNumber}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {room.wardType} Ward
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">Floor {room.floor} • Daily: ₹{room.dailyRate}</p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isFull
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isFull ? '🔴 Fully Occupied' : '🟢 Available'}
                    </span>
                  </div>

                  {/* Bed Level Visualization */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Bed Level Status:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {roomBeds.map((bed) => (
                        <div
                          key={bed.id}
                          className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                            bed.isOccupied
                              ? 'bg-rose-50 border-rose-200 text-rose-900'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          }`}
                        >
                          <div className="truncate">
                            <span className="font-bold block text-[11px]">{bed.bedNumber}</span>
                            <span className="text-[10px] text-slate-500 truncate block">
                              {bed.isOccupied ? `Occupied (${bed.currentPatientName?.split(' ')[0] || 'Patient'})` : 'Vacant'}
                            </span>
                          </div>
                          <span className="text-xs">{bed.isOccupied ? '🔴' : '🟢'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PRESCRIPTIONS & CONSULTATIONS */}
      {/* ========================================================================= */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          <h3 className="font-bold text-base text-slate-900">Doctor Consultations &amp; Prescriptions</h3>

          {consultations.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
              <Stethoscope className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No consultations logged yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Consultation notes and digital prescriptions will appear here once finalized by your doctor.
              </p>
            </div>
          ) : (
            consultations.map((con) => (
              <div
                key={con.id}
                className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{con.doctorName}</span>
                      <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                        {con.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{con.date}</p>
                  </div>
                  {con.followUpDate && (
                    <div className="text-xs bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1.5 rounded-lg">
                      <span className="font-semibold">Follow-up: </span>
                      <span>{con.followUpDate}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Reported Symptoms:</span>
                    <p className="text-slate-600">{con.symptoms}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Clinical Diagnosis:</span>
                    <p className="text-slate-900 font-semibold">{con.diagnosis}</p>
                  </div>
                </div>

                {/* Prescribed Medications */}
                <div>
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                    Prescribed Medications &amp; Pharmacy Dispensation Status:
                  </span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {con.prescriptions.map((p) => (
                      <div key={p.id} className="p-3 bg-white flex items-center justify-between gap-4 text-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">{p.medicineName}</span>
                          <span className="text-slate-500 text-[11px]">
                            {p.dosage} • Duration: {p.duration} ({p.quantity} units)
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                              p.dispensed
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.dispensed ? '✓ Dispensed by Pharmacy' : '⏳ Awaiting Dispensation'}
                          </span>
                          <span className="text-[11px] text-slate-600 font-medium block mt-0.5">
                            ₹{p.totalPrice}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: BILLS & SIMULATED ONLINE PAYMENT */}
      {/* ========================================================================= */}
      {activeTab === 'bills' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900">Hospital Billing &amp; Invoices</h3>
              <p className="text-xs text-slate-500">
                Aggregates consultations, room charges, dispensed pharmacy items, and diagnostics.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bills.map((bill) => {
              const isPaid = bill.status === 'PAID';
              return (
                <div
                  key={bill.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-black text-slate-900">Invoice #{bill.id}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isPaid ? '✓ PAID' : 'PENDING PAYMENT'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">Issued: {bill.billDate}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900 block">
                          ₹{bill.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-400">Includes 5% GST</span>
                      </div>
                    </div>

                    {/* Itemized Breakdown Table */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                          <tr>
                            <th className="py-2 px-3">Description</th>
                            <th className="py-2 px-2 text-right">Qty</th>
                            <th className="py-2 px-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {bill.items.map((item) => (
                            <tr key={item.id}>
                              <td className="py-2 px-3">
                                <span className="font-medium text-slate-900 block">{item.description}</span>
                                <span className="text-[10px] text-slate-400">{item.category}</span>
                              </td>
                              <td className="py-2 px-2 text-right font-mono">{item.quantity}</td>
                              <td className="py-2 px-3 text-right">
                                <span className="font-mono font-medium block">₹{item.totalPrice}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setComplaintSubject(`Disputed Charge: ${item.description}`);
                                    setComplaintCategory('Billed Service / Item Not Received');
                                    setComplaintDisputedItem(item.description);
                                    setComplaintDisputedAmt(item.totalPrice);
                                    setActiveTab('complaints');
                                  }}
                                  className="text-[10px] text-amber-600 hover:text-amber-800 font-bold underline cursor-pointer"
                                >
                                  Dispute
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl space-y-1 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="font-mono font-medium">₹{bill.subtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Applicable Taxes (5% GST):</span>
                        <span className="font-mono font-medium">₹{bill.taxAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                        <span>Total Payable:</span>
                        <span className="font-mono text-sm">₹{bill.totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {isPaid && bill.transactionId && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-0.5">
                        <span className="font-bold block">Payment Receipt Details:</span>
                        <p className="font-mono text-[11px]">Txn ID: {bill.transactionId}</p>
                        <p className="text-[11px]">Settled via: {bill.paymentMethod} at {bill.paidAt}</p>
                      </div>
                    )}
                  </div>

                  {/* Payment CTA and Dispute CTA */}
                  <div className="flex gap-2">
                    <button
                      id={`btn-dispute-bill-${bill.id}`}
                      type="button"
                      onClick={() => {
                        setComplaintSubject(`Grievance on Bill #${bill.id}`);
                        setComplaintCategory('Billing Dispute');
                        setComplaintDisputedAmt(bill.totalAmount);
                        setActiveTab('complaints');
                      }}
                      className="py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-xl border border-amber-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Report Discrepancy</span>
                    </button>
                    {!isPaid && (
                      <button
                        id={`btn-pay-${bill.id}`}
                        onClick={() => {
                          setPayingBill(bill);
                          setPaymentSuccessTxn(null);
                        }}
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay Total (₹{bill.totalAmount.toLocaleString('en-IN')})</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Simulated Payment Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Online Payment Gateway</h3>
                <p className="text-xs text-slate-500">Bill #{payingBill.id} • MediQueue Hospital</p>
              </div>
              <button
                onClick={() => setPayingBill(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            {paymentSuccessTxn ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-black text-slate-900">Payment Successful!</h4>
                <p className="text-xs text-slate-600">
                  Your hospital bill has been marked as <strong>PAID</strong>. The central database has recorded this transaction.
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border font-mono text-xs text-slate-700">
                  Reference: {paymentSuccessTxn}
                </div>
                <button
                  onClick={() => {
                    setPayingBill(null);
                    setPaymentSuccessTxn(null);
                  }}
                  className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-slate-800 cursor-pointer"
                >
                  Close &amp; View Receipt
                </button>
              </div>
            ) : (
              <form onSubmit={handleExecutePayment} className="space-y-4">
                {/* Total amount reminder */}
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-sky-900">Total Amount Due:</span>
                  <span className="text-xl font-black text-sky-900 font-mono">
                    ₹{payingBill.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Method selector */}
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                    Select Payment Method:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Card', 'Net Banking'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                          paymentMethod === m
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Method inputs */}
                {paymentMethod === 'UPI' && (
                  <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <QrCode className="w-12 h-12 text-slate-800 bg-white p-1 rounded-lg border border-slate-200 shrink-0" />
                      <div className="text-xs text-slate-600">
                        <span className="font-bold text-slate-900 block">Scan QR Code or enter VPA</span>
                        <span>Supported: Google Pay, PhonePe, Paytm, BHIM</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">UPI ID / VPA</label>
                      <input
                        type="text"
                        value={upiVpa}
                        onChange={(e) => setUpiVpa(e.target.value)}
                        className="w-full text-xs font-mono border border-slate-300 rounded-lg px-3 py-2 bg-white"
                        placeholder="username@bank"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'Card' && (
                  <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Card Number (Simulated)</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full text-xs font-mono border border-slate-300 rounded-lg px-3 py-2 bg-white"
                        placeholder="XXXX XXXX XXXX XXXX"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">Valid Thru</label>
                        <input
                          type="text"
                          defaultValue="08/29"
                          className="w-full text-xs font-mono border border-slate-300 rounded-lg px-3 py-2 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">CVV</label>
                        <input
                          type="password"
                          defaultValue="782"
                          maxLength={3}
                          className="w-full text-xs font-mono border border-slate-300 rounded-lg px-3 py-2 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'Net Banking' && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">Select Bank</label>
                    <select className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white">
                      <option>HDFC Bank</option>
                      <option>State Bank of India (SBI)</option>
                      <option>ICICI Bank</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Simulated safe payment sandbox. No real money or credentials stored.</span>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPayingBill(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-process-payment-submit"
                    type="submit"
                    disabled={isProcessingPayment}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing with Bank...</span>
                      </>
                    ) : (
                      <>
                        <span>Pay ₹{payingBill.totalAmount.toLocaleString('en-IN')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: LONGITUDINAL MEDICAL RECORD */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-base text-slate-900">Longitudinal Medical History &amp; Profile</h3>
            <p className="text-xs text-slate-500">
              Permanent digital medical record assigned to ID {patient.id}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Demographics</h4>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
                <div className="flex justify-between"><span className="text-slate-500">Full Name:</span><span className="font-semibold text-slate-900">{patient.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">DOB / Age:</span><span className="font-semibold text-slate-900">{patient.dob} ({patient.age} yrs)</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Gender:</span><span className="font-semibold text-slate-900">{patient.gender}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Blood Group:</span><span className="font-bold text-rose-600">{patient.bloodGroup}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Registered On:</span><span className="font-semibold text-slate-900">{patient.registrationDate}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Address:</span><span className="font-medium text-slate-900 text-right max-w-xs">{patient.address}</span></div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Emergency &amp; Insurance</h4>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
                <div className="flex justify-between"><span className="text-slate-500">Emergency Contact:</span><span className="font-semibold text-slate-900">{patient.emergencyContact}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Emergency Phone:</span><span className="font-semibold text-slate-900">{patient.emergencyPhone}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Insurance Provider:</span><span className="font-semibold text-slate-900">{patient.insuranceProvider}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Policy Number:</span><span className="font-mono font-semibold text-slate-900">{patient.insurancePolicyNumber}</span></div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Clinical Background &amp; Chronic Notes</h4>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
              <p><strong>Past Medical &amp; Surgical History:</strong> {patient.medicalHistory}</p>
              <p className="mt-2"><strong>Existing Conditions:</strong> {patient.existingConditions.join(', ') || 'None reported'}</p>
              <p className="mt-2"><strong>Known Allergies:</strong> {patient.allergies.join(', ') || 'No known drug allergies'}</p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: PATIENT GRIEVANCE & DISCREPANCY REPORTING DESK */}
      {/* ========================================================================= */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-5 rounded-2xl border border-amber-200/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Patient Discrepancy &amp; Grievance Redressal</h3>
                <p className="text-xs text-slate-600">
                  If an item was mistakenly billed, a medication or procedure was not received, or you notice a discrepancy, report it here. Our billing officers audit records and issue instant ledger credit adjustments.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Submit New Complaint Form */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900">Submit New Discrepancy / Grievance</h4>
                <p className="text-[11px] text-slate-500">
                  Logged directly to the Chief Billing Officer &amp; Nursing Supervisor.
                </p>
              </div>

              {complaintSuccessMsg && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{complaintSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateComplaintSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subject / Summary *</label>
                  <input
                    type="text"
                    required
                    value={complaintSubject}
                    onChange={(e) => setComplaintSubject(e.target.value)}
                    placeholder="e.g. Billed for dressing kit not administered"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discrepancy Category *</label>
                  <select
                    value={complaintCategory}
                    onChange={(e) => setComplaintCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="Billed Service / Item Not Received">Billed Service / Item Not Received</option>
                    <option value="Medication Discrepancy">Medication Discrepancy</option>
                    <option value="Billing Dispute">Billing Dispute / Rate Discrepancy</option>
                    <option value="Nursing / Care Grievance">Nursing / Bedside Care Grievance</option>
                    <option value="Other">Other Operational Matter</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Disputed Item / Charge</label>
                    <input
                      type="text"
                      value={complaintDisputedItem}
                      onChange={(e) => setComplaintDisputedItem(e.target.value)}
                      placeholder="e.g. IV Saline or Bed Day"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Disputed Amount (₹)</label>
                    <input
                      type="number"
                      value={complaintDisputedAmt ?? ''}
                      onChange={(e) => setComplaintDisputedAmt(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="e.g. 350"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priority</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['NORMAL', 'HIGH', 'URGENT'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setComplaintPriority(p)}
                        className={`py-1.5 rounded-lg font-bold text-[11px] border transition-all cursor-pointer ${
                          complaintPriority === p
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Detailed Explanation *</label>
                  <textarea
                    rows={4}
                    required
                    value={complaintDescription}
                    onChange={(e) => setComplaintDescription(e.target.value)}
                    placeholder="Describe what occurred, dates, and why you believe this charge or service needs adjustment..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <button
                  id="btn-submit-complaint"
                  type="submit"
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Submit Grievance for Audit</span>
                </button>
              </form>
            </div>

            {/* List of Previous Grievances & Status */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-slate-900">Your Discrepancy Tracking Log</h4>
                <span className="text-xs text-slate-500 font-mono">{complaints.length} Reported</span>
              </div>

              {complaints.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto opacity-75" />
                  <p className="text-xs font-semibold text-slate-600">No discrepancies or disputes raised.</p>
                  <p className="text-[11px] text-slate-400">
                    If you observe an unexpected charge on your bill, use the "Dispute" button on the bill or the form on the left.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {complaints.map((cmp) => {
                    const isResolved = cmp.status === 'RESOLVED' || cmp.status === 'REFUNDED_CREDITED';

                    return (
                      <div
                        key={cmp.id}
                        className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 ${
                          isResolved ? 'border-emerald-200 bg-emerald-50/10' : 'border-amber-200 bg-amber-50/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{cmp.subject}</span>
                              <span
                                className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                  cmp.priority === 'URGENT'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {cmp.priority}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              ID: {cmp.id} • Category: {cmp.category} • Filed: {cmp.createdAt}
                            </p>
                          </div>

                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              isResolved
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                          >
                            {cmp.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-100 italic">
                          "{cmp.description}"
                        </p>

                        {cmp.disputedItemDescription && (
                          <div className="flex justify-between items-center text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <span>Disputed Item: {cmp.disputedItemDescription}</span>
                            {cmp.disputedAmount && (
                              <span className="font-mono font-bold text-rose-600">₹{cmp.disputedAmount}</span>
                            )}
                          </div>
                        )}

                        {isResolved && (
                          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                            <div className="flex items-center gap-1.5 font-bold">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Resolution by {cmp.resolvedBy}</span>
                            </div>
                            <p className="text-slate-700 italic text-[11px]">"{cmp.resolutionNotes}"</p>
                            {cmp.refundAmount && (
                              <div className="pt-1 font-bold text-emerald-800 flex items-center justify-between border-t border-emerald-200 text-[11px]">
                                <span>Credit Adjustment Applied to Invoice:</span>
                                <span className="font-mono text-sm font-black">₹{cmp.refundAmount}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: DOCTOR-RECOMMENDED DIETARY SUPPLEMENTS */}
      {/* ========================================================================= */}
      {activeTab === 'supplements' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent p-5 rounded-2xl border border-emerald-200/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-800 flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Hospital Dietary Supplement Formulary</h3>
                <p className="text-xs text-slate-600">
                  Formulations and wellness supplements recommended by hospital physicians. Available directly at the central pharmacy dispensary.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {dietarySupplements.map((sup) => {
              const stock = sup.stockQuantity ?? sup.stock ?? 0;
              const reorder = sup.reorderThreshold ?? sup.reorderLevel ?? 0;
              const isLow = stock <= reorder;

              return (
                <div
                  key={sup.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider block w-fit mb-1">
                          🌿 Dietary Supplement
                        </span>
                        <h4 className="font-black text-sm text-slate-900">{sup.name}</h4>
                        <p className="text-xs text-slate-500 italic">{sup.genericName}</p>
                      </div>
                      <span className="font-mono text-sm font-black text-slate-900">₹{sup.unitPrice}</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Unit Dispensation:</span>
                        <span className="font-semibold text-slate-800">{sup.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pharmacy Stock:</span>
                        <span
                          className={`font-mono font-bold ${
                            isLow ? 'text-amber-600' : 'text-emerald-700'
                          }`}
                        >
                          {stock > 0 ? `${stock} in stock` : 'Out of Stock'}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 space-y-1">
                      <p className="font-semibold text-slate-700">Physician Recommendation:</p>
                      <p className="italic">
                        {sup.name.includes('Vitamin D3') && 'Advised for bone mineral density, neuromuscular support, and calcium absorption.'}
                        {sup.name.includes('Omega-3') && 'Advised for cardiovascular health, lipid control, and anti-inflammatory cellular balance.'}
                        {sup.name.includes('CoQ10') && 'Advised for myocardial cellular energetics and cellular oxidative recovery.'}
                        {sup.name.includes('Multivitamin') && 'Broad-spectrum micronutrient supplementation for convalescence and nutritional optimization.'}
                        {sup.name.includes('Iron') && 'Indicated for hemoglobin synthesis and fatigue recovery during medical rounds.'}
                        {!['Vitamin D3', 'Omega-3', 'CoQ10', 'Multivitamin', 'Iron'].some(k => sup.name.includes(k)) &&
                          'Recommended during doctor outpatient and inpatient consultations for therapeutic support.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 block text-center">
                      Prescribed via Dr. Consultation Desk • Dispensed at Hospital Pharmacy
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

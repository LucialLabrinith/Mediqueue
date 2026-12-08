import React, { useState } from 'react';
import {
  UserCheck,
  UserPlus,
  Calendar,
  Bed,
  CheckCircle2,
  Clock,
  Search,
  Check,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { Patient, Doctor, Room, Bed as BedType, Admission } from '../../types';

export const ReceptionWorkspace: React.FC = () => {
  const [receptionSubTab, setReceptionSubTab] = useState<
    'registration' | 'book-appointment' | 'admission-desk'
  >('registration');

  const patients = db.getPatients();
  const doctors = db.getDoctors();
  const rooms = db.getRooms();
  const beds = db.getBeds();
  const admissions = db.getAdmissions();

  // Registration State
  const [regName, setRegName] = useState('');
  const [regDob, setRegDob] = useState('1994-06-18');
  const [regAge, setRegAge] = useState(32);
  const [regGender, setRegGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [regPhone, setRegPhone] = useState('9876543210');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('Flat 402, Green Park Avenue');
  const [regBlood, setRegBlood] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('B+');
  const [regSuccessMsg, setRegSuccessMsg] = useState<string | null>(null);

  // Book OPD Appointment State
  const [bookPtId, setBookPtId] = useState<string>(patients[0]?.id || 'PT-2026-00452');
  const [bookDoctorId, setBookDoctorId] = useState<string>(doctors[0]?.id || 'DOC-101');
  const [bookDate, setBookDate] = useState('2026-09-23');
  const [bookSlot, setBookSlot] = useState('10:30');
  const [bookNotes, setBookNotes] = useState('General health examination and evaluation');
  const [bookSuccessMsg, setBookSuccessMsg] = useState<string | null>(null);

  // Admission Desk State
  const [admitPtId, setAdmitPtId] = useState<string>(patients[0]?.id || 'PT-2026-00452');
  const [admitRoomId, setAdmitRoomId] = useState<string>(rooms[0]?.id || 'RM-101');
  const [admitBedId, setAdmitBedId] = useState<string>('');
  const [admitDays, setAdmitDays] = useState<number>(3);
  const [admitDocId, setAdmitDocId] = useState<string>(doctors[0]?.id || 'DOC-101');
  const [admitReason, setAdmitReason] = useState('Post-operative monitoring and IV antibiotic therapy');
  const [admitSuccessMsg, setAdmitSuccessMsg] = useState<string | null>(null);

  const availableBedsForRoom = beds.filter((b) => b.roomId === admitRoomId && !b.isOccupied);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return;

    const newPt = db.registerPatient({
      name: regName.trim(),
      dob: regDob,
      age: Number(regAge),
      gender: regGender,
      bloodGroup: regBlood,
      phone: regPhone,
      email: regEmail || `${regName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      address: regAddress,
      emergencyContact: 'Family Member',
      emergencyPhone: regPhone,
      insuranceProvider: 'Star Health Care',
      insurancePolicyNumber: `STAR-${Math.floor(100000 + Math.random() * 900000)}`,
      medicalHistory: 'No prior hospital admissions',
      existingConditions: [],
      allergies: [],
    });

    setRegSuccessMsg(`Patient Registered! Permanent ID: ${newPt.id} generated for ${newPt.name}.`);
    setRegName('');
    setTimeout(() => {
      setRegSuccessMsg(null);
    }, 2500);
  };

  const handleBookAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === bookPtId);
    const doc = doctors.find((d) => d.id === bookDoctorId);
    if (!pt || !doc) return;

    const res = db.bookAppointment({
      patientId: pt.id,
      patientName: pt.name,
      doctorId: doc.id,
      doctorName: doc.name,
      department: doc.department,
      appointmentDate: bookDate,
      timeSlot: bookSlot,
      symptomNotes: bookNotes,
    });

    if (res.success) {
      setBookSuccessMsg(
        `Appointment Booked! Token #${res.appointment?.tokenNumber} for Dr. ${doc.name} at ${bookSlot} on ${bookDate}.`
      );
      setTimeout(() => {
        setBookSuccessMsg(null);
      }, 2500);
    } else {
      alert(res.error || 'Booking failed');
    }
  };

  const handleAdmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBed = availableBedsForRoom[0];
    if (!targetBed) {
      alert('No beds available in selected room. Please choose another room.');
      return;
    }

    const res = db.admitPatient({
      patientId: admitPtId,
      roomId: admitRoomId,
      bedId: admitBedId || targetBed.id,
      initialDays: Number(admitDays),
      attendingDoctorId: admitDocId,
      reasonForAdmission: admitReason,
    });

    if (res.success) {
      setAdmitSuccessMsg(`Patient successfully admitted to Room ${admitRoomId}, Bed ${targetBed.bedNumber}! Room rate will auto-accrue.`);
      setTimeout(() => {
        setAdmitSuccessMsg(null);
      }, 2500);
    } else {
      alert(res.error || 'Admission failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Reception Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 text-white shadow-sm border border-emerald-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-inner">
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Priya Nair</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  Front-Desk Registration &amp; Admission Concierge
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-1">
                Central Ingestion • Token Generation • Room Allocation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-300 block">Registered Patients</span>
              <span className="text-lg font-black">{patients.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-300 block">Active Admissions</span>
              <span className="text-lg font-black">{admissions.filter(a => a.status === 'ADMITTED').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-reception-register"
          onClick={() => setReceptionSubTab('registration')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            receptionSubTab === 'registration'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Patient Registration (New ID)</span>
        </button>

        <button
          id="btn-reception-book"
          onClick={() => setReceptionSubTab('book-appointment')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            receptionSubTab === 'book-appointment'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Book OPD Appointment &amp; Token</span>
        </button>

        <button
          id="btn-reception-admit"
          onClick={() => setReceptionSubTab('admission-desk')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            receptionSubTab === 'admission-desk'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bed className="w-4 h-4" />
          <span>In-Patient Admission Desk</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: PATIENT REGISTRATION */}
      {/* ========================================================================= */}
      {receptionSubTab === 'registration' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">New Patient Registration Desk</h3>
            <p className="text-xs text-slate-500">
              Creates a permanent digital dossier ID. Family members can be linked to this primary account ID.
            </p>
          </div>

          {regSuccessMsg && (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{regSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g. Ananya Patel"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={regDob}
                  onChange={(e) => {
                    setRegDob(e.target.value);
                    const yr = new Date(e.target.value).getFullYear();
                    if (!isNaN(yr)) setRegAge(Math.max(0, 2026 - yr));
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Age (Years)</label>
                <input
                  type="number"
                  value={regAge}
                  onChange={(e) => setRegAge(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Gender *</label>
                <select
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Blood Group *</label>
                <select
                  value={regBlood}
                  onChange={(e) => setRegBlood(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-bold text-rose-600"
                >
                  {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Residential Address</label>
              <input
                type="text"
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              />
            </div>

            <button
              id="btn-submit-registration"
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Generate Patient ID &amp; Register</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: BOOK OPD APPOINTMENT */}
      {/* ========================================================================= */}
      {receptionSubTab === 'book-appointment' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Book Walk-in / OPD Appointment</h3>
            <p className="text-xs text-slate-500">Assign doctor time slot and generate OPD Token.</p>
          </div>

          {bookSuccessMsg && (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{bookSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleBookAppointmentSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Patient *</label>
              <select
                value={bookPtId}
                onChange={(e) => setBookPtId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id}) — {p.phone}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Doctor *</label>
                <select
                  value={bookDoctorId}
                  onChange={(e) => setBookDoctorId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Time Slot *</label>
                <input
                  type="time"
                  required
                  value={bookSlot}
                  onChange={(e) => setBookSlot(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason / Symptoms</label>
                <input
                  type="text"
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>
            </div>

            <button
              id="btn-confirm-walkin-appointment"
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Confirm OPD Appointment &amp; Issue Token</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: IN-PATIENT ADMISSION DESK */}
      {/* ========================================================================= */}
      {receptionSubTab === 'admission-desk' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">In-Patient Ward &amp; Bed Admission Desk</h3>
            <p className="text-xs text-slate-500">Allocate patient to an available room and bed.</p>
          </div>

          {admitSuccessMsg && (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{admitSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleAdmitSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Patient *</label>
              <select
                value={admitPtId}
                onChange={(e) => setAdmitPtId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Room *</label>
                <select
                  value={admitRoomId}
                  onChange={(e) => setAdmitRoomId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                >
                  {rooms.map((r) => {
                    const availCount = beds.filter((b) => b.roomId === r.id && !b.isOccupied).length;
                    return (
                      <option key={r.id} value={r.id}>
                        Room {r.roomNumber} ({r.wardType} - ₹{r.dailyRate}/day) — {availCount} bed(s) free
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Attending Physician *</label>
                <select
                  value={admitDocId}
                  onChange={(e) => setAdmitDocId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Estimated Stay (Days) *</label>
                <input
                  type="number"
                  min={1}
                  value={admitDays}
                  onChange={(e) => setAdmitDays(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason for Admission</label>
                <input
                  type="text"
                  value={admitReason}
                  onChange={(e) => setAdmitReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>
            </div>

            <button
              id="btn-confirm-admission"
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <Bed className="w-4 h-4" />
              <span>Admit Patient &amp; Occupy Bed (Turn Bed Red)</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

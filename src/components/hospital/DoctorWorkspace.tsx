import React, { useState } from 'react';
import {
  Stethoscope,
  FileText,
  User,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search,
  Plus,
  Bed,
  Timer,
  Activity,
  Heart,
  Pill,
  FilePlus,
  Eye,
  Check,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import {
  Doctor,
  Patient,
  Appointment,
  Admission,
  Medicine,
  Consultation,
  MedicalReport,
  StretcherBay,
} from '../../types';
import { db } from '../../db/sqlEngine';

interface DoctorWorkspaceProps {
  currentDoctorId?: string;
}

export const DoctorWorkspace: React.FC<DoctorWorkspaceProps> = ({
  currentDoctorId = 'DOC-101',
}) => {
  const doctors = db.getDoctors();
  const patients = db.getPatients();
  const admissions = db.getAdmissions();
  const medicines = db.getMedicines();
  const appointments = db.getAppointments();
  const consultations = db.getConsultations();
  const stretchersAndBays = db.getStretchersAndBays();

  const activeDoctor = doctors.find((d) => d.id === currentDoctorId) || doctors[0];

  // Doctor Sub-navigation
  const [doctorSubTab, setDoctorSubTab] = useState<
    'opd-queue' | 'patient-filing' | 'rounds-discharge' | 'rush-stretchers'
  >('opd-queue');

  // Active OPD Appointments for this Doctor
  const doctorAppointments = appointments.filter(
    (a) => a.doctorId === activeDoctor.id && a.status !== 'CANCELLED'
  );

  // Active in-patients under this Doctor
  const myAdmissions = admissions.filter(
    (a) => a.attendingDoctorId === activeDoctor.id && (a.status === 'ADMITTED' || a.status === 'DISCHARGE_REQUESTED')
  );

  // =========================================================================
  // 1. OPD CONSULTATION MODAL / ACTION STATE
  // =========================================================================
  const [consultingApt, setConsultingApt] = useState<Appointment | null>(null);
  const [consultSymptoms, setConsultSymptoms] = useState('');
  const [consultDiagnosis, setConsultDiagnosis] = useState('');
  const [consultNotes, setConsultNotes] = useState('');
  const [consultFollowUp, setConsultFollowUp] = useState('2026-10-06');
  const [consultVitalsBp, setConsultVitalsBp] = useState('130/84');
  const [consultVitalsPulse, setConsultVitalsPulse] = useState(76);
  const [consultVitalsSpo2, setConsultVitalsSpo2] = useState(98);
  const [consultVitalsTemp, setConsultVitalsTemp] = useState('98.4 F');
  const [consultSuccessMsg, setConsultSuccessMsg] = useState<string | null>(null);

  // Prescriptions & Available Supplements list in consultation
  const [prescriptionsToAdd, setPrescriptionsToAdd] = useState<
    Array<{ medicineId: string; dosage: string; duration: string; quantity: number; instructions: string }>
  >([
    { medicineId: 'MED-005', dosage: '1 tab at bedtime', duration: '30 days', quantity: 30, instructions: 'Post-dinner' },
  ]);

  const handleOpenConsultModal = (apt: Appointment) => {
    setConsultingApt(apt);
    setConsultSymptoms(apt.symptomNotes || 'Exertional fatigue and breathlessness');
    setConsultDiagnosis('Hypertensive Heart Disease with mild exertional angina');
    setConsultNotes('Resting ECG normal. Lipid panel and cardioprotective medication advised.');
    setConsultSuccessMsg(null);
  };

  const handleAddPrescriptionRow = () => {
    setPrescriptionsToAdd([
      ...prescriptionsToAdd,
      { medicineId: medicines[0]?.id || 'MED-001', dosage: '1 tab once daily', duration: '15 days', quantity: 15, instructions: 'After meals' },
    ]);
  };

  const handleRemovePrescriptionRow = (idx: number) => {
    setPrescriptionsToAdd(prescriptionsToAdd.filter((_, i) => i !== idx));
  };

  const handleSaveConsultationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultingApt) return;

    db.saveConsultation({
      appointmentId: consultingApt.id,
      patientId: consultingApt.patientId,
      doctorId: activeDoctor.id,
      doctorName: activeDoctor.name,
      symptoms: consultSymptoms,
      diagnosis: consultDiagnosis,
      clinicalNotes: consultNotes,
      prescriptions: prescriptionsToAdd,
      followUpDate: consultFollowUp,
      vitals: {
        bp: `${consultVitalsBp} mmHg`,
        pulse: Number(consultVitalsPulse),
        temp: consultVitalsTemp,
      },
    });

    setConsultSuccessMsg(`Consultation completed for ${consultingApt.patientName}. Prescriptions sent to pharmacy and consultation fee automatically posted to patient ledger.`);
    setTimeout(() => {
      setConsultingApt(null);
      setConsultSuccessMsg(null);
    }, 2000);
  };

  // =========================================================================
  // 2. PATIENT FILING & CLINICAL DOSSIERS (MEDICAL REPORTS)
  // =========================================================================
  const [filingSearchQuery, setFilingSearchQuery] = useState('');
  const [selectedFilingPatientId, setSelectedFilingPatientId] = useState<string>(
    patients[0]?.id || 'PT-2026-00452'
  );
  const selectedFilingPatient = patients.find((p) => p.id === selectedFilingPatientId) || patients[0];

  const patientReports = selectedFilingPatient
    ? db.getMedicalReportsForPatient(selectedFilingPatient.id)
    : [];

  const patientPastConsultations = selectedFilingPatient
    ? consultations.filter((c) => c.patientId === selectedFilingPatient.id)
    : [];

  // Create New Medical Report Modal State
  const [showCreateReportModal, setShowCreateReportModal] = useState(false);
  const [reportType, setReportType] = useState<MedicalReport['reportType']>('Clinical Follow-up');
  const [reportTitle, setReportTitle] = useState('Outpatient Follow-up & Treatment Evaluation');
  const [reportSummary, setReportSummary] = useState('');
  const [reportFindings, setReportFindings] = useState('');
  const [reportRecommendations, setReportRecommendations] = useState('');
  const [reportBp, setReportBp] = useState('120/80');
  const [reportPulse, setReportPulse] = useState(72);
  const [reportSpo2, setReportSpo2] = useState(99);
  const [reportSuccessMsg, setReportSuccessMsg] = useState<string | null>(null);

  const handleCreateReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFilingPatient) return;

    db.createMedicalReport({
      patientId: selectedFilingPatient.id,
      patientName: selectedFilingPatient.name,
      doctorId: activeDoctor.id,
      doctorName: activeDoctor.name,
      reportType,
      title: reportTitle,
      summary: reportSummary || 'Routine outpatient clinical evaluation and follow-up examination.',
      findings: reportFindings || 'Patient is hemodynamically stable. Clear chest sounds bilaterally.',
      recommendations: reportRecommendations || 'Continue current oral medications. Return for repeat review in 4 weeks.',
      vitals: {
        bp: `${reportBp} mmHg`,
        pulse: Number(reportPulse),
        spo2: Number(reportSpo2),
      },
    });

    setReportSuccessMsg(`Medical report "${reportTitle}" published for ${selectedFilingPatient.name}. Synced to patient dossier!`);
    setTimeout(() => {
      setShowCreateReportModal(false);
      setReportSuccessMsg(null);
      setReportTitle('Outpatient Follow-up & Treatment Evaluation');
      setReportSummary('');
      setReportFindings('');
      setReportRecommendations('');
    }, 1500);
  };

  // =========================================================================
  // 3. IN-PATIENT ROUNDS & DISCHARGE AUTHORIZATION
  // =========================================================================
  const [dischargingAdmission, setDischargingAdmission] = useState<Admission | null>(null);
  const [dischargeType, setDischargeType] = useState<'immediate' | 'scheduled'>('immediate');
  const [dischargeCountdownDays, setDischargeCountdownDays] = useState<number>(1);
  const [dischargeNotes, setDischargeNotes] = useState('');
  const [dischargeActionMsg, setDischargeActionMsg] = useState<string | null>(null);

  const handleOpenDischargeModal = (adm: Admission) => {
    setDischargingAdmission(adm);
    setDischargeType('immediate');
    setDischargeCountdownDays(1);
    setDischargeNotes('Patient vitals stable. Normal ambulation restored. Surgical site healing well without signs of infection.');
    setDischargeActionMsg(null);
  };

  const handleExecuteDischargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dischargingAdmission) return;

    const res = db.orderDoctorDischarge(
      dischargingAdmission.id,
      dischargeNotes,
      dischargeType === 'immediate' ? 'immediate' : dischargeCountdownDays
    );

    if (res.success) {
      if (res.isImmediate) {
        setDischargeActionMsg(
          `Discharge Order Executed: Bed ${dischargingAdmission.bedNumber} is now marked VACANT (🟢). Discharge summary report generated and final hospital bill #${res.billId} prepared!`
        );
      } else {
        setDischargeActionMsg(
          `Discharge Scheduled: Confirmed for discharge in ${dischargeCountdownDays} day(s). Ward nurses have been notified to initiate discharge protocol!`
        );
      }
      setTimeout(() => {
        setDischargingAdmission(null);
        setDischargeActionMsg(null);
      }, 2500);
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(filingSearchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(filingSearchQuery.toLowerCase()) ||
      p.phone.includes(filingSearchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Doctor Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-sky-950 rounded-2xl p-6 text-white shadow-sm border border-indigo-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-inner">
              <Stethoscope className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">{activeDoctor.name}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  {activeDoctor.department}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white/80">
                  {activeDoctor.id}
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-1">
                Room: {activeDoctor.roomNumber} • OPD Timings: {activeDoctor.availableTimings}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">Today's OPD Queue</span>
              <span className="text-lg font-black">{doctorAppointments.length} Patients</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">In-Patient Rounds</span>
              <span className="text-lg font-black">{myAdmissions.length} Admitted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs strictly focused on Doctor's Clinical Job */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-doc-opd-queue"
          onClick={() => setDoctorSubTab('opd-queue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            doctorSubTab === 'opd-queue'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Active OPD Queue ({doctorAppointments.length})</span>
        </button>

        <button
          id="btn-doc-patient-filing"
          onClick={() => setDoctorSubTab('patient-filing')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            doctorSubTab === 'patient-filing'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Patient Filing &amp; Clinical Reports</span>
        </button>

        <button
          id="btn-doc-rounds-discharge"
          onClick={() => setDoctorSubTab('rounds-discharge')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            doctorSubTab === 'rounds-discharge'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bed className="w-4 h-4" />
          <span>In-Patient Rounds &amp; Discharge Orders ({myAdmissions.length})</span>
        </button>

        <button
          id="btn-doc-rush-stretchers"
          onClick={() => setDoctorSubTab('rush-stretchers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            doctorSubTab === 'rush-stretchers'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-4 h-4 text-amber-500" />
          <span>Emergency Stretchers &amp; Floor Overflow ({stretchersAndBays.filter(s => s.isOccupied).length} Occupied)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: ACTIVE OPD QUEUE & CONSULTATION */}
      {/* ========================================================================= */}
      {doctorSubTab === 'opd-queue' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Today's Appointment Queue</h3>
              <p className="text-xs text-slate-500">
                Click "Consult Patient" to review history, prescribe medicines/supplements, and complete visit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctorAppointments.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                No active appointments queued for Dr. {activeDoctor.name} today.
              </div>
            ) : (
              doctorAppointments.map((apt) => {
                const pt = patients.find((p) => p.id === apt.patientId);
                const isCompleted = apt.status === 'COMPLETED';

                return (
                  <div
                    key={apt.id}
                    className={`bg-white rounded-2xl p-5 border shadow-xs transition-all space-y-3 ${
                      isCompleted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center font-mono">
                            #{apt.tokenNumber}
                          </span>
                          <span className="font-bold text-sm text-slate-900">{apt.patientName}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{apt.patientId}</p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isCompleted ? '✓ CONSULTED' : 'WAITING'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> Slot: {apt.timeSlot}
                        </span>
                        <span className="font-semibold text-slate-700">{pt ? `${pt.age}y • ${pt.gender}` : ''}</span>
                      </div>
                      <p className="text-slate-600 italic">"{apt.symptomNotes || 'OPD Checkup'}"</p>
                    </div>

                    {isCompleted ? (
                      <div className="flex items-center justify-between pt-1 text-xs text-emerald-700 font-semibold">
                        <span>Consultation Completed</span>
                        <button
                          onClick={() => {
                            setSelectedFilingPatientId(apt.patientId);
                            setDoctorSubTab('patient-filing');
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-bold underline cursor-pointer"
                        >
                          View Dossier →
                        </button>
                      </div>
                    ) : (
                      <button
                        id={`btn-consult-${apt.id}`}
                        onClick={() => handleOpenConsultModal(apt)}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Stethoscope className="w-4 h-4" />
                        <span>Consult Patient</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: PATIENT FILING & CLINICAL DOSSIERS (MEDICAL REPORTS) */}
      {/* ========================================================================= */}
      {doctorSubTab === 'patient-filing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Patient Directory Selector */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Patient Filing Archive</h3>
              <p className="text-xs text-slate-500">Access clinical reports, past visits &amp; lab results for follow-up.</p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={filingSearchQuery}
                onChange={(e) => setFilingSearchQuery(e.target.value)}
                placeholder="Search patient name, ID, or phone..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredPatients.map((p) => {
                const isSelected = p.id === selectedFilingPatientId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedFilingPatientId(p.id)}
                    className={`w-full text-left p-3 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold shadow-xs'
                        : 'hover:bg-slate-50 border border-transparent text-slate-700'
                    }`}
                  >
                    <div>
                      <span className="block font-semibold">{p.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {p.id} • {p.age}y {p.gender}
                      </span>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-indigo-600' : 'text-slate-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Patient Clinical Dossier & Reports */}
          <div className="lg:col-span-8 space-y-5">
            {selectedFilingPatient ? (
              <>
                {/* Patient Summary Header Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-lg text-slate-900">{selectedFilingPatient.name}</h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                          {selectedFilingPatient.id}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          Blood: {selectedFilingPatient.bloodGroup}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        DOB: {selectedFilingPatient.dob} ({selectedFilingPatient.age} yrs) • Phone: {selectedFilingPatient.phone}
                      </p>
                    </div>

                    <button
                      id="btn-doc-create-report"
                      onClick={() => setShowCreateReportModal(true)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer transition-colors shrink-0"
                    >
                      <FilePlus className="w-4 h-4" />
                      <span>+ Create / Publish Medical Report</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Chronic Conditions &amp; Allergies</span>
                      <p className="text-slate-800 font-semibold mt-1">
                        Conditions: {selectedFilingPatient.existingConditions.join(', ') || 'None recorded'}
                      </p>
                      <p className="text-rose-600 font-medium mt-0.5">
                        Allergies: {selectedFilingPatient.allergies.join(', ') || 'No known allergies'}
                      </p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Medical History</span>
                      <p className="text-slate-700 mt-1">{selectedFilingPatient.medicalHistory || 'No previous major surgery recorded.'}</p>
                    </div>
                  </div>
                </div>

                {/* Published Medical Reports & Discharge Summaries */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Medical Reports &amp; Investigation Dossiers</h4>
                      <p className="text-xs text-slate-500">Official clinical files, discharge notes, and lab investigations.</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">{patientReports.length} Document(s)</span>
                  </div>

                  {patientReports.length === 0 ? (
                    <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
                      No formal medical reports issued for this patient yet. Use the "+ Create / Publish Medical Report" button above.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {patientReports.map((rep) => (
                        <div
                          key={rep.id}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all space-y-3"
                        >
                          <div className="flex items-start justify-between border-b border-slate-200/60 pb-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900">{rep.title}</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                                  {rep.reportType}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">
                                Issued by {rep.doctorName} • Date: {rep.date} • Report ID: {rep.id}
                              </p>
                            </div>
                            {rep.vitals && (
                              <div className="text-right text-[11px] font-mono text-slate-600 bg-white px-2.5 py-1 rounded border border-slate-200">
                                BP: {rep.vitals.bp} | Pulse: {rep.vitals.pulse} | SpO2: {rep.vitals.spo2}%
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500 block">Clinical Summary</span>
                              <p className="text-slate-700 leading-relaxed">{rep.summary}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500 block">Investigation Findings</span>
                              <p className="text-slate-900 font-medium leading-relaxed">{rep.findings}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500 block">Recommendations &amp; Follow-up</span>
                              <p className="text-indigo-900 font-semibold leading-relaxed">{rep.recommendations}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Past Consultation History */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                  <h4 className="font-bold text-sm text-slate-900">Consultation Visit History ({patientPastConsultations.length})</h4>
                  <div className="space-y-2">
                    {patientPastConsultations.map((con) => (
                      <div key={con.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{con.date} — {con.doctorName}</span>
                          <span className="font-mono text-[10px] text-slate-500">{con.id}</span>
                        </div>
                        <p className="text-slate-700"><strong>Diagnosis:</strong> {con.diagnosis}</p>
                        <p className="text-slate-600"><strong>Notes:</strong> {con.clinicalNotes}</p>
                        {con.prescriptions.length > 0 && (
                          <p className="text-indigo-700 font-medium">
                            <strong>Prescriptions:</strong> {con.prescriptions.map((p) => p.medicineName).join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: IN-PATIENT ROUNDS & DISCHARGE ORDERS */}
      {/* ========================================================================= */}
      {doctorSubTab === 'rounds-discharge' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Admitted Patients Under Dr. {activeDoctor.name}</h3>
              <p className="text-xs text-slate-500">
                Click "Issue Discharge Order" to immediately vacate the bed or set a scheduled countdown timer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myAdmissions.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                No active in-patients currently assigned to Dr. {activeDoctor.name}.
              </div>
            ) : (
              myAdmissions.map((adm) => {
                const isScheduledDischarge = adm.status === 'DISCHARGE_REQUESTED';
                const daysStayed = Math.max(1, Math.ceil((new Date().getTime() - new Date(adm.admissionDate).getTime()) / (1000 * 60 * 60 * 24)));

                return (
                  <div
                    key={adm.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-base text-slate-900">{adm.patientName}</span>
                            <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                              {adm.patientId}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {adm.wardType} Ward • Room {adm.roomNumber} (Bed: {adm.bedNumber})
                          </p>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isScheduledDischarge
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isScheduledDischarge ? '⏳ DISCHARGE SCHEDULED' : '🟢 ACTIVE IN-PATIENT'}
                        </span>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1.5">
                        <div className="flex justify-between text-slate-600">
                          <span>Admitted On:</span>
                          <span className="font-semibold text-slate-900">{adm.admissionDate} ({daysStayed} day(s) stayed)</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Expected Discharge:</span>
                          <span className="font-semibold text-indigo-700">{adm.expectedDischargeDate}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Reason for Admission:</span>
                          <span className="font-medium text-slate-900">{adm.reasonForAdmission}</span>
                        </div>
                      </div>

                      {isScheduledDischarge && (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold">
                            <Timer className="w-4 h-4 text-amber-600" />
                            <span>Scheduled Discharge Countdown Active</span>
                          </div>
                          <p className="text-[11px] text-amber-800">
                            Discharge targeted for {adm.expectedDischargeDate}. Bed will be formally released once nurse completes medication reconciliation.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedFilingPatientId(adm.patientId);
                          setDoctorSubTab('patient-filing');
                        }}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Patient Dossier
                      </button>
                      <button
                        id={`btn-discharge-order-${adm.id}`}
                        onClick={() => handleOpenDischargeModal(adm)}
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Bed className="w-3.5 h-3.5" />
                        <span>Issue Discharge Order</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: EMERGENCY RUSH / STRETCHERS & FLOOR OVERFLOW PATIENTS */}
      {/* ========================================================================= */}
      {doctorSubTab === 'rush-stretchers' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <span className="font-bold block">Surge &amp; Rush Overflow Triage Monitoring</span>
              <p>
                During high-intake rush hours, acute patients are accommodated on corridor stretchers or triage overflow recliners before formal room allocation. Doctors can review emergency status, vitals, and order bed transitions or bedside discharge here.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stretchersAndBays.map((bay) => (
              <div
                key={bay.id}
                className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 ${
                  bay.isOccupied ? 'border-amber-300 ring-1 ring-amber-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700">{bay.id}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      bay.isOccupied
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {bay.isOccupied ? '🔴 OCCUPIED' : '🟢 AVAILABLE'}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900">{bay.name}</h4>
                  <p className="text-[11px] text-slate-500">{bay.location}</p>
                </div>

                {bay.isOccupied ? (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{bay.currentPatientName}</span>
                      <span className="font-mono text-[10px] text-slate-500">{bay.currentPatientId}</span>
                    </div>
                    <p className="text-slate-600 italic">"{bay.reason}"</p>
                    <p className="text-[10px] text-indigo-700 font-medium">Assigned: {bay.assignedNurse}</p>
                    <p className="text-[10px] text-slate-400">Admitted at: {bay.admittedAt}</p>
                  </div>
                ) : (
                  <div className="py-4 text-center text-slate-400 text-xs italic">
                    Stretcher ready for emergency surge intake.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: DOCTOR CONSULTATION MODAL */}
      {/* ========================================================================= */}
      {consultingApt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Doctor Consultation Console</h3>
                <p className="text-xs text-slate-500">
                  {consultingApt.patientName} ({consultingApt.patientId}) • Token #{consultingApt.tokenNumber}
                </p>
              </div>
              <button
                onClick={() => setConsultingApt(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {consultSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Consultation Finalized!</h4>
                <p className="text-xs text-emerald-700">{consultSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleSaveConsultationSubmit} className="space-y-4 text-xs">
                {/* Vitals quick recorder */}
                <div className="grid grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Blood Pressure</label>
                    <input
                      type="text"
                      value={consultVitalsBp}
                      onChange={(e) => setConsultVitalsBp(e.target.value)}
                      placeholder="120/80"
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Pulse (bpm)</label>
                    <input
                      type="number"
                      value={consultVitalsPulse}
                      onChange={(e) => setConsultVitalsPulse(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">SpO2 (%)</label>
                    <input
                      type="number"
                      value={consultVitalsSpo2}
                      onChange={(e) => setConsultVitalsSpo2(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Temperature</label>
                    <input
                      type="text"
                      value={consultVitalsTemp}
                      onChange={(e) => setConsultVitalsTemp(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Presenting Symptoms *</label>
                  <input
                    type="text"
                    required
                    value={consultSymptoms}
                    onChange={(e) => setConsultSymptoms(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Clinical Diagnosis *</label>
                  <input
                    type="text"
                    required
                    value={consultDiagnosis}
                    onChange={(e) => setConsultDiagnosis(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Physician Notes &amp; Observations</label>
                  <textarea
                    rows={2}
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                {/* Prescriptions & Recommend Available Supplements */}
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block">Medications &amp; Available Dietary Supplements</span>
                      <span className="text-[10px] text-slate-500">
                        Shows live pharmacy stock availability so you can recommend in-stock supplements.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddPrescriptionRow}
                      className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg font-bold text-[11px] hover:bg-indigo-100 cursor-pointer"
                    >
                      + Add Medication / Supplement
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {prescriptionsToAdd.map((p, idx) => {
                      const selectedMed = medicines.find((m) => m.id === p.medicineId);
                      const isStockAvailable = selectedMed && (selectedMed.stockQuantity ?? selectedMed.stock ?? 0) > 0;

                      return (
                        <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                          <div className="grid grid-cols-12 gap-2 items-center">
                            <div className="col-span-6">
                              <select
                                value={p.medicineId}
                                onChange={(e) => {
                                  const updated = [...prescriptionsToAdd];
                                  updated[idx].medicineId = e.target.value;
                                  setPrescriptionsToAdd(updated);
                                }}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-medium"
                              >
                                {medicines.map((m) => {
                                  const stock = m.stockQuantity ?? m.stock ?? 0;
                                  return (
                                    <option key={m.id} value={m.id}>
                                      {m.name} ({m.type === 'Supplement' ? '🌿 Supplement' : 'Rx'}) — {stock > 0 ? `Stock: ${stock}` : 'OUT OF STOCK'}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>

                            <div className="col-span-3">
                              <input
                                type="text"
                                placeholder="Dosage"
                                value={p.dosage}
                                onChange={(e) => {
                                  const updated = [...prescriptionsToAdd];
                                  updated[idx].dosage = e.target.value;
                                  setPrescriptionsToAdd(updated);
                                }}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5"
                              />
                            </div>

                            <div className="col-span-2">
                              <input
                                type="number"
                                min={1}
                                value={p.quantity}
                                onChange={(e) => {
                                  const updated = [...prescriptionsToAdd];
                                  updated[idx].quantity = Number(e.target.value);
                                  setPrescriptionsToAdd(updated);
                                }}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-center font-mono"
                              />
                            </div>

                            <div className="col-span-1 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemovePrescriptionRow(idx)}
                                className="text-rose-500 hover:text-rose-700 font-bold"
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className={`font-semibold ${
                                isStockAvailable ? 'text-emerald-700' : 'text-rose-600'
                              }`}
                            >
                              {isStockAvailable
                                ? `🟢 Available in Hospital Pharmacy (${selectedMed.stockQuantity} units in stock @ ₹${selectedMed.unitPrice}/unit)`
                                : '🔴 Out of stock in pharmacy! Please ask inventory to restock.'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Follow-up Date:</span>
                    <input
                      type="date"
                      value={consultFollowUp}
                      onChange={(e) => setConsultFollowUp(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-slate-900 font-mono text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConsultingApt(null)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      id="btn-complete-consultation"
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Complete &amp; Prescribe</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CREATE / PUBLISH MEDICAL REPORT */}
      {/* ========================================================================= */}
      {showCreateReportModal && selectedFilingPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Publish Medical Report</h3>
                <p className="text-xs text-slate-500">
                  Patient: {selectedFilingPatient.name} ({selectedFilingPatient.id})
                </p>
              </div>
              <button
                onClick={() => setShowCreateReportModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {reportSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Report Successfully Published!</h4>
                <p className="text-xs text-emerald-700">{reportSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleCreateReportSubmit} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Report Classification *</label>
                    <select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    >
                      <option value="Clinical Follow-up">Clinical Follow-up</option>
                      <option value="Discharge Summary">Discharge Summary</option>
                      <option value="Lab Investigation">Lab Investigation</option>
                      <option value="Radiology / Imaging">Radiology / Imaging</option>
                      <option value="Physician Notes">Physician Notes</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Report Title *</label>
                    <input
                      type="text"
                      required
                      value={reportTitle}
                      onChange={(e) => setReportTitle(e.target.value)}
                      placeholder="e.g. Cardiology OPD Follow-up"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">BP (mmHg)</label>
                    <input
                      type="text"
                      value={reportBp}
                      onChange={(e) => setReportBp(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Pulse (bpm)</label>
                    <input
                      type="number"
                      value={reportPulse}
                      onChange={(e) => setReportPulse(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">SpO2 (%)</label>
                    <input
                      type="number"
                      value={reportSpo2}
                      onChange={(e) => setReportSpo2(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Executive Clinical Summary *</label>
                  <textarea
                    rows={2}
                    required
                    value={reportSummary}
                    onChange={(e) => setReportSummary(e.target.value)}
                    placeholder="Patient presented for routine checkup after 3 weeks on medication..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Objective Findings &amp; Diagnostics *</label>
                  <textarea
                    rows={2}
                    required
                    value={reportFindings}
                    onChange={(e) => setReportFindings(e.target.value)}
                    placeholder="Heart sounds S1/S2 heard, no murmurs. ECG shows normal sinus rhythm..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Physician Recommendations &amp; Advice *</label>
                  <textarea
                    rows={2}
                    required
                    value={reportRecommendations}
                    onChange={(e) => setReportRecommendations(e.target.value)}
                    placeholder="Continue daily cardioprotective regimen. Low-salt diet. Follow up in 30 days..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateReportModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-publish-report-submit"
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Publish to Central Records</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: DOCTOR DISCHARGE ORDER MODAL (IMMEDIATE OR COUNTDOWN TIMER) */}
      {/* ========================================================================= */}
      {dischargingAdmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Issue Doctor Discharge Order</h3>
                <p className="text-xs text-slate-500">
                  {dischargingAdmission.patientName} • {dischargingAdmission.wardType} Ward (Room {dischargingAdmission.roomNumber} - Bed {dischargingAdmission.bedNumber})
                </p>
              </div>
              <button
                onClick={() => setDischargingAdmission(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {dischargeActionMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Discharge Order Processed!</h4>
                <p className="text-xs text-emerald-700">{dischargeActionMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleExecuteDischargeSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-800 block mb-2">Select Discharge Timing:</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDischargeType('immediate')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        dischargeType === 'immediate'
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="block font-bold text-sm">🟢 Immediate Discharge</span>
                      <span className="text-[11px] text-slate-500">
                        Patient leaving now. Immediately vacates bed to VACANT and triggers final bill.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDischargeType('scheduled')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        dischargeType === 'scheduled'
                          ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200 text-indigo-950 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="block font-bold text-sm">⏳ Scheduled Countdown</span>
                      <span className="text-[11px] text-slate-500">
                        Discharge confirmed in X days. Sets active countdown timer for nurse station.
                      </span>
                    </button>
                  </div>
                </div>

                {dischargeType === 'scheduled' && (
                  <div className="bg-indigo-50/70 p-3.5 rounded-xl border border-indigo-200 space-y-2">
                    <label className="font-bold text-indigo-950 block">Days Until Discharge (Countdown Timer):</label>
                    <div className="flex items-center gap-3">
                      {[1, 2, 3, 5].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDischargeCountdownDays(d)}
                          className={`px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                            dischargeCountdownDays === d
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                          }`}
                        >
                          {d} Day{d > 1 ? 's' : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discharge Clinical Notes &amp; Summary *</label>
                  <textarea
                    rows={3}
                    required
                    value={dischargeNotes}
                    onChange={(e) => setDischargeNotes(e.target.value)}
                    placeholder="Patient vitals stable. Ambulation achieved. Follow-up instructions provided..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDischargingAdmission(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-discharge-order"
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Authorize Discharge Order</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

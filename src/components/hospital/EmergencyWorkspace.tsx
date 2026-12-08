import React, { useState } from 'react';
import {
  Siren,
  Ambulance,
  HeartPulse,
  Activity,
  AlertTriangle,
  Clock,
  UserCheck,
  CheckCircle2,
  Bed,
  Plus,
  Radio,
  MapPin,
  Flame,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { StretcherBay } from '../../types';

interface EmergencyAmbulanceCall {
  id: string;
  vehicleNumber: string;
  callerName: string;
  callerPhone: string;
  location: string;
  chiefComplaint: string;
  triagePriority: 'RED_CRITICAL' | 'YELLOW_URGENT' | 'GREEN_DELAYED';
  etaMinutes: number;
  paramedicTeam: string;
  status: 'DISPATCHED' | 'EN_ROUTE' | 'ARRIVED_ER' | 'COMPLETED';
}

export const EmergencyWorkspace: React.FC = () => {
  const stretchersAndBays = db.getStretchersAndBays();
  const doctors = db.getDoctors();
  const patients = db.getPatients();

  const [activeTab, setActiveTab] = useState<'bays' | 'ambulance' | 'code-blue' | 'fast-triage'>('bays');

  // Ambulance Fleet
  const [ambulanceCalls, setAmbulanceCalls] = useState<EmergencyAmbulanceCall[]>([
    {
      id: 'AMB-101',
      vehicleNumber: 'MH-12-ER-9911 (Cardiac ICU On Wheels)',
      callerName: 'Sunil Deshmukh (Passerby)',
      callerPhone: '+91 98220 11990',
      location: 'Deccan Gymkhana Flyover, Pune',
      chiefComplaint: 'Road traffic collision; vehicular entrapment, chest trauma, SpO2 88%',
      triagePriority: 'RED_CRITICAL',
      etaMinutes: 4,
      paramedicTeam: 'Paramedic Ajay & EM-Nurse Snehal',
      status: 'EN_ROUTE',
    },
    {
      id: 'AMB-102',
      vehicleNumber: 'MH-12-ER-4402 (Advanced Life Support)',
      callerName: 'Dr. Mehta (Clinic Referral)',
      callerPhone: '+91 98450 44321',
      location: 'Kalyani Nagar Sector 3',
      chiefComplaint: 'Acute coronary syndrome / crushing retrosternal pain radiating to left jaw',
      triagePriority: 'RED_CRITICAL',
      etaMinutes: 8,
      paramedicTeam: 'Paramedic Imran & Dr. Roy',
      status: 'DISPATCHED',
    },
    {
      id: 'AMB-103',
      vehicleNumber: 'MH-12-ER-2210 (Basic Support Unit)',
      callerName: 'Kavita Chawla (Self)',
      callerPhone: '+91 98670 12345',
      location: 'Palm Meadows Villa 18, Aundh',
      chiefComplaint: 'Severe acute dyspnea & bronchospasm secondary to asthma attack',
      triagePriority: 'YELLOW_URGENT',
      etaMinutes: 12,
      paramedicTeam: 'Paramedic Tanmay',
      status: 'DISPATCHED',
    },
  ]);

  // Code Blue state
  const [activeCodeBlue, setActiveCodeBlue] = useState<{
    zone: string;
    initiatedAt: string;
    teamLead: string;
  } | null>(null);

  // New Emergency Triage Intake State
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || 'PT-2026-00452');
  const [intakeChiefComplaint, setIntakeChiefComplaint] = useState('Severe sudden-onset chest pressure & diaphoresis');
  const [intakeTriageLevel, setIntakeTriageLevel] = useState<'RED' | 'YELLOW' | 'GREEN'>('RED');
  const [intakeTargetBayId, setIntakeTargetBayId] = useState<string>(stretchersAndBays[0]?.id || 'STR-01');
  const [intakeAssignedNurse, setIntakeAssignedNurse] = useState('Senior ER Sister Kavita');
  const [intakeSuccessMsg, setIntakeSuccessMsg] = useState<string | null>(null);

  const handleTriageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === selectedPatientId);
    if (!pt) return;

    db.allocateStretcherOrBay(
      intakeTargetBayId,
      pt.id,
      pt.name,
      intakeChiefComplaint,
      intakeAssignedNurse
    );

    setIntakeSuccessMsg(`Patient ${pt.name} immediately secured to ${intakeTargetBayId}. Priority vital checks dispatched!`);
    setTimeout(() => {
      setIntakeSuccessMsg(null);
    }, 2800);
  };

  const handleTriggerCodeBlue = (zone: string) => {
    setActiveCodeBlue({
      zone,
      initiatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      teamLead: 'Dr. A. Sharma (Cardiology Critical Team)',
    });
  };

  const handleCancelCodeBlue = () => {
    setActiveCodeBlue(null);
  };

  const occupiedBays = stretchersAndBays.filter((b) => b.isOccupied);
  const vacantBays = stretchersAndBays.filter((b) => !b.isOccupied);

  return (
    <div className="space-y-6">
      {/* Emergency Header Banner */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-red-950 rounded-2xl p-6 text-white shadow-sm border border-rose-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-400 shadow-inner animate-pulse">
              <Siren className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Emergency Department &amp; Trauma Centre</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 border border-rose-400/30">
                  24/7 Level-1 Trauma Ready
                </span>
              </div>
              <p className="text-xs text-rose-200 mt-1">
                Acute Resuscitation • Fast-Track Triage • Fleet Telemetry • Code Blue Dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-rose-300 block">Acute Stretchers / Bays</span>
              <span className="text-lg font-black">{occupiedBays.length} / {stretchersAndBays.length} Occupied</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-rose-300 block">Active Ambulances</span>
              <span className="text-lg font-black">{ambulanceCalls.filter((a) => a.status !== 'COMPLETED').length} En Route</span>
            </div>
          </div>
        </div>

        {/* Code Blue Active Alert Banner */}
        {activeCodeBlue && (
          <div className="mt-4 p-3 bg-red-600/90 border border-white/40 rounded-xl flex items-center justify-between text-xs text-white animate-pulse">
            <div className="flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-amber-300 animate-bounce" />
              <div>
                <strong>CODE BLUE ACTIVATED:</strong> {activeCodeBlue.zone} • Initiated at {activeCodeBlue.initiatedAt}
                <div className="text-[11px] text-white/90">Crash Cart Dispatched. Lead: {activeCodeBlue.teamLead}</div>
              </div>
            </div>
            <button
              onClick={handleCancelCodeBlue}
              className="px-3 py-1 bg-white text-rose-700 hover:bg-slate-100 rounded-lg font-black text-xs cursor-pointer shadow-sm"
            >
              Stand Down / Resolve
            </button>
          </div>
        )}
      </div>

      {/* Sub Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('bays')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'bays'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bed className="w-4 h-4" />
          <span>Emergency Stretchers &amp; Bays ({stretchersAndBays.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ambulance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'ambulance'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Ambulance className="w-4 h-4" />
          <span>Ambulance Telemetry &amp; Inbound Dispatch</span>
        </button>

        <button
          onClick={() => setActiveTab('fast-triage')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'fast-triage'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          <span>Rapid ER Triage Intake</span>
        </button>

        <button
          onClick={() => setActiveTab('code-blue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'code-blue'
              ? 'bg-red-700 text-white shadow-sm ring-2 ring-red-400'
              : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>Code Blue Emergency Drill</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: STRETCHERS & BAYS LIVE BOARD */}
      {/* ========================================================================= */}
      {activeTab === 'bays' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">
              Live Resuscitation Bays, Acute Stretchers &amp; Floor Overflows
            </h3>
            <span className="text-xs text-slate-500">
              Auto-syncs with Hospital Inpatient Ledgers &amp; Ward Nurses
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stretchersAndBays.map((bay) => (
              <div
                key={bay.id}
                className={`p-4 rounded-2xl border transition-all shadow-xs ${
                  bay.isOccupied
                    ? 'bg-rose-50/50 border-rose-200 ring-1 ring-rose-200'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        bay.isOccupied ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                      }`}
                    />
                    <h4 className="font-black text-slate-900 text-sm">{bay.name}</h4>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      bay.isOccupied
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {bay.isOccupied ? 'Occupied (Red)' : 'Available (Green)'}
                  </span>
                </div>

                <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{bay.location}</span>
                </div>

                {bay.isOccupied ? (
                  <div className="mt-3 p-3 bg-white/80 rounded-xl border border-rose-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>Patient: {bay.currentPatientName}</span>
                      <span className="font-mono text-[10px] text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                        {bay.currentPatientId}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      <strong>Reason:</strong> {bay.reason || 'Acute monitoring'}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center justify-between">
                      <span>Nurse: {bay.assignedNurse || 'ER Staff'}</span>
                      <span>Admitted: {bay.admittedAt || 'Recent'}</span>
                    </div>
                    <button
                      onClick={() => db.vacateStretcherOrBay(bay.id)}
                      className="w-full mt-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                    >
                      Discharge / Vacate Stretcher
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                    <span className="text-xs text-emerald-700 font-semibold block">
                      Sterile &amp; Ready for Immediate Triage
                    </span>
                    <button
                      onClick={() => {
                        setIntakeTargetBayId(bay.id);
                        setActiveTab('fast-triage');
                      }}
                      className="mt-2 text-xs font-bold text-emerald-800 hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
                    >
                      <span>Assign Patient to this Bay</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: AMBULANCE INBOUND TELEMETRY */}
      {/* ========================================================================= */}
      {activeTab === 'ambulance' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Inbound Emergency Ambulance Fleet &amp; Live ETAs
              </h3>
              <p className="text-xs text-slate-500">
                Paramedics transmit vital parameters and chief complaints prior to hospital ramp arrival.
              </p>
            </div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
              Live GPS Tracking Active
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {ambulanceCalls.map((amb) => (
              <div
                key={amb.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                    {amb.id}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                      amb.triagePriority === 'RED_CRITICAL'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}
                  >
                    {amb.triagePriority === 'RED_CRITICAL' ? '🔴 RED: Life Threat' : '🟡 YELLOW: Urgent'}
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs">{amb.vehicleNumber}</h4>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{amb.location}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                  <div className="text-slate-800 font-semibold">
                    <strong>Complaint:</strong> {amb.chiefComplaint}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Caller: {amb.callerName} ({amb.callerPhone})
                  </div>
                  <div className="text-[11px] text-indigo-600 font-medium">
                    Paramedics: {amb.paramedicTeam}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1 text-rose-600 font-black text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span>ETA: {amb.etaMinutes} mins to Trauma Ramp</span>
                  </div>
                  <button
                    onClick={() => {
                      setIntakeChiefComplaint(amb.chiefComplaint);
                      setActiveTab('fast-triage');
                    }}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
                  >
                    Prepare Bay
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: RAPID ER TRIAGE INTAKE FORM */}
      {/* ========================================================================= */}
      {activeTab === 'fast-triage' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-black text-slate-900 text-base">Emergency Department Triage &amp; Intake</h3>
            <p className="text-xs text-slate-500">
              Directly allocates an acute stretcher or fast-track bay to stabilize the incoming patient immediately.
            </p>
          </div>

          {intakeSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{intakeSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleTriageSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Select Incoming Patient *</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id}) — {p.age}y/{p.gender}, Blood: {p.bloodGroup}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Triage Priority Category</label>
                <select
                  value={intakeTriageLevel}
                  onChange={(e) => setIntakeTriageLevel(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold"
                >
                  <option value="RED">🔴 Red (Immediate Resuscitation Required)</option>
                  <option value="YELLOW">🟡 Yellow (Urgent Observation / Fracture / Abdomen)</option>
                  <option value="GREEN">🟢 Green (Non-urgent Fast Track / Minor Laceration)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Stretcher / Bay *</label>
                <select
                  value={intakeTargetBayId}
                  onChange={(e) => setIntakeTargetBayId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold"
                >
                  {stretchersAndBays.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.isOccupied ? '🔴 Currently In Use' : '🟢 Free'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Chief Presenting Emergency &amp; Vitals</label>
              <textarea
                rows={2}
                value={intakeChiefComplaint}
                onChange={(e) => setIntakeChiefComplaint(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 font-medium"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Assigned Triage Nurse / Officer</label>
              <input
                type="text"
                value={intakeAssignedNurse}
                onChange={(e) => setIntakeAssignedNurse(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <Siren className="w-4 h-4" />
              <span>Confirm Emergency Stretcher Allocation</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CODE BLUE DRILL & ALARM */}
      {/* ========================================================================= */}
      {activeTab === 'code-blue' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto border border-red-200">
            <Radio className="w-8 h-8 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="font-black text-slate-900 text-lg">Hospital-Wide Code Blue Protocol</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Broadcasts immediate cardiopulmonary arrest alarm to rapid response teams, intensive care intensivists, and crash cart nursing teams.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => handleTriggerCodeBlue('Emergency Ward Annex - Bay 1')}
              className="p-3 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl text-xs font-black text-red-800 transition-colors cursor-pointer"
            >
              🚨 ER Ground Floor
            </button>
            <button
              onClick={() => handleTriggerCodeBlue('General Ward Floor 1 (G-101)')}
              className="p-3 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl text-xs font-black text-red-800 transition-colors cursor-pointer"
            >
              🚨 Ward Floor 1
            </button>
            <button
              onClick={() => handleTriggerCodeBlue('ICU High Dependency 3rd Floor')}
              className="p-3 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl text-xs font-black text-red-800 transition-colors cursor-pointer"
            >
              🚨 ICU Floor 3
            </button>
          </div>

          {activeCodeBlue && (
            <div className="p-4 bg-red-600 text-white rounded-xl space-y-2 mt-4">
              <div className="font-extrabold text-sm">CRASH CART RESUSCITATION IN PROGRESS</div>
              <p className="text-xs text-white/90">
                Location: {activeCodeBlue.zone} • Alarmed: {activeCodeBlue.initiatedAt}
              </p>
              <button
                onClick={handleCancelCodeBlue}
                className="px-4 py-1.5 bg-white text-red-700 font-extrabold text-xs rounded-lg cursor-pointer"
              >
                Clear / All Clear Code Blue
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

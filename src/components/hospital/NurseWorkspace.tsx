import React, { useState } from 'react';
import {
  Activity,
  Bed,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  User,
  Heart,
  Droplets,
  Thermometer,
  ShieldCheck,
  Check,
  Search,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { NurseTask, Admission, StretcherBay, Patient } from '../../types';
import { RoomOccupancyBoard } from './RoomOccupancyBoard';

interface NurseWorkspaceProps {
  onSelectBed?: (bedId: string) => void;
}

export const NurseWorkspace: React.FC<NurseWorkspaceProps> = ({ onSelectBed }) => {
  const [nurseSubTab, setNurseSubTab] = useState<
    'tasks-worklist' | 'bed-occupancy' | 'stretchers-rush' | 'log-vitals'
  >('tasks-worklist');

  const nurseTasks = db.getNurseTasks();
  const admissions = db.getAdmissions();
  const stretchersAndBays = db.getStretchersAndBays();
  const patients = db.getPatients();

  // Task Administration Modal State
  const [administeringTask, setAdministeringTask] = useState<NurseTask | null>(null);
  const [nurseNotes, setNurseNotes] = useState('');
  const [nurseItemUsed, setNurseItemUsed] = useState('');
  const [nurseItemCharge, setNurseItemCharge] = useState<number>(350);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Quick Vitals Logger State
  const [vitalsPatientId, setVitalsPatientId] = useState<string>(patients[0]?.id || 'PT-2026-00452');
  const [vitalsBp, setVitalsBp] = useState('120/80');
  const [vitalsPulse, setVitalsPulse] = useState(74);
  const [vitalsSpo2, setVitalsSpo2] = useState(99);
  const [vitalsTemp, setVitalsTemp] = useState('98.6 F');
  const [vitalsSuccessMsg, setVitalsSuccessMsg] = useState<string | null>(null);

  // New Nurse Task Modal
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTaskPatientId, setNewTaskPatientId] = useState<string>(patients[0]?.id || 'PT-2026-00452');
  const [newTaskType, setNewTaskType] = useState<NurseTask['taskType']>('IV Infusion & Medication');
  const [newTaskDesc, setNewTaskDesc] = useState('Administer IV Normal Saline 500ml + Pantoprazole 40mg');
  const [newTaskScheduledTime, setNewTaskScheduledTime] = useState('14:00');
  const [newTaskFee, setNewTaskFee] = useState(350);

  const pendingTasks = nurseTasks.filter((t) => t.status === 'PENDING');
  const completedTasks = nurseTasks.filter((t) => t.status === 'COMPLETED');

  const handleOpenAdministerModal = (task: NurseTask) => {
    setAdministeringTask(task);
    setNurseNotes('Procedure completed smoothly. Patient tolerated well, no adverse reaction.');
    setNurseItemUsed(task.taskType === 'IV Infusion & Medication' ? 'IV Cannula & Infusion Set' : 'Dressing & Antiseptic Swabs');
    setNurseItemCharge(task.chargeAmount || 350);
    setActionSuccessMsg(null);
  };

  const handleExecuteCareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!administeringTask) return;

    const res = db.administerNurseCare(
      administeringTask.id,
      'Sister Anita (Staff Nurse)',
      nurseNotes,
      nurseItemUsed || undefined,
      Number(nurseItemCharge)
    );

    if (res.success) {
      setActionSuccessMsg(
        `Care Administered! Task marked completed. ₹${res.billedAmount} has been AUTOMATICALLY billed to ${administeringTask.patientName}'s hospital ledger (No manual billing required).`
      );
      setTimeout(() => {
        setAdministeringTask(null);
        setActionSuccessMsg(null);
      }, 2000);
    }
  };

  const handleSaveVitalsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === vitalsPatientId);
    if (!pt) return;

    // Automatic vitals check charge added to bill
    db.addChargeToPatientBill(
      pt.id,
      `Bedside Nursing Vitals Monitoring (BP ${vitalsBp}, Pulse ${vitalsPulse}bpm, SpO2 ${vitalsSpo2}%)`,
      'Nursing Care',
      150,
      1
    );

    setVitalsSuccessMsg(
      `Vitals recorded for ${pt.name} (BP: ${vitalsBp}, Pulse: ${vitalsPulse} bpm, SpO2: ${vitalsSpo2}%). Routine bedside nursing care fee (₹150) automatically logged.`
    );
    setTimeout(() => {
      setVitalsSuccessMsg(null);
    }, 2500);
  };

  const handleCreateNewTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === newTaskPatientId);
    if (!pt) return;

    db.addNurseTask({
      patientId: pt.id,
      patientName: pt.name,
      bedLocation: 'Ward Bed / Triage',
      taskType: newTaskType,
      description: newTaskDesc,
      scheduledTime: newTaskScheduledTime,
      chargeAmount: Number(newTaskFee),
    });

    setShowNewTaskModal(false);
    setNewTaskDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Nurse Console Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-sm border border-sky-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shadow-inner">
              <Activity className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Sister Anita, RN</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-200 border border-sky-400/30">
                  Head Nurse • In-Patient &amp; Emergency Station
                </span>
              </div>
              <p className="text-xs text-sky-200 mt-1">
                Clinical Care Station • Automatic Ledger Billing Engine Integrated
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-sky-200 block">Pending Nursing Tasks</span>
              <span className="text-lg font-black">{pendingTasks.length} Due</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-sky-200 block">Surge Stretchers</span>
              <span className="text-lg font-black">{stretchersAndBays.filter(s => s.isOccupied).length} In Use</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation strictly focused on Nursing duties */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-nurse-tasks"
          onClick={() => setNurseSubTab('tasks-worklist')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            nurseSubTab === 'tasks-worklist'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Nursing Worklist &amp; Care ({pendingTasks.length} Pending)</span>
        </button>

        <button
          id="btn-nurse-occupancy"
          onClick={() => setNurseSubTab('bed-occupancy')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            nurseSubTab === 'bed-occupancy'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bed className="w-4 h-4" />
          <span>Room &amp; Bed Occupancy Board</span>
        </button>

        <button
          id="btn-nurse-stretchers"
          onClick={() => setNurseSubTab('stretchers-rush')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            nurseSubTab === 'stretchers-rush'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-4 h-4 text-amber-500" />
          <span>Corridor Stretchers &amp; Floor Overflow</span>
        </button>

        <button
          id="btn-nurse-vitals"
          onClick={() => setNurseSubTab('log-vitals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            nurseSubTab === 'log-vitals'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Thermometer className="w-4 h-4" />
          <span>Bedside Vitals Quick-Logger</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: NURSING WORKLIST & CARE ADMINISTRATION */}
      {/* ========================================================================= */}
      {nurseSubTab === 'tasks-worklist' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Scheduled Patient Care Worklist</h3>
              <p className="text-xs text-slate-500">
                Click "Administer Care" when task is executed. The system <strong>automatically bills</strong> the procedure and supplies to the patient's invoice.
              </p>
            </div>

            <button
              onClick={() => setShowNewTaskModal(true)}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>+ Schedule Nursing Order</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nurseTasks.map((task) => {
              const isCompleted = task.status === 'COMPLETED';

              return (
                <div
                  key={task.id}
                  className={`bg-white rounded-2xl p-5 border shadow-xs transition-all space-y-3 flex flex-col justify-between ${
                    isCompleted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{task.patientName}</span>
                          <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                            {task.patientId}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">Location: {task.bedLocation}</p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isCompleted ? '✓ COMPLETED' : 'PENDING'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="font-bold text-sky-800">{task.taskType}</span>
                        <span className="font-mono text-slate-500">Scheduled: {task.scheduledTime}</span>
                      </div>
                      <p className="text-slate-700">{task.description}</p>
                    </div>

                    {isCompleted && (
                      <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-900 space-y-0.5">
                        <p className="font-medium">
                          Administered by: <strong>{task.completedBy}</strong> at {task.completedAt}
                        </p>
                        {task.notes && <p className="italic text-emerald-800">"{task.notes}"</p>}
                        <p className="text-[11px] font-semibold text-emerald-700 pt-0.5">
                          ✓ Auto-Billed to Ledger: ₹{task.chargeAmount}
                        </p>
                      </div>
                    )}
                  </div>

                  {!isCompleted && (
                    <button
                      id={`btn-administer-${task.id}`}
                      onClick={() => handleOpenAdministerModal(task)}
                      className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>Administer Care &amp; Complete (Auto-Bill)</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: WARD & BED OCCUPANCY BOARD */}
      {/* ========================================================================= */}
      {nurseSubTab === 'bed-occupancy' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Ward &amp; Bed Occupancy Visualization</h3>
              <p className="text-xs text-slate-500">
                Green indicates available beds ready for admission. Red indicates occupied beds.
              </p>
            </div>
          </div>

          <RoomOccupancyBoard
            onSelectBed={(bedId) => {
              if (onSelectBed) onSelectBed(bedId);
            }}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: CORRIDOR STRETCHERS & FLOOR OVERFLOW */}
      {/* ========================================================================= */}
      {nurseSubTab === 'stretchers-rush' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <span className="font-bold block">Surge &amp; Rush Emergency Protocol Active</span>
              <p>
                When all regular ward beds are full during peak rush hours, acute patients are managed in emergency stretchers or floor triage bays with dedicated monitoring and IV drip stands.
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
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1.5">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{bay.currentPatientName}</span>
                      <span className="font-mono text-[10px] text-slate-500">{bay.currentPatientId}</span>
                    </div>
                    <p className="text-slate-600 italic">"{bay.reason}"</p>
                    <p className="text-[11px] text-sky-800 font-medium">Assigned: {bay.assignedNurse}</p>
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
      {/* SUB-TAB 4: BEDSIDE VITALS QUICK-LOGGER */}
      {/* ========================================================================= */}
      {nurseSubTab === 'log-vitals' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Bedside Vitals Recorder</h3>
            <p className="text-xs text-slate-500">
              Log patient vital signs. System automatically enters routine nursing assessment charge on ledger.
            </p>
          </div>

          {vitalsSuccessMsg && (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{vitalsSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveVitalsSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Select Patient *</label>
              <select
                value={vitalsPatientId}
                onChange={(e) => setVitalsPatientId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id}) — {p.age}y {p.gender}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Blood Pressure (mmHg) *</label>
                <input
                  type="text"
                  required
                  value={vitalsBp}
                  onChange={(e) => setVitalsBp(e.target.value)}
                  placeholder="120/80"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pulse (bpm) *</label>
                <input
                  type="number"
                  required
                  value={vitalsPulse}
                  onChange={(e) => setVitalsPulse(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">SpO2 Oxygen Saturation (%) *</label>
                <input
                  type="number"
                  required
                  value={vitalsSpo2}
                  onChange={(e) => setVitalsSpo2(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Body Temperature *</label>
                <input
                  type="text"
                  required
                  value={vitalsTemp}
                  onChange={(e) => setVitalsTemp(e.target.value)}
                  placeholder="98.6 F"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>
            </div>

            <button
              id="btn-save-vitals"
              type="submit"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4" />
              <span>Log Vitals &amp; Post Bedside Check Fee (₹150)</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADMINISTER CARE MODAL */}
      {/* ========================================================================= */}
      {administeringTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Administer Nursing Care</h3>
                <p className="text-xs text-slate-500">
                  {administeringTask.patientName} • {administeringTask.taskType}
                </p>
              </div>
              <button
                onClick={() => setAdministeringTask(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {actionSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Care Administered!</h4>
                <p className="text-xs text-emerald-700">{actionSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleExecuteCareSubmit} className="space-y-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <span className="font-bold text-slate-700 block">Procedure to execute:</span>
                  <p className="text-slate-900 font-medium">{administeringTask.description}</p>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Clinical Observation / Bedside Notes *</label>
                  <textarea
                    rows={2}
                    required
                    value={nurseNotes}
                    onChange={(e) => setNurseNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Supplies / Consumable Used</label>
                    <input
                      type="text"
                      value={nurseItemUsed}
                      onChange={(e) => setNurseItemUsed(e.target.value)}
                      placeholder="e.g. IV Cannula & 500ml NS"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Auto-Charge Amount (₹)</label>
                    <input
                      type="number"
                      value={nurseItemCharge}
                      onChange={(e) => setNurseItemCharge(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="p-3 bg-sky-50 rounded-xl border border-sky-200 text-[11px] text-sky-900">
                  ℹ️ <strong>System Automation:</strong> Completing this will instantly add ₹{nurseItemCharge} to the patient's centralized hospital bill. You do not need to notify billing staff.
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAdministeringTask(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-administer-care"
                    type="submit"
                    className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Complete &amp; Auto-Bill</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SCHEDULE NEW NURSING TASK */}
      {/* ========================================================================= */}
      {showNewTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Schedule Nursing Order</h3>
                <p className="text-xs text-slate-500">Create routine procedure or medication task</p>
              </div>
              <button
                onClick={() => setShowNewTaskModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewTaskSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Patient *</label>
                <select
                  value={newTaskPatientId}
                  onChange={(e) => setNewTaskPatientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Procedure Category *</label>
                <select
                  value={newTaskType}
                  onChange={(e) => setNewTaskType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                >
                  <option value="IV Infusion & Medication">IV Infusion & Medication</option>
                  <option value="Vitals Monitoring">Vitals Monitoring</option>
                  <option value="Wound Dressing & Care">Wound Dressing & Care</option>
                  <option value="Nebulization & O2">Nebulization & O2</option>
                  <option value="Catheter / Drain Care">Catheter / Drain Care</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description &amp; Medication *</label>
                <input
                  type="text"
                  required
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="e.g. Infuse Ceftriaxone 1g in 100ml NS"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Scheduled Time</label>
                  <input
                    type="time"
                    value={newTaskScheduledTime}
                    onChange={(e) => setNewTaskScheduledTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Procedure Fee (₹)</label>
                  <input
                    type="number"
                    value={newTaskFee}
                    onChange={(e) => setNewTaskFee(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-nurse-task"
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Worklist</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

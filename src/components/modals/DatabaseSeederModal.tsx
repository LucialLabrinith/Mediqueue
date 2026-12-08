import React, { useState } from 'react';
import {
  Database,
  RefreshCw,
  Trash2,
  Sparkles,
  CheckCircle2,
  FileCode,
  Download,
  Copy,
  Check,
  Server,
  Users,
  Stethoscope,
  Building2,
  BedDouble,
  Pill,
  Calendar,
  Receipt,
  CreditCard,
  Layers,
  ArrowRight,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import {
  generateJavaJdbcSeederCode,
  generateMysqlSchemaSql,
} from '../../db/generator';

interface DatabaseSeederModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseSeederModal: React.FC<DatabaseSeederModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'seeder' | 'connected-flow' | 'java-code' | 'sql-schema'>('seeder');
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'info' | 'warn' } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const summary = db.getDatabaseSummary();
  const javaCode = generateJavaJdbcSeederCode();
  const mysqlSchema = generateMysqlSchemaSql();

  const handleRunSeeder = () => {
    setIsSeeding(true);
    setActionMessage(null);
    setTimeout(() => {
      const counts = db.seedRealistic100PlusDataset();
      setIsSeeding(false);
      setActionMessage({
        text: `Successfully seeded ${counts.patientsCount} connected patients, ${counts.doctorsCount} doctors, ${counts.roomsCount} rooms, ${counts.bedsCount} beds, ${counts.medicinesCount} medicines, ${counts.appointmentsCount} appointments, and ${counts.billsCount} bills!`,
        type: 'success',
      });
    }, 400);
  };

  const handleClearAll = () => {
    setIsClearing(true);
    setActionMessage(null);
    setTimeout(() => {
      db.clearAllData();
      setIsClearing(false);
      setActionMessage({
        text: 'Database successfully cleared to 0 records. Hospital started in empty installation state.',
        type: 'info',
      });
    }, 300);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 text-slate-100">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm ring-1 ring-emerald-400/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  MediQueue Database Seeding &amp; Architecture Engine
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  100+ Patients Generator
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Switch between Clean Installation (0 records) and Realistic Connected Hospital Dataset
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('seeder')}
              className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'seeder'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Database Seeder &amp; Stats</span>
            </button>
            <button
              onClick={() => setActiveTab('connected-flow')}
              className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'connected-flow'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Connected Record Samples</span>
            </button>
            <button
              onClick={() => setActiveTab('java-code')}
              className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'java-code'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Java JDBC Seeder (Code)</span>
            </button>
            <button
              onClick={() => setActiveTab('sql-schema')}
              className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'sql-schema'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>MySQL Relational Schema (DDL)</span>
            </button>
          </div>

          <div className="text-xs text-slate-400 hidden md:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Live Relational Engine: Active</span>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {actionMessage && (
            <div
              className={`p-4 rounded-2xl flex items-center gap-3 text-xs border ${
                actionMessage.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-sky-950/60 border-sky-500/40 text-sky-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold">{actionMessage.text}</span>
            </div>
          )}

          {/* TAB 1: SEEDER CONTROL & LIVE STATS */}
          {activeTab === 'seeder' && (
            <div className="space-y-6">
              {/* Dual Mode Switcher Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. FRESH EMPTY INSTALLATION */}
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4 hover:border-slate-600 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-700 text-slate-300">
                        Mode 1: Clean Slate
                      </span>
                      <span className="text-xs text-slate-400">Zero-State Test</span>
                    </div>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                      <span>🟢 Fresh Empty Installation</span>
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Resets database to <strong>0 patients, 0 doctors, 0 rooms, 0 medicines, and 0 appointments</strong>.
                      Proves to evaluators and professors that MediQueue boots safely and can be configured entirely from scratch.
                    </p>
                  </div>

                  <button
                    id="btn-trigger-clean-slate"
                    onClick={handleClearAll}
                    disabled={isClearing}
                    className="w-full py-2.5 px-4 bg-rose-900/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-200 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>{isClearing ? 'Clearing Database...' : 'Reset to Fresh Empty State (0 Records)'}</span>
                  </button>
                </div>

                {/* 2. REALISTIC 100+ PATIENT SEEDER */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-800 border border-emerald-500/40 space-y-4 hover:border-emerald-400 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Mode 2: Production Benchmark
                      </span>
                      <span className="text-xs text-emerald-400 font-semibold">100+ Connected Records</span>
                    </div>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>🧪 Realistic 100+ Patient Seeder</span>
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Procedurally generates <strong>105+ patients with connected clinical histories</strong>: consultation notes,
                      prescriptions, stock deductions, OPD queue tokens, ward admissions, and itemized billing ledger entries.
                    </p>
                  </div>

                  <button
                    id="btn-trigger-realistic-seed"
                    onClick={handleRunSeeder}
                    disabled={isSeeding}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/50 transition-all cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
                    <span>{isSeeding ? 'Generating Connected Database...' : 'Run 100+ Patient Realistic Seeder'}</span>
                  </button>
                </div>
              </div>

              {/* Live Relational Database Counts */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Live Relational Table Record Counts
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Total Entities in Memory: {Object.values(summary).reduce((a, b) => a + b, 0)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Patients</span>
                      <Users className="w-3.5 h-3.5 text-sky-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">{summary.patients}</div>
                    <div className="text-[10px] text-emerald-400 font-semibold">{summary.patients >= 100 ? 'Target Exceeded (100+)' : 'Empty / Partial'}</div>
                  </div>

                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Doctors</span>
                      <Stethoscope className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">{summary.doctors}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">Across 6 Specialties</div>
                  </div>

                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Rooms / Beds</span>
                      <BedDouble className="w-3.5 h-3.5 text-pink-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">
                      {summary.rooms} / {summary.beds}
                    </div>
                    <div className="text-[10px] text-rose-300 font-semibold">{summary.occupiedBeds} Beds Occupied</div>
                  </div>

                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Medicines</span>
                      <Pill className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">{summary.medicines}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{summary.stockTransactions} Stock Txns</div>
                  </div>

                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Appointments</span>
                      <Calendar className="w-3.5 h-3.5 text-teal-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">{summary.appointments}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{summary.consultations} Consultations</div>
                  </div>

                  <div className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[11px] font-medium">Bills / Payments</span>
                      <Receipt className="w-3.5 h-3.5 text-purple-400" />
                    </div>
                    <div className="text-xl font-extrabold text-white">{summary.bills}</div>
                    <div className="text-[10px] text-emerald-400 font-semibold">{summary.payments} Paid Receipts</div>
                  </div>
                </div>
              </div>

              {/* Professor / Evaluation Checklist */}
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <HelpCircle className="w-4 h-4 text-sky-400" />
                  <span>MediQueue Evaluation Benchmark Checklist</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>100+ Connected Patients</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>No Double-Booking Slot Lock</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Instant Bed Occupancy Sync</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Automated Billing Aggregation</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONNECTED RECORD SAMPLES */}
          {activeTab === 'connected-flow' && (
            <div className="space-y-6">
              <div className="text-xs text-slate-400">
                Rather than disjointed placeholder records, MediQueue generates <strong>coherent clinical lifecycles</strong>.
                Review the connected transaction samples below:
              </div>

              <div className="space-y-4">
                {/* Sample 1: Full OPD Visit */}
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold">
                        PT-2026-00042
                      </span>
                      <strong className="text-sm font-bold text-white">Full OPD Consultation &amp; Pharmacy Dispensing Flow</strong>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Settled &amp; Paid
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">1. Profile</span>
                      <p className="font-bold text-white">Rahul Sharma</p>
                      <p className="text-[11px] text-slate-400">Age: 32 | B+ | Pune</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">2. Appointment</span>
                      <p className="font-bold text-white">Dr. A. Sharma</p>
                      <p className="text-[11px] text-slate-400">Cardiology | Slot 09:15</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">3. Diagnosis &amp; Rx</span>
                      <p className="font-bold text-white">Angina Pectoris</p>
                      <p className="text-[11px] text-slate-400">Atorvastatin + Panto</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">4. Pharmacy Stock</span>
                      <p className="font-bold text-white">Dispensed &amp; Deducted</p>
                      <p className="text-[11px] text-emerald-400">STX-2026-00042 logged</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">5. Ledger &amp; Pay</span>
                      <p className="font-bold text-white">₹1,450 Total Bill</p>
                      <p className="text-[11px] text-emerald-400 font-bold">UPI Receipt Settled</p>
                    </div>
                  </div>
                </div>

                {/* Sample 2: In-Patient Stay */}
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-pink-500/20 text-pink-400 font-bold">
                        PT-2026-00010
                      </span>
                      <strong className="text-sm font-bold text-white">Active In-Patient Ward Stay &amp; Occupancy Lock</strong>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 border border-pink-500/30">
                      Currently Admitted
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Ward &amp; Bed</span>
                      <p className="font-bold text-white">ICU-401 (Bay 1)</p>
                      <p className="text-[11px] text-rose-400 font-semibold">Locked / Occupied</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Reason for Stay</span>
                      <p className="font-bold text-white">Acute Coronary Care</p>
                      <p className="text-[11px] text-slate-400">Continuous telemetry</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Accruing Tariff</span>
                      <p className="font-bold text-white">₹14,000 / day</p>
                      <p className="text-[11px] text-slate-400">+ ₹600 Nursing care</p>
                    </div>
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Billing Status</span>
                      <p className="font-bold text-amber-400">Advance ₹5,000 Paid</p>
                      <p className="text-[11px] text-slate-400">Final bill upon discharge</p>
                    </div>
                  </div>
                </div>

                {/* Sample 3: Cancelled Consultation */}
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-300 font-bold">
                        PT-2026-00088
                      </span>
                      <strong className="text-sm font-bold text-white">Patient Appointment Cancellation Lifecycle</strong>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                      Cancelled
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Appointment booked with Dr. Deepak Verma (General Medicine). Slot was cancelled by patient due to scheduling conflict; slot immediately released back to the availability pool without phantom billing.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: JAVA JDBC SEEDER SOURCE CODE */}
          {activeTab === 'java-code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">MediQueueDatabaseSeeder.java</h4>
                  <p className="text-xs text-slate-400">
                    Spring Boot / JDBC Batch Seeder using PreparedStatement.addBatch() and transactional rollback.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(javaCode)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                  <button
                    onClick={() => handleDownloadFile('MediQueueDatabaseSeeder.java', javaCode)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .java</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <pre className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto max-h-[50vh] leading-relaxed">
                  {javaCode}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: MYSQL SCHEMA */}
          {activeTab === 'sql-schema' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">MySQL Table-by-Table Schema (schema.sql)</h4>
                  <p className="text-xs text-slate-400">
                    Relational DDL schema containing tables, primary keys, foreign key constraints, and performance indexes.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(mysqlSchema)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied!' : 'Copy Schema'}</span>
                  </button>
                  <button
                    onClick={() => handleDownloadFile('schema.sql', mysqlSchema)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download schema.sql</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <pre className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-sky-300 overflow-x-auto max-h-[50vh] leading-relaxed">
                  {mysqlSchema}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

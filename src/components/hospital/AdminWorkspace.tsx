import React, { useState } from 'react';
import {
  ShieldCheck,
  BarChart3,
  Sliders,
  Database,
  CheckCircle2,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { HospitalRate } from '../../types';
import { AdminReports } from './AdminReports';

export const AdminWorkspace: React.FC = () => {
  const [adminSubTab, setAdminSubTab] = useState<
    'analytics-reports' | 'rate-master' | 'sql-audit'
  >('analytics-reports');

  const rates = db.getRates();
  const logs = db.getAuditLogs();

  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [tempRateValue, setTempRateValue] = useState<number>(0);

  const handleSaveRate = (rateId: string) => {
    if (tempRateValue > 0) {
      db.updateRate(rateId, tempRateValue);
      setEditingRateId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-red-950 rounded-2xl p-6 text-white shadow-sm border border-rose-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300 shadow-inner">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Hospital Administration</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 border border-rose-400/30">
                  Super Admin Console
                </span>
              </div>
              <p className="text-xs text-rose-200 mt-1">
                Executive Analytics • Rate Master Configuration • Relational Engine Audit
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-admin-analytics"
          onClick={() => setAdminSubTab('analytics-reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            adminSubTab === 'analytics-reports'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Executive Analytics &amp; Reports</span>
        </button>

        <button
          id="btn-admin-rates"
          onClick={() => setAdminSubTab('rate-master')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            adminSubTab === 'rate-master'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Hospital Rate Master Configuration</span>
        </button>

        <button
          id="btn-admin-audit"
          onClick={() => setAdminSubTab('sql-audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            adminSubTab === 'sql-audit'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Database SQL Engine Audit Log</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: EXECUTIVE ANALYTICS */}
      {/* ========================================================================= */}
      {adminSubTab === 'analytics-reports' && <AdminReports />}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: HOSPITAL RATE MASTER */}
      {/* ========================================================================= */}
      {adminSubTab === 'rate-master' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Standard Hospital Charge Master</h3>
            <p className="text-xs text-slate-500">
              Configure baseline rates for consultations, ICU beds, general wards, and nursing procedures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rates.map((rate) => (
              <div key={rate.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{rate.serviceName || rate.name}</h4>
                    <span className="text-[10px] uppercase font-bold text-slate-400">{rate.category}</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500">{rate.id}</span>
                </div>

                {editingRateId === rate.id ? (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      value={tempRateValue}
                      onChange={(e) => setTempRateValue(Number(e.target.value))}
                      className="w-24 bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono font-bold"
                    />
                    <button
                      onClick={() => handleSaveRate(rate.id)}
                      className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingRateId(null)}
                      className="px-2 py-1 bg-slate-200 text-slate-700 rounded-lg text-xs hover:bg-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span className="text-base font-black text-slate-900 font-mono">₹{rate.rate}</span>
                    <button
                      onClick={() => {
                        setEditingRateId(rate.id);
                        setTempRateValue(rate.rate);
                      }}
                      className="text-xs text-rose-600 hover:text-rose-800 font-bold underline cursor-pointer"
                    >
                      Edit Rate
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: DATABASE AUDIT LOGS */}
      {/* ========================================================================= */}
      {adminSubTab === 'sql-audit' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">In-Memory SQL Transaction Audit Trail</h3>
            <p className="text-xs text-slate-500">Live stream of data modification statements and automated billing triggers.</p>
          </div>

          <div className="bg-slate-950 text-slate-100 rounded-xl p-4 font-mono text-xs max-h-96 overflow-y-auto space-y-2">
            {logs.slice().reverse().map((log: any) => (
              <div key={log.id} className="border-b border-slate-800 pb-1.5 last:border-0">
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span>{log.timestamp}</span>
                  <span className="text-sky-400 font-bold">{log.action}</span>
                </div>
                <p className="text-emerald-400 font-semibold mt-0.5">{log.details}</p>
                <p className="text-slate-500 text-[11px] truncate">{log.sqlStatement}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

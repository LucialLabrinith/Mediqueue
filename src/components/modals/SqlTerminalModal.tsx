import React, { useState } from 'react';
import { Terminal, Play, RotateCcw, Copy, Check, Clock, Database, Code2 } from 'lucide-react';
import { db } from '../../db/sqlEngine';

interface SqlTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SqlTerminalModal: React.FC<SqlTerminalModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState<string>(
    'SELECT * FROM appointments WHERE appointment_date = 2026-09-22;'
  );
  const [result, setResult] = useState<{
    columns: string[];
    rows: any[][];
    rowCount: number;
    executionTimeMs: number;
    error?: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'console' | 'hibernate-logs'>('console');
  const [copiedQuery, setCopiedQuery] = useState(false);

  if (!isOpen) return null;

  const quickQueries = [
    { label: 'Show Tables', sql: 'SHOW TABLES;' },
    { label: 'All Appointments', sql: 'SELECT * FROM appointments;' },
    { label: 'Low Stock Medicines', sql: 'SELECT * FROM pharmacy_inventory WHERE stock <= reorder_level;' },
    { label: 'Rooms & Occupancy', sql: 'SELECT * FROM rooms;' },
    { label: 'Hospital Invoices', sql: 'SELECT * FROM bills;' },
    { label: 'Patient Directory', sql: 'SELECT * FROM patients;' },
    { label: 'Doctors On Duty', sql: 'SELECT * FROM doctors;' },
  ];

  const handleExecute = (sqlToRun?: string) => {
    const targetSql = sqlToRun || query;
    const res = db.executeSql(targetSql);
    setResult(res);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(query);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 1500);
  };

  const hibernateLogs = db.getSqlLogs();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono font-bold text-white text-base">MediQueue Live SQL Terminal</h3>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  PostgreSQL 16 / Hibernate 6 Dialect
                </span>
              </div>
              <p className="text-xs text-slate-400">Direct SQL execution engine against in-memory hospital database</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-800 p-1 rounded-lg flex items-center text-xs">
              <button
                onClick={() => setActiveTab('console')}
                className={`px-3 py-1 rounded font-mono font-semibold transition-colors ${
                  activeTab === 'console' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                SQL Console
              </button>
              <button
                onClick={() => setActiveTab('hibernate-logs')}
                className={`px-3 py-1 rounded font-mono font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'hibernate-logs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Hibernate SQL Log</span>
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab 1: SQL Console */}
        {activeTab === 'console' && (
          <div className="flex-1 flex flex-col p-6 space-y-4 overflow-hidden">
            {/* Quick Preset Queries Bar */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Preset SQL Queries:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickQueries.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuery(q.sql);
                      handleExecute(q.sql);
                    }}
                    className="text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 px-2.5 py-1 rounded-lg transition-colors"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SQL Input Area */}
            <div className="relative">
              <textarea
                rows={3}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter SQL query (e.g. SELECT * FROM appointments;)"
                className="w-full bg-slate-950 font-mono text-xs text-emerald-400 p-3 rounded-xl border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none resize-none"
              />
              <div className="absolute right-3 bottom-4 flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg hover:bg-slate-700"
                  title="Copy SQL"
                >
                  {copiedQuery ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  id="btn-run-sql"
                  onClick={() => handleExecute()}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Execute SQL</span>
                </button>
              </div>
            </div>

            {/* Results Viewer */}
            <div className="flex-1 border border-slate-800 bg-slate-950 rounded-xl overflow-hidden flex flex-col">
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">
                  {result
                    ? `${result.rowCount} row(s) returned in ${result.executionTimeMs.toFixed(2)}ms`
                    : 'Query output table'}
                </span>
                {result?.error && (
                  <span className="text-rose-400 font-semibold">{result.error}</span>
                )}
              </div>

              <div className="flex-1 overflow-auto p-2">
                {!result ? (
                  <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs">
                    Press "Execute SQL" or select a preset above to inspect relational data
                  </div>
                ) : result.columns.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                    Query completed with 0 results.
                  </div>
                ) : (
                  <table className="w-full text-left font-mono text-xs text-slate-300">
                    <thead className="bg-slate-900 text-emerald-400 sticky top-0 border-b border-slate-800 text-[11px]">
                      <tr>
                        {result.columns.map((col, idx) => (
                          <th key={idx} className="py-2 px-3 whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {result.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-slate-900/50">
                          {row.map((val, cellIdx) => (
                            <td key={cellIdx} className="py-2 px-3 whitespace-nowrap text-slate-300">
                              {typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? 'NULL')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Hibernate SQL Execution Stream */}
        {activeTab === 'hibernate-logs' && (
          <div className="flex-1 flex flex-col p-6 space-y-3 overflow-hidden bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="text-xs font-mono font-bold text-white block">
                  Spring Data JPA &amp; Hibernate Real-Time Execution Log
                </span>
                <span className="text-[11px] text-slate-400">
                  Captures all queries executed by services with isolation levels and bind parameters
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-400">
                {hibernateLogs.length} statements logged
              </span>
            </div>

            <div className="flex-1 overflow-y-auto font-mono text-xs space-y-2 p-2 divide-y divide-slate-800">
              {hibernateLogs.map((log) => (
                <div key={log.id} className="pt-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="text-indigo-400 font-bold">{log.sourceModule} ({log.jpaEntity})</span>
                    <span className="flex items-center gap-2">
                      <span className="text-emerald-400 font-bold">[{log.transactionStatus}]</span>
                      <span>{log.executionTimeMs.toFixed(1)}ms</span>
                      <span>{log.timestamp}</span>
                    </span>
                  </div>
                  <pre className="text-emerald-400 whitespace-pre-wrap mt-0.5 text-[11px] bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                    {log.query}
                  </pre>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Rows affected: {log.rowsAffected}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

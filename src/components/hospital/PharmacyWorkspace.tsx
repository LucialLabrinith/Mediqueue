import React, { useState } from 'react';
import {
  Pill,
  Package,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Filter,
  ArrowDownToLine,
  Check,
  Clock,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { Medicine, StockTransaction, Consultation } from '../../types';

export const PharmacyWorkspace: React.FC = () => {
  const [pharmacySubTab, setPharmacySubTab] = useState<
    'inventory-stock' | 'prescriptions-queue' | 'stock-history'
  >('inventory-stock');

  const medicines = db.getMedicines();
  const consultations = db.getConsultations();
  const stockTransactions = db.getStockTransactions();

  const [filterType, setFilterType] = useState<'ALL' | 'Medicine' | 'Supplement' | 'LOW_STOCK'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Stock In Modal State
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [stockInMedId, setStockInMedId] = useState<string>(medicines[0]?.id || 'MED-001');
  const [stockInQty, setStockInQty] = useState<number>(50);
  const [stockInBatch, setStockInBatch] = useState<string>('BATCH-2026-N9');
  const [stockInSuccessMsg, setStockInSuccessMsg] = useState<string | null>(null);

  // Dispense action state
  const [dispenseSuccessMsg, setDispenseSuccessMsg] = useState<string | null>(null);

  const lowStockMeds = medicines.filter((m) => (m.stockQuantity ?? m.stock ?? 0) <= (m.reorderThreshold ?? m.reorderLevel ?? 0));

  const filteredMeds = medicines.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filterType === 'ALL') return true;
    if (filterType === 'Medicine') return m.type === 'Medicine';
    if (filterType === 'Supplement') return m.type === 'Supplement';
    if (filterType === 'LOW_STOCK') return (m.stockQuantity ?? m.stock ?? 0) <= (m.reorderThreshold ?? m.reorderLevel ?? 0);
    return true;
  });

  const handleReceiveStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const med = medicines.find((m) => m.id === stockInMedId);
    if (!med) return;

    db.receiveStock({
      medicineId: stockInMedId,
      quantity: Number(stockInQty),
      performedBy: 'Vikram Joshi (R.Ph. - Inventory Head)',
      batchNumber: stockInBatch,
    });

    setStockInSuccessMsg(
      `Restocked ${stockInQty} units of ${med.name} (Batch: ${stockInBatch}). Stock updated to ${(med.stockQuantity ?? med.stock ?? 0) + Number(stockInQty)} units.`
    );
    setTimeout(() => {
      setShowStockInModal(false);
      setStockInSuccessMsg(null);
    }, 1800);
  };

  const handleDispenseItem = (conId: string, rxId: string, medName: string) => {
    const res = db.dispenseMedicine({
      consultationId: conId,
      prescriptionItemId: rxId,
      performedBy: 'Vikram Joshi (R.Ph.)',
    });

    if (res.success) {
      setDispenseSuccessMsg(`Dispensed ${medName}! Stock deducted and auto-billed to patient ledger.`);
      setTimeout(() => {
        setDispenseSuccessMsg(null);
      }, 2000);
    } else {
      alert(res.error || 'Dispense failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Pharmacy Console Header */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-sm border border-amber-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-inner">
              <Pill className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Vikram Joshi, R.Ph.</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/30">
                  Chief Pharmacist &amp; Inventory Manager
                </span>
              </div>
              <p className="text-xs text-amber-200 mt-1">
                Hospital Formulary &amp; Dietary Supplement Restocking Hub
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-amber-300 block">Total Catalog</span>
              <span className="text-lg font-black">{medicines.length} SKUs</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-rose-300 block">Low Stock Alerts</span>
              <span className="text-lg font-black text-rose-400">{lowStockMeds.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation strictly focused on Pharmacy & Inventory */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-pharmacy-stock"
          onClick={() => setPharmacySubTab('inventory-stock')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            pharmacySubTab === 'inventory-stock'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Medicine &amp; Supplement Inventory ({medicines.length})</span>
        </button>

        <button
          id="btn-pharmacy-prescriptions"
          onClick={() => setPharmacySubTab('prescriptions-queue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            pharmacySubTab === 'prescriptions-queue'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Prescriptions Dispensing Queue</span>
        </button>

        <button
          id="btn-pharmacy-history"
          onClick={() => setPharmacySubTab('stock-history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            pharmacySubTab === 'stock-history'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Restocking &amp; Dispense Audit Log</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: MEDICINE & SUPPLEMENT INVENTORY */}
      {/* ========================================================================= */}
      {pharmacySubTab === 'inventory-stock' && (
        <div className="space-y-4">
          {dispenseSuccessMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{dispenseSuccessMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Hospital Stock Ledger &amp; Restocking</h3>
              <p className="text-xs text-slate-500">
                Manage stock counts for medications and doctor-recommended supplements.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medication or supplement..."
                  className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">All Items</option>
                <option value="Supplement">Dietary Supplements Only</option>
                <option value="Medicine">Prescription Medicines Only</option>
                <option value="LOW_STOCK">Low Stock Warnings</option>
              </select>

              <button
                id="btn-open-restock-modal"
                onClick={() => setShowStockInModal(true)}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Restock Batch</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMeds.map((med) => {
              const isLow = (med.stockQuantity ?? med.stock ?? 0) <= (med.reorderThreshold ?? med.reorderLevel ?? 0);

              return (
                <div
                  key={med.id}
                  className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 flex flex-col justify-between ${
                    isLow ? 'border-amber-300 ring-1 ring-amber-100' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{med.name}</span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              med.type === 'Supplement'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {med.type === 'Supplement' ? '🌿 SUPPLEMENT' : 'Rx MEDICINE'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 italic mt-0.5">{med.genericName}</p>
                      </div>

                      <span className="font-mono text-[10px] text-slate-400">{med.id}</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Current Stock:</span>
                        <span
                          className={`font-mono font-bold ${
                            isLow ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          {med.stockQuantity} {med.unit}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Reorder Level:</span>
                        <span className="font-mono text-slate-500">{med.reorderThreshold} {med.unit}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Retail Unit Price:</span>
                        <span className="font-mono font-bold text-slate-900">₹{med.unitPrice}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setStockInMedId(med.id);
                        setShowStockInModal(true);
                      }}
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                      <span>Restock Batch</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: PRESCRIPTIONS DISPENSING QUEUE */}
      {/* ========================================================================= */}
      {pharmacySubTab === 'prescriptions-queue' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Doctor Prescriptions Queue</h3>
              <p className="text-xs text-slate-500">
                1-Click dispense reduces warehouse inventory and automatically bills the patient.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {consultations.map((con) => (
              <div key={con.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between border-b border-slate-100 pb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{con.doctorName}</span>
                      <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                        Visit ID: {con.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Patient ID: {con.patientId} • Date: {con.date} • Diagnosis: {con.diagnosis}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {con.prescriptions.map((rx) => (
                    <div key={rx.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{rx.medicineName}</span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              rx.dispensed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rx.dispensed ? '✓ DISPENSED' : 'PENDING DISPENSATION'}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px]">
                          {rx.dosage} • {rx.duration} ({rx.quantity} units)
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900">₹{rx.totalPrice}</span>
                        {!rx.dispensed && (
                          <button
                            id={`btn-dispense-${rx.id}`}
                            onClick={() => handleDispenseItem(con.id, rx.id, rx.medicineName)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Dispense</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: RESTOCKING & DISPENSE AUDIT LOG */}
      {/* ========================================================================= */}
      {pharmacySubTab === 'stock-history' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Inventory Transaction Audit Log</h3>
            <p className="text-xs text-slate-500">Immutable ledger of incoming restock batches and outgoing dispensations.</p>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Date &amp; Time</th>
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-2">Type</th>
                  <th className="py-2.5 px-2 text-right">Quantity</th>
                  <th className="py-2.5 px-3">Performed By</th>
                  <th className="py-2.5 px-3">Batch / Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {stockTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">{tx.date}</td>
                    <td className="py-2 px-3 font-medium text-slate-900">{tx.medicineName}</td>
                    <td className="py-2 px-2">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          tx.type === 'STOCK_IN' || (tx.type as string) === 'IN' ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {tx.type === 'STOCK_IN' || (tx.type as string) === 'IN' ? 'RESTOCK (IN)' : 'DISPENSED (OUT)'}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-bold">{tx.quantity}</td>
                    <td className="py-2 px-3 text-slate-600">{tx.performedBy}</td>
                    <td className="py-2 px-3 font-mono text-slate-500 text-[11px]">
                      {tx.batchNumber || tx.referenceId || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RECEIVE STOCK / RESTOCK BATCH */}
      {/* ========================================================================= */}
      {showStockInModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Restock Medicine / Supplement</h3>
                <p className="text-xs text-slate-500">Record incoming shipment to hospital warehouse</p>
              </div>
              <button
                onClick={() => setShowStockInModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {stockInSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Inventory Updated!</h4>
                <p className="text-xs text-emerald-700">{stockInSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleReceiveStockSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Item to Restock *</label>
                  <select
                    value={stockInMedId}
                    onChange={(e) => setStockInMedId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
                  >
                    {medicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.type === 'Supplement' ? '🌿 Supplement' : 'Rx'}) — Current: {m.stockQuantity}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Quantity Received *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={stockInQty}
                      onChange={(e) => setStockInQty(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Batch / Lot Number *</label>
                    <input
                      type="text"
                      required
                      value={stockInBatch}
                      onChange={(e) => setStockInBatch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowStockInModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-restock-submit"
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Stock Receipt</span>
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

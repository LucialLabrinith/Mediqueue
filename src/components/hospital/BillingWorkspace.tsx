import React, { useState } from 'react';
import {
  CreditCard,
  FileText,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Printer,
  Search,
  DollarSign,
  TrendingUp,
  Receipt,
  RotateCcw,
  Sparkles,
  Check,
  FileSpreadsheet,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { Bill, InsuranceClaim, PatientComplaint, Patient } from '../../types';

export const BillingWorkspace: React.FC = () => {
  const [billingSubTab, setBillingSubTab] = useState<
    'invoices-ledger' | 'insurance-claims' | 'patient-disputes'
  >('invoices-ledger');

  const bills = db.getBills();
  const insuranceClaims = db.getInsuranceClaims();
  const complaints = db.getPatientComplaints();
  const patients = db.getPatients();

  // Invoice view / settlement modal
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [filterInvoiceStatus, setFilterInvoiceStatus] = useState<'ALL' | 'PENDING' | 'PAID'>('ALL');
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');

  // Settle bill modal
  const [settlingBill, setSettlingBill] = useState<Bill | null>(null);
  const [settleMethod, setSettleMethod] = useState<'Cash' | 'Card' | 'UPI' | 'Insurance'>('Cash');
  const [settleSuccessMsg, setSettleSuccessMsg] = useState<string | null>(null);

  // Insurance claim modal state
  const [settlingClaim, setSettlingClaim] = useState<InsuranceClaim | null>(null);
  const [claimApprovedAmt, setClaimApprovedAmt] = useState<number>(0);
  const [claimSettlementRef, setClaimSettlementRef] = useState<string>('IRDA-CLM-98211');
  const [claimSuccessMsg, setClaimSuccessMsg] = useState<string | null>(null);

  // New claim modal
  const [showNewClaimModal, setShowNewClaimModal] = useState(false);
  const [newClaimPatientId, setNewClaimPatientId] = useState<string>(patients[0]?.id || 'PT-2026-00452');
  const [newClaimProvider, setNewClaimProvider] = useState('Star Health & Allied Insurance');
  const [newClaimPolicyNo, setNewClaimPolicyNo] = useState('STAR-HLTH-8829-X');
  const [newClaimAmount, setNewClaimAmount] = useState<number>(15000);
  const [newClaimPreAuth, setNewClaimPreAuth] = useState<number>(12000);

  // Grievance resolution modal state
  const [resolvingComplaint, setResolvingComplaint] = useState<PatientComplaint | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<'RESOLVED' | 'REFUNDED_CREDITED'>('REFUNDED_CREDITED');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionRefundAmount, setResolutionRefundAmount] = useState<number>(0);
  const [complaintSuccessMsg, setComplaintSuccessMsg] = useState<string | null>(null);

  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'INVESTIGATING');
  const resolvedComplaints = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'REFUNDED_CREDITED');

  const filteredBills = bills.filter((b) => {
    const matchesFilter = filterInvoiceStatus === 'ALL' || b.status === filterInvoiceStatus;
    const matchesSearch =
      b.id.toLowerCase().includes(invoiceSearchQuery.toLowerCase()) ||
      b.patientName.toLowerCase().includes(invoiceSearchQuery.toLowerCase()) ||
      b.patientId.toLowerCase().includes(invoiceSearchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalRevenue = bills
    .filter((b) => b.status === 'PAID')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const totalOutstanding = bills
    .filter((b) => b.status === 'PENDING')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const handleExecuteSettleBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingBill) return;

    const res = db.processPayment({
      billId: settlingBill.id,
      paymentMethod: settleMethod as any,
    });

    if (res.success) {
      setSettleSuccessMsg(`Bill #${settlingBill.id} marked PAID! Receipt Txn #${res.transactionId} generated.`);
      setTimeout(() => {
        setSettlingBill(null);
        setSettleSuccessMsg(null);
      }, 1800);
    }
  };

  const handleOpenSettleClaim = (claim: InsuranceClaim) => {
    setSettlingClaim(claim);
    setClaimApprovedAmt(claim.preAuthApprovedAmount || claim.totalClaimAmount || claim.claimAmount);
    setClaimSettlementRef(`INS-TXN-${Math.floor(100000 + Math.random() * 900000)}`);
    setClaimSuccessMsg(null);
  };

  const handleExecuteSettleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingClaim) return;

    const res = db.settleInsuranceClaim(
      settlingClaim.id,
      Number(claimApprovedAmt),
      claimSettlementRef
    );

    if (res.success) {
      setClaimSuccessMsg(
        `Insurance Claim #${settlingClaim.id} settled! Approved ₹${claimApprovedAmt} has been credited to Invoice #${res.billId || 'ledger'}. Remaining balance updated.`
      );
      setTimeout(() => {
        setSettlingClaim(null);
        setClaimSuccessMsg(null);
      }, 2000);
    }
  };

  const handleCreateNewClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === newClaimPatientId);
    if (!pt) return;

    const ptBill = bills.find((b) => b.patientId === pt.id && b.status === 'PENDING') || bills[0];

    db.submitInsuranceClaim({
      patientId: pt.id,
      patientName: pt.name,
      billId: ptBill ? ptBill.id : 'BILL-GEN',
      insuranceProvider: newClaimProvider,
      policyNumber: newClaimPolicyNo,
      claimAmount: Number(newClaimAmount),
      totalClaimAmount: Number(newClaimAmount),
      preAuthApprovedAmount: Number(newClaimPreAuth),
      approvedAmount: 0,
      coPayAmount: 0,
      patientPayable: Number(newClaimAmount),
    });

    setShowNewClaimModal(false);
  };

  const handleOpenResolveComplaint = (cmp: PatientComplaint) => {
    setResolvingComplaint(cmp);
    setResolutionStatus('REFUNDED_CREDITED');
    setResolutionRefundAmount(cmp.disputedAmount || 350);
    setResolutionNotes(
      `Hospital billing audit conducted for item "${cmp.disputedItemDescription || cmp.subject}". Credit note issued to correct patient statement.`
    );
    setComplaintSuccessMsg(null);
  };

  const handleExecuteResolveComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingComplaint) return;

    const res = db.resolvePatientComplaint(
      resolvingComplaint.id,
      'Sunil Mehta (Chief Billing Officer)',
      resolutionStatus,
      resolutionNotes,
      resolutionStatus === 'REFUNDED_CREDITED' ? Number(resolutionRefundAmount) : undefined
    );

    if (res.success) {
      setComplaintSuccessMsg(
        `Grievance #${resolvingComplaint.id} resolved! ${
          res.creditApplied
            ? `Credit adjustment of ₹${resolutionRefundAmount} applied to patient invoice.`
            : 'Resolution logged.'
        }`
      );
      setTimeout(() => {
        setResolvingComplaint(null);
        setComplaintSuccessMsg(null);
      }, 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Billing Console Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-sm border border-purple-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 shadow-inner">
              <CreditCard className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Sunil Mehta</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30">
                  Chief Billing &amp; TPA Insurance Officer
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-1">
                Centralized Revenue Cycle • Automated Real-time Ledger Synchronization
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-300 block">Total Collected</span>
              <span className="text-lg font-black text-emerald-400">₹{totalRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-amber-300 block">Pending Ledger</span>
              <span className="text-lg font-black text-amber-400">₹{totalOutstanding.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] uppercase font-bold text-rose-300 block">Open Grievances</span>
              <span className="text-lg font-black text-rose-400">{openComplaints.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation strictly focused on Billing duties */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="btn-billing-invoices"
          onClick={() => setBillingSubTab('invoices-ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            billingSubTab === 'invoices-ledger'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Automated Patient Invoices &amp; Ledgers ({bills.length})</span>
        </button>

        <button
          id="btn-billing-insurance"
          onClick={() => setBillingSubTab('insurance-claims')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            billingSubTab === 'insurance-claims'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Insurance Claims &amp; Cashless TPA ({insuranceClaims.length})</span>
        </button>

        <button
          id="btn-billing-disputes"
          onClick={() => setBillingSubTab('patient-disputes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
            billingSubTab === 'patient-disputes'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>Patient Disputes &amp; Grievances Desk</span>
          {openComplaints.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
              {openComplaints.length}
            </span>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: AUTOMATED PATIENT INVOICES & REAL-TIME LEDGERS */}
      {/* ========================================================================= */}
      {billingSubTab === 'invoices-ledger' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Real-time Automated Invoices</h3>
              <p className="text-xs text-slate-500">
                Itemized hospital charges auto-accumulated from Doctor OPD visits, Bedside Nursing care, Room days, and Pharmacy items.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={invoiceSearchQuery}
                  onChange={(e) => setInvoiceSearchQuery(e.target.value)}
                  placeholder="Search invoice or patient..."
                  className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900"
                />
              </div>

              <select
                value={filterInvoiceStatus}
                onChange={(e) => setFilterInvoiceStatus(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Payment</option>
                <option value="PAID">Paid Invoices</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBills.map((bill) => {
              const isPaid = bill.status === 'PAID';

              return (
                <div
                  key={bill.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-black text-slate-900">#{bill.id}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isPaid ? '✓ PAID' : 'PENDING PAYMENT'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 font-semibold mt-0.5">
                          {bill.patientName} <span className="font-mono text-slate-400">({bill.patientId})</span>
                        </p>
                        <p className="text-[11px] text-slate-400">Date: {bill.billDate}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900 block font-mono">
                          ₹{bill.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-400">{bill.items.length} line items</span>
                      </div>
                    </div>

                    {/* Line items preview */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-100">
                          <tr>
                            <th className="py-1.5 px-3">Description</th>
                            <th className="py-1.5 px-2 text-right">Qty</th>
                            <th className="py-1.5 px-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {bill.items.slice(0, 4).map((item) => (
                            <tr key={item.id}>
                              <td className="py-1.5 px-3">
                                <span className="font-medium text-slate-900 truncate max-w-xs block">
                                  {item.description}
                                </span>
                                <span className="text-[9px] text-slate-400 uppercase">{item.category}</span>
                              </td>
                              <td className="py-1.5 px-2 text-right font-mono">{item.quantity}</td>
                              <td className="py-1.5 px-3 text-right font-mono font-medium">₹{item.totalPrice}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {bill.items.length > 4 && (
                        <div className="p-1.5 bg-slate-50 text-center text-[10px] text-slate-500 font-medium">
                          + {bill.items.length - 4} more itemized charges...
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedBill(bill)}
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Full Invoice Audit</span>
                    </button>

                    {!isPaid && (
                      <button
                        id={`btn-settle-${bill.id}`}
                        onClick={() => {
                          setSettlingBill(bill);
                          setSettleSuccessMsg(null);
                        }}
                        className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Settle &amp; Receipt</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: INSURANCE CLAIMS & CASHLESS TPA */}
      {/* ========================================================================= */}
      {billingSubTab === 'insurance-claims' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Insurance &amp; TPA Cashless Desk</h3>
              <p className="text-xs text-slate-500">
                Process health insurance pre-authorizations and credit insurance settlements directly to patient invoices.
              </p>
            </div>

            <button
              onClick={() => setShowNewClaimModal(true)}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>+ Initiate New Insurance Pre-Auth</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insuranceClaims.map((claim) => {
              const isSettled = claim.status === 'SETTLED';

              return (
                <div
                  key={claim.id}
                  className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 flex flex-col justify-between ${
                    isSettled ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{claim.insuranceProvider}</span>
                          <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                            {claim.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Patient: {claim.patientName} ({claim.patientId}) • Policy: {claim.policyNumber}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSettled
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Total Claim Submitted:</span>
                        <span className="font-mono font-bold text-slate-900">
                          ₹{(claim.totalClaimAmount || claim.claimAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Pre-Auth Approved Limit:</span>
                        <span className="font-mono font-bold text-emerald-700">
                          ₹{(claim.preAuthApprovedAmount || claim.approvedAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Patient Co-Pay / Deductible:</span>
                        <span className="font-mono text-slate-500">₹{claim.coPayAmount || 0}</span>
                      </div>
                      {isSettled && (
                        <div className="flex justify-between text-emerald-800 pt-1 border-t border-slate-200">
                          <span>Insurance Settled:</span>
                          <span className="font-mono font-bold">
                            ₹{(claim.settledAmount || claim.approvedAmount || 0).toLocaleString('en-IN')} (Ref: {claim.settlementRef || claim.tpaRefNumber})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isSettled && (
                    <button
                      id={`btn-settle-claim-${claim.id}`}
                      onClick={() => handleOpenSettleClaim(claim)}
                      className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Settle Claim &amp; Credit Invoice</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: PATIENT DISPUTES & GRIEVANCE RESOLUTION DESK */}
      {/* ========================================================================= */}
      {billingSubTab === 'patient-disputes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Patient Disputes &amp; Grievance Resolution Desk</h3>
              <p className="text-xs text-slate-500">
                Patients reporting discrepancies (e.g. billed for unreceived service or wrong quantity). Resolve with 1-click ledger credit.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-600">
              {openComplaints.length} Urgent / Open Discrepancies
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {complaints.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                No patient complaints or discrepancies reported.
              </div>
            ) : (
              complaints.map((cmp) => {
                const isResolved = cmp.status === 'RESOLVED' || cmp.status === 'REFUNDED_CREDITED';

                return (
                  <div
                    key={cmp.id}
                    className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 flex flex-col justify-between ${
                      !isResolved ? 'border-amber-300 ring-1 ring-amber-100' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{cmp.subject}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                cmp.priority === 'URGENT'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {cmp.priority} PRIORITY
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Raised by: <strong>{cmp.patientName}</strong> ({cmp.patientId}) • {cmp.createdAt}
                          </p>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {cmp.status}
                        </span>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 text-xs">
                        <span className="font-semibold text-slate-800 block">Category: {cmp.category}</span>
                        <p className="text-slate-700 italic">"{cmp.description}"</p>
                        {cmp.disputedItemDescription && (
                          <div className="flex justify-between text-slate-800 font-medium pt-1 border-t border-slate-200">
                            <span>Disputed Item: {cmp.disputedItemDescription}</span>
                            {cmp.disputedAmount && (
                              <span className="font-mono text-rose-600 font-bold">₹{cmp.disputedAmount}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {isResolved && (
                        <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-900 space-y-0.5">
                          <p className="font-semibold">Resolved by {cmp.resolvedBy} at {cmp.resolvedAt}</p>
                          <p className="text-slate-600 italic">"{cmp.resolutionNotes}"</p>
                          {cmp.refundAmount && (
                            <p className="font-bold text-emerald-700">✓ Refunded / Credited: ₹{cmp.refundAmount}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {!isResolved && (
                      <button
                        id={`btn-resolve-complaint-${cmp.id}`}
                        onClick={() => handleOpenResolveComplaint(cmp)}
                        className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Investigate &amp; Issue Resolution / Credit</span>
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
      {/* MODAL 1: SETTLE BILL & PRINT RECEIPT MODAL */}
      {/* ========================================================================= */}
      {settlingBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Hospital Billing Cash Counter</h3>
                <p className="text-xs text-slate-500">
                  Bill #{settlingBill.id} • {settlingBill.patientName}
                </p>
              </div>
              <button
                onClick={() => setSettlingBill(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {settleSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Payment Settled!</h4>
                <p className="text-xs text-emerald-700">{settleSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleExecuteSettleBill} className="space-y-4 text-xs">
                <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 flex justify-between items-center">
                  <span className="font-medium text-purple-900">Total Payable:</span>
                  <span className="text-xl font-black text-purple-950 font-mono">
                    ₹{settlingBill.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-2">Select Payment Channel:</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['Cash', 'Card', 'UPI', 'Insurance'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSettleMethod(m)}
                        className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                          settleMethod === m
                            ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSettlingBill(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-settle-bill"
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Receipt &amp; Settle</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SETTLE INSURANCE CLAIM MODAL */}
      {/* ========================================================================= */}
      {settlingClaim && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Settle Insurance Cashless Claim</h3>
                <p className="text-xs text-slate-500">
                  {settlingClaim.insuranceProvider} • {settlingClaim.patientName}
                </p>
              </div>
              <button
                onClick={() => setSettlingClaim(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {claimSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Claim Settled!</h4>
                <p className="text-xs text-emerald-700">{claimSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleExecuteSettleClaimSubmit} className="space-y-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Claim Amount:</span>
                    <span className="font-mono font-bold text-slate-900">₹{settlingClaim.totalClaimAmount || settlingClaim.claimAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Pre-Auth Approved Limit:</span>
                    <span className="font-mono font-bold text-emerald-700">₹{settlingClaim.preAuthApprovedAmount || settlingClaim.approvedAmount || 0}</span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Approved Settlement Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={claimApprovedAmt}
                    onChange={(e) => setClaimApprovedAmt(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Insurer Settlement Reference Code *</label>
                  <input
                    type="text"
                    required
                    value={claimSettlementRef}
                    onChange={(e) => setClaimSettlementRef(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSettlingClaim(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-settle-claim"
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Apply Settlement to Bill</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: RESOLVE PATIENT COMPLAINT & ISSUE CREDIT */}
      {/* ========================================================================= */}
      {resolvingComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Resolve Patient Discrepancy</h3>
                <p className="text-xs text-slate-500">
                  Grievance #{resolvingComplaint.id} • {resolvingComplaint.patientName}
                </p>
              </div>
              <button
                onClick={() => setResolvingComplaint(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {complaintSuccessMsg ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-base text-emerald-900">Dispute Resolved!</h4>
                <p className="text-xs text-emerald-700">{complaintSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleExecuteResolveComplaintSubmit} className="space-y-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <span className="font-bold text-slate-700 block">Reported Discrepancy:</span>
                  <p className="text-slate-900 font-medium italic">"{resolvingComplaint.description}"</p>
                  {resolvingComplaint.disputedItemDescription && (
                    <p className="text-slate-600 pt-1">Item: {resolvingComplaint.disputedItemDescription}</p>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Resolution Outcome:</label>
                  <select
                    value={resolutionStatus}
                    onChange={(e) => setResolutionStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold"
                  >
                    <option value="REFUNDED_CREDITED">Issue Credit Adjustment to Patient Bill</option>
                    <option value="RESOLVED">Resolved with Clinical Clarification (No refund)</option>
                  </select>
                </div>

                {resolutionStatus === 'REFUNDED_CREDITED' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Ledger Credit / Refund Amount (₹) *</label>
                    <input
                      type="number"
                      required
                      value={resolutionRefundAmount}
                      onChange={(e) => setResolutionRefundAmount(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono font-bold"
                    />
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Resolution Findings &amp; Notes *</label>
                  <textarea
                    rows={3}
                    required
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Findings after verifying nurse worklist and medication dispensing log..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setResolvingComplaint(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-resolve-complaint"
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Post Resolution &amp; Adjust Bill</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: FULL INVOICE BREAKDOWN VIEW */}
      {/* ========================================================================= */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Tax Invoice #{selectedBill.id}</h3>
                <p className="text-xs text-slate-500">
                  {selectedBill.patientName} ({selectedBill.patientId}) • Issued: {selectedBill.billDate}
                </p>
              </div>
              <button
                onClick={() => setSelectedBill(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">Item / Service</th>
                    <th className="py-2 px-2">Category</th>
                    <th className="py-2 px-2 text-right">Qty</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {selectedBill.items.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{it.description}</td>
                      <td className="py-2 px-2 text-slate-500 text-[10px] uppercase">{it.category}</td>
                      <td className="py-2 px-2 text-right font-mono">{it.quantity}</td>
                      <td className="py-2 px-3 text-right font-mono font-medium">₹{it.totalPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono font-medium">₹{selectedBill.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>5% GST:</span>
                <span className="font-mono font-medium">₹{selectedBill.taxAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-1 border-t border-slate-200">
                <span>Total Amount:</span>
                <span className="font-mono text-purple-900">₹{selectedBill.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedBill(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-slate-800 cursor-pointer"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: NEW INSURANCE CLAIM PRE-AUTH MODAL */}
      {/* ========================================================================= */}
      {showNewClaimModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Initiate Insurance Pre-Auth</h3>
                <p className="text-xs text-slate-500">Submit cashless authorization to insurer</p>
              </div>
              <button
                onClick={() => setShowNewClaimModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewClaimSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Patient *</label>
                <select
                  value={newClaimPatientId}
                  onChange={(e) => setNewClaimPatientId(e.target.value)}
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
                <label className="font-bold text-slate-700 block mb-1">Insurance Provider *</label>
                <input
                  type="text"
                  required
                  value={newClaimProvider}
                  onChange={(e) => setNewClaimProvider(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Policy / Card Number *</label>
                <input
                  type="text"
                  required
                  value={newClaimPolicyNo}
                  onChange={(e) => setNewClaimPolicyNo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Total Claim Estimate (₹)</label>
                  <input
                    type="number"
                    value={newClaimAmount}
                    onChange={(e) => setNewClaimAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pre-Auth Initial (₹)</label>
                  <input
                    type="number"
                    value={newClaimPreAuth}
                    onChange={(e) => setNewClaimPreAuth(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewClaimModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-pre-auth"
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Submit Pre-Auth</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

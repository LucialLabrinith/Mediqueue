import React, { useState, useEffect } from 'react';
import {
  Building2,
  Bed as BedIcon,
  User,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Plus,
  Stethoscope,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { db } from '../../db/sqlEngine';
import { Room, Bed, Admission, Patient, Doctor } from '../../types';

interface RoomOccupancyBoardProps {
  onSelectBed?: (bedId: string) => void;
}

export const RoomOccupancyBoard: React.FC<RoomOccupancyBoardProps> = ({ onSelectBed }) => {
  const [, setDbVersion] = useState(0);

  // Subscribe to real-time database state updates
  useEffect(() => {
    const unsub = db.subscribe(() => {
      setDbVersion((v) => v + 1);
    });
    return unsub;
  }, []);

  const rooms = db.getRooms();
  const beds = db.getBeds();
  const admissions = db.getAdmissions();
  const patients = db.getPatients();
  const doctors = db.getDoctors();
  const rates = db.getRates();

  // Active Ward Filter
  const [selectedWard, setSelectedWard] = useState<'All' | 'General' | 'Semi-Private' | 'Private' | 'ICU'>('All');
  const [activeView, setActiveView] = useState<'inpatient-wards' | 'consultancy-rooms'>('inpatient-wards');

  // Modal State for Bed Clicking:
  // 1. Click on Vacant Bed (Green) -> Initiates Admission
  const [admitBed, setAdmitBed] = useState<{ room: Room; bed: Bed } | null>(null);
  const [admitPatientId, setAdmitPatientId] = useState<string>(patients[0]?.id || '');
  const [admitStartDate, setAdmitStartDate] = useState<string>('2026-09-22');
  const [admitEndDate, setAdmitEndDate] = useState<string>('2026-09-26');
  const [admitDoctorId, setAdmitDoctorId] = useState<string>('DOC-101');
  const [admitReason, setAdmitReason] = useState<string>('Post-operative care and observation');
  const [admitError, setAdmitError] = useState<string | null>(null);
  const [admitSuccess, setAdmitSuccess] = useState<string | null>(null);

  // 2. Click on Occupied Bed (Red) -> Initiates Discharge or Stay Extension
  const [occupiedBedInfo, setOccupiedBedInfo] = useState<{
    bed: Bed;
    room: Room;
    admission: Admission;
  } | null>(null);
  const [extensionDays, setExtensionDays] = useState<number>(2);
  const [dischargeMessage, setDischargeMessage] = useState<string | null>(null);

  // OPD Consultancy Rooms schedule
  const consultancyRooms = [
    { roomNumber: 'Room 204', block: 'OPD Block B', doctor: 'Dr. A. Sharma', dept: 'Cardiology', shift: '09:00 - 14:00', status: 'In Session' },
    { roomNumber: 'Room 108', block: 'OPD Block A', doctor: 'Dr. Priya Nair', dept: 'Orthopedics', shift: '10:00 - 15:00', status: 'In Session' },
    { roomNumber: 'Room 302', block: 'OPD Block C', doctor: 'Dr. Rajesh Rao', dept: 'Neurology', shift: '11:00 - 16:00', status: 'Upcoming' },
    { roomNumber: 'Room 105', block: 'OPD Block A', doctor: 'Dr. Sunita Patel', dept: 'Pediatrics', shift: '09:30 - 14:30', status: 'In Session' },
    { roomNumber: 'Room 210', block: 'OPD Block B', doctor: 'Dr. Vikram Malhotra', dept: 'General Medicine', shift: '09:00 - 17:00', status: 'In Session' },
  ];

  // Filtered rooms
  const filteredRooms = selectedWard === 'All' ? rooms : rooms.filter((r) => r.wardType === selectedWard);

  // Handle clicking on a bed
  const handleBedClick = (bed: Bed, room: Room) => {
    if (!bed.isOccupied) {
      // Vacant bed -> Open Admission modal
      setAdmitBed({ room, bed });
      setAdmitError(null);
      setAdmitSuccess(null);
      setOccupiedBedInfo(null);
    } else {
      // Occupied bed -> Find admission and open Bed Dossier / Discharge
      const matchingAdm = admissions.find((a) => a.id === bed.currentAdmissionId) || admissions.find((a) => a.bedId === bed.id && a.status === 'ADMITTED');
      if (matchingAdm) {
        setOccupiedBedInfo({ bed, room, admission: matchingAdm });
        setDischargeMessage(null);
        setAdmitBed(null);
      }
    }
  };

  const handleConfirmAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitBed) return;
    setAdmitError(null);
    setAdmitSuccess(null);

    const pt = patients.find((p) => p.id === admitPatientId);
    if (!pt) {
      setAdmitError('Invalid patient selected.');
      return;
    }

    const res = db.admitPatient({
      patientId: pt.id,
      patientName: pt.name,
      roomId: admitBed.room.id,
      bedId: admitBed.bed.id,
      wardType: admitBed.room.wardType,
      admissionDate: admitStartDate,
      expectedDischargeDate: admitEndDate,
      attendingDoctorId: admitDoctorId,
      reasonForAdmission: admitReason,
    });

    if (!res.success) {
      setAdmitError(res.error || 'Failed to admit patient.');
    } else {
      setAdmitSuccess(`Patient ${pt.name} successfully admitted to ${admitBed.bed.bedNumber} in ${admitBed.room.roomNumber}!`);
      setTimeout(() => {
        setAdmitBed(null);
        setAdmitSuccess(null);
      }, 1200);
    }
  };

  const handleExecuteDischarge = (admId: string) => {
    const res = db.dischargePatient(admId);
    if (res.success) {
      setDischargeMessage(`Patient discharged successfully! Bed released to AVAILABLE (🟢) and final invoice #${res.billId} prepared.`);
      setTimeout(() => {
        setOccupiedBedInfo(null);
        setDischargeMessage(null);
      }, 1400);
    } else {
      alert(res.error || 'Discharge failed.');
    }
  };

  const handleExtendStay = (admId: string) => {
    const res = db.extendStay(admId, extensionDays);
    if (!res.success) {
      alert(res.error || 'Stay extension failed due to conflicting room reservation.');
    } else {
      setDischargeMessage(`Stay successfully extended by ${extensionDays} days!`);
      setTimeout(() => {
        setOccupiedBedInfo(null);
        setDischargeMessage(null);
      }, 1200);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-black text-lg text-slate-900">Room &amp; Bed Occupancy Management</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Interactive Bed Matrix
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any <strong className="text-emerald-700">🟢 Vacant Bed</strong> to admit a patient, or click an{' '}
            <strong className="text-rose-700">🔴 Occupied Bed</strong> to initiate discharge or extend stay.
          </p>
        </div>

        {/* View Switcher: In-Patient Wards vs OPD Consultancy Rooms */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveView('inpatient-wards')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeView === 'inpatient-wards' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BedIcon className="w-3.5 h-3.5 text-sky-600" />
            <span>In-Patient Wards</span>
          </button>
          <button
            onClick={() => setActiveView('consultancy-rooms')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeView === 'consultancy-rooms' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
            <span>OPD Consultancy Rooms</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: IN-PATIENT WARDS OCCUPANCY BOARD */}
      {/* ========================================================================= */}
      {activeView === 'inpatient-wards' && (
        <div className="space-y-6">
          {/* Ward Type Pills Filter & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['All', 'General', 'Semi-Private', 'Private', 'ICU'] as const).map((ward) => (
                <button
                  key={ward}
                  onClick={() => setSelectedWard(ward)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedWard === ward
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {ward} {ward !== 'All' ? 'Ward' : 'Wards'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>🟢 Vacant (Click to Admit)</span>
              </span>
              <span className="flex items-center gap-1.5 text-rose-800 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>🔴 Occupied (Click to Discharge)</span>
              </span>
            </div>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRooms.map((room) => {
              const roomBeds = beds.filter((b) => b.roomId === room.id);
              const isFull = room.occupiedBeds >= room.totalBeds;
              const rateInfo = rates.find((r) => r.name.toLowerCase().includes(room.wardType.toLowerCase()));

              return (
                <div
                  key={room.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4 hover:shadow-md transition-shadow"
                >
                  {/* Room Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-base text-slate-900">Room {room.roomNumber}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {room.wardType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Floor {room.floor} • Rate: ₹{room.dailyRate || rateInfo?.rate}/day
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isFull ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {room.occupiedBeds} / {room.totalBeds} Beds Occupied
                    </span>
                  </div>

                  {/* Bed Level Visual Cards */}
                  <div className="space-y-2 pt-1 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Individual Beds (Click to Manage):
                    </span>

                    <div className="grid grid-cols-2 gap-2.5">
                      {roomBeds.map((bed) => {
                        const matchingAdm = admissions.find((a) => a.id === bed.currentAdmissionId);
                        return (
                          <button
                            key={bed.id}
                            id={`bed-btn-${bed.id}`}
                            onClick={() => handleBedClick(bed, room)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative group flex flex-col justify-between ${
                              bed.isOccupied
                                ? 'bg-rose-50/80 hover:bg-rose-100/90 border-rose-300 text-rose-950'
                                : 'bg-emerald-50/80 hover:bg-emerald-100/90 border-emerald-300 text-emerald-950'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-black text-xs">{bed.bedNumber}</span>
                              <span className="text-xs">{bed.isOccupied ? '🔴' : '🟢'}</span>
                            </div>

                            <div className="mt-2 text-[11px] truncate">
                              {bed.isOccupied ? (
                                <>
                                  <span className="font-bold text-slate-900 block truncate">
                                    {bed.currentPatientName || 'Admitted'}
                                  </span>
                                  <span className="text-[10px] text-rose-700 block truncate">
                                    Discharge: {matchingAdm?.expectedDischargeDate?.slice(5) || 'Ongoing'}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="font-semibold text-emerald-700 block">Available</span>
                                  <span className="text-[10px] text-emerald-600 block group-hover:underline">
                                    + Click to Admit
                                  </span>
                                </>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: OPD CONSULTANCY ROOMS SCHEDULE */}
      {/* ========================================================================= */}
      {activeView === 'consultancy-rooms' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h4 className="font-bold text-base text-slate-900">OPD Consultancy Rooms Directory</h4>
            <p className="text-xs text-slate-500">
              Doctor clinic assignments and active consultation session time blocks across OPD blocks.
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Consultation Room</th>
                  <th className="py-3 px-3">Location Block</th>
                  <th className="py-3 px-3">Consulting Specialist</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Shift Timing</th>
                  <th className="py-3 px-3">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {consultancyRooms.map((cr, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-bold text-slate-900">{cr.roomNumber}</td>
                    <td className="py-3 px-3 text-slate-600">{cr.block}</td>
                    <td className="py-3 px-3 font-bold text-indigo-700">{cr.doctor}</td>
                    <td className="py-3 px-3 text-slate-800">{cr.dept}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{cr.shift}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          cr.status === 'In Session' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {cr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: INITIATE ADMISSION (CLICKED ON GREEN BED) */}
      {/* ========================================================================= */}
      {admitBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">Initiate Patient Admission</h3>
                <p className="text-xs text-slate-500">
                  Target: <strong className="text-slate-900">{admitBed.bed.bedNumber}</strong> in Room {admitBed.room.roomNumber} ({admitBed.room.wardType} Ward)
                </p>
              </div>
              <button
                onClick={() => setAdmitBed(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            {admitError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{admitError}</span>
              </div>
            )}

            {admitSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{admitSuccess}</span>
              </div>
            )}

            <form onSubmit={handleConfirmAdmission} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select Patient to Admit</label>
                <select
                  value={admitPatientId}
                  onChange={(e) => setAdmitPatientId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) • Blood: {p.bloodGroup} • Age {p.age}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Admission Start Date</label>
                  <input
                    type="date"
                    required
                    value={admitStartDate}
                    onChange={(e) => setAdmitStartDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Expected Discharge Date</label>
                  <input
                    type="date"
                    required
                    value={admitEndDate}
                    onChange={(e) => setAdmitEndDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Attending Physician</label>
                <select
                  value={admitDoctorId}
                  onChange={(e) => setAdmitDoctorId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 focus:bg-white"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.department} - {d.specialization})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Admission Reason</label>
                <textarea
                  rows={2}
                  value={admitReason}
                  onChange={(e) => setAdmitReason(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdmitBed(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-bed-admission"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                >
                  Confirm &amp; Occupy Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: BED DETAILS & DISCHARGE / EXTEND (CLICKED ON RED BED) */}
      {/* ========================================================================= */}
      {occupiedBedInfo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-lg text-slate-900">Bed Occupancy Details</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                    🔴 OCCUPIED
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {occupiedBedInfo.bed.bedNumber} • Room {occupiedBedInfo.room.roomNumber} ({occupiedBedInfo.room.wardType} Ward)
                </p>
              </div>
              <button
                onClick={() => setOccupiedBedInfo(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            {dischargeMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{dischargeMessage}</span>
              </div>
            )}

            {/* Patient Inpatient Dossier */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Patient:</span>
                <span className="font-bold text-slate-900">
                  {occupiedBedInfo.admission.patientName} ({occupiedBedInfo.admission.patientId})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Admission ID:</span>
                <span className="font-mono font-semibold text-slate-800">{occupiedBedInfo.admission.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Admitted Date:</span>
                <span className="font-mono text-slate-900 font-semibold">{occupiedBedInfo.admission.admissionDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expected Discharge:</span>
                <span className="font-mono text-slate-900 font-semibold">{occupiedBedInfo.admission.expectedDischargeDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Attending Physician:</span>
                <span className="font-semibold text-slate-900">{occupiedBedInfo.admission.attendingDoctorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Daily Ward Rate:</span>
                <span className="font-bold text-slate-900">₹{occupiedBedInfo.admission.dailyRate}/day</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Clinical Reason:</span>
                <p className="text-slate-700 mt-0.5">{occupiedBedInfo.admission.reasonForAdmission}</p>
              </div>
            </div>

            {/* Action Buttons: Discharge or Extend Stay */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={extensionDays}
                  onChange={(e) => setExtensionDays(Number(e.target.value))}
                  className="w-20 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-center font-mono"
                />
                <button
                  onClick={() => handleExtendStay(occupiedBedInfo.admission.id)}
                  className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Extend Stay by {extensionDays} Days
                </button>
              </div>

              <button
                id="btn-discharge-bed-patient"
                onClick={() => handleExecuteDischarge(occupiedBedInfo.admission.id)}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Discharge Patient &amp; Release Bed to Vacant (🟢)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

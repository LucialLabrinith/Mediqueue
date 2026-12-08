import React from 'react';
import {
  ArrowLeft,
  Home,
  Building2,
  User,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { PortalType, UserRole } from '../../types';

interface ReturningBarProps {
  currentPortal: PortalType;
  currentRole: UserRole;
  onNavigate: (portal: PortalType, role?: UserRole) => void;
  pageTitle?: string;
  badgeText?: string;
  onOpenAiSidebar?: () => void;
}

export const ReturningBar: React.FC<ReturningBarProps> = ({
  currentPortal,
  currentRole,
  onNavigate,
  pageTitle,
  badgeText,
  onOpenAiSidebar,
}) => {
  return (
    <div className="bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-2xl p-3 px-4 shadow-xs mb-5 flex flex-wrap items-center justify-between gap-3 text-xs">
      {/* Left Breadcrumbs & Back Navigation */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          id="btn-return-overview"
          onClick={() => {
            if (currentPortal === 'hospital') {
              onNavigate('hospital', 'admin');
            } else {
              onNavigate('patient', 'patient');
            }
          }}
          title="Return to Main Console Overview"
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
          <span>Back</span>
        </button>

        <div className="h-4 w-px bg-slate-300 hidden sm:block" />

        <div className="flex items-center gap-1.5 text-slate-600 font-medium">
          <span className="flex items-center gap-1 font-semibold text-slate-800">
            {currentPortal === 'hospital' ? (
              <>
                <Building2 className="w-3.5 h-3.5 text-sky-600" />
                <span>Hospital Operations</span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5 text-indigo-600" />
                <span>Patient Portal</span>
              </>
            )}
          </span>

          <ChevronRight className="w-3 h-3 text-slate-400" />

          <span className="font-bold text-slate-900 capitalize">
            {pageTitle || `${currentRole} Console`}
          </span>

          {badgeText && (
            <span className="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              {badgeText}
            </span>
          )}
        </div>
      </div>

      {/* Right Quick Switchers & Return Options */}
      <div className="flex items-center gap-2 flex-wrap">
        {onOpenAiSidebar && (
          <button
            onClick={onOpenAiSidebar}
            title="Open AI Summary & Hospital Widgets"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl font-bold transition-all cursor-pointer text-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>AI Widgets</span>
          </button>
        )}

        {currentPortal === 'hospital' ? (
          <button
            id="btn-return-switch-patient"
            onClick={() => onNavigate('patient', 'patient')}
            title="Switch directly to Patient Self-Service Portal"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl font-bold transition-all cursor-pointer shadow-2xs"
          >
            <User className="w-3.5 h-3.5 text-indigo-600" />
            <span>Switch to Patient Portal</span>
          </button>
        ) : (
          <button
            id="btn-return-switch-hospital"
            onClick={() => onNavigate('hospital', 'doctor')}
            title="Switch directly to Hospital Staff Operations"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl font-bold transition-all cursor-pointer shadow-2xs"
          >
            <Building2 className="w-3.5 h-3.5 text-sky-600" />
            <span>Switch to Hospital Operations</span>
          </button>
        )}

        <button
          id="btn-quick-emergency"
          onClick={() => onNavigate('hospital', 'emergency')}
          title="Open Level-1 Emergency & Trauma Services"
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl font-bold transition-all cursor-pointer shadow-2xs"
        >
          <Siren className="w-3.5 h-3.5 text-rose-600" />
          <span className="hidden sm:inline">Emergency</span>
        </button>
      </div>
    </div>
  );
};

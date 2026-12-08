import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PatientPortal } from './components/patient/PatientPortal';
import { HospitalOperationsPortal } from './components/hospital/HospitalOperationsPortal';
import { SqlTerminalModal } from './components/modals/SqlTerminalModal';
import { SpringBootExporterModal } from './components/modals/SpringBootExporterModal';
import { DatabaseSeederModal } from './components/modals/DatabaseSeederModal';
import { LoginGateway } from './components/auth/LoginGateway';
import { WelcomeAuthScreen } from './components/auth/WelcomeAuthScreen';
import { AiSummarySidebar } from './components/common/AiSummarySidebar';
import { PortalType, UserRole, AppNotification } from './types';
import { db } from './db/sqlEngine';
import { Terminal, Code2, ShieldAlert, CheckCircle2, Lock, Database } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activePortal, setActivePortal] = useState<PortalType>('hospital');
  const [activeRole, setActiveRole] = useState<UserRole>('doctor');
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);
  const [isSpringBootModalOpen, setIsSpringBootModalOpen] = useState(false);
  const [isSeederModalOpen, setIsSeederModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [currentPatientId, setCurrentPatientId] = useState('PT-2026-00452');
  const [, setDbVersion] = useState(0);

  // System notifications state
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Low Stock Threshold Alert',
      message: 'Salbutamol Inhaler has only 6 units remaining (Reorder level is 15).',
      type: 'warning',
      timestamp: 'Just now',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'New Online Booking Received',
      message: 'Rahul Sharma booked Dr. A. Sharma (Cardiology) for 09:30 AM.',
      type: 'info',
      timestamp: '10m ago',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Emergency Inbound Alert',
      message: 'Ambulance AMB-101 en route with acute cardiac distress. Bay prepared.',
      type: 'warning',
      timestamp: '4m ago',
      read: false,
    },
  ]);

  // Subscribe to DB state updates to trigger reactive re-renders
  useEffect(() => {
    const unsubscribe = db.subscribe(() => {
      setDbVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleNavigatePortal = (portal: PortalType, role?: UserRole) => {
    setActivePortal(portal);
    if (role) {
      setActiveRole(role);
    } else if (portal === 'patient') {
      setActiveRole('patient');
    } else if (activeRole === 'patient') {
      setActiveRole('doctor');
    }
  };

  // If user has not yet authenticated, show the Welcome & Login Gateway Screen
  if (!isLoggedIn) {
    return (
      <>
        <WelcomeAuthScreen
          onLoginSuccess={(role, portal, ptId) => {
            setActiveRole(role);
            setActivePortal(portal);
            if (ptId) setCurrentPatientId(ptId);
            setIsLoggedIn(true);
          }}
          onOpenSqlTerminal={() => setIsSqlModalOpen(true)}
          onOpenDatabaseSeeder={() => setIsSeederModalOpen(true)}
        />

        {/* Global Modals accessible if opened from header */}
        <SqlTerminalModal
          isOpen={isSqlModalOpen}
          onClose={() => setIsSqlModalOpen(false)}
        />
        <SpringBootExporterModal
          isOpen={isSpringBootModalOpen}
          onClose={() => setIsSpringBootModalOpen(false)}
        />
        <DatabaseSeederModal
          isOpen={isSeederModalOpen}
          onClose={() => setIsSeederModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* Top Application Header */}
      <Navbar
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        onOpenSqlTerminal={() => setIsSqlModalOpen(true)}
        onOpenSpringBootExporter={() => setIsSpringBootModalOpen(true)}
        onOpenDatabaseSeeder={() => setIsSeederModalOpen(true)}
        onOpenLoginGateway={() => setIsLoginModalOpen(true)}
        onOpenAiSidebar={() => setIsAiSidebarOpen((prev) => !prev)}
        onLogout={() => setIsLoggedIn(false)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
      />

      {/* Persistent AI Summary, Interactive Widgets & Alerts Sidebar */}
      <AiSummarySidebar
        isOpen={isAiSidebarOpen}
        onToggle={() => setIsAiSidebarOpen((prev) => !prev)}
        onNavigatePortal={handleNavigatePortal}
        activeRole={activeRole}
        activePortal={activePortal}
      />

      {/* Main Body */}
      <main className="flex-1 pb-12">
        {activePortal === 'patient' ? (
          <PatientPortal
            currentPatientId={currentPatientId}
            onSelectPatient={(ptId) => setCurrentPatientId(ptId)}
            onOpenAiSidebar={() => setIsAiSidebarOpen(true)}
            onNavigatePortal={handleNavigatePortal}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <HospitalOperationsPortal
              activeRole={activeRole}
              setActiveRole={setActiveRole}
              onNavigatePortal={handleNavigatePortal}
              onOpenAiSidebar={() => setIsAiSidebarOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 tracking-tight">
              MEDI<span className="text-sky-600">QUEUE</span>
            </span>
            <span>• Smart Hospital Information Management System</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => setIsSqlModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer font-medium"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-600" />
              <span>SQL Engine Console</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setIsSpringBootModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer font-medium"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Spring Boot Architecture &amp; ZIP</span>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setIsSeederModalOpen(true)}
              className="text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer font-semibold"
            >
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>Database Seeder (100+ Patients)</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SqlTerminalModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
      />

      <SpringBootExporterModal
        isOpen={isSpringBootModalOpen}
        onClose={() => setIsSpringBootModalOpen(false)}
      />

      <DatabaseSeederModal
        isOpen={isSeederModalOpen}
        onClose={() => setIsSeederModalOpen(false)}
      />

      <LoginGateway
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        requiredPortal={activePortal}
        onLoginSuccess={(role, portal, ptId) => {
          setActiveRole(role);
          setActivePortal(portal);
          if (ptId) setCurrentPatientId(ptId);
          setIsLoginModalOpen(false);
        }}
      />
    </div>
  );
}

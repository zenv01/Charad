import React, { useEffect, useState } from 'react';
import { AlertCircle, BellRing, CheckCircle2, X } from 'lucide-react';
import { IncidentProvider, useIncidents } from './context/IncidentContext';
import { Navbar } from './components/layout/Navbar';
import { CitizenView } from './components/roles/CitizenView';
import { CallCenterView } from './components/roles/CallCenterView';
import { FirefighterView } from './components/roles/FirefighterView';

const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useIncidents();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2.5">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-high p-3.5 shadow-xl dark:border-dark-outline-variant dark:bg-dark-surface-container-high"
        >
          {t.variant === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-light-safe dark:text-dark-safe" />
          ) : t.variant === 'error' ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-light-error dark:text-dark-error" />
          ) : (
            <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-light-primary dark:text-dark-primary" />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              {t.title}
            </div>
            <div className="mt-0.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.description}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="rounded p-0.5 text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface"
            aria-label="ปิดการแจ้งเตือน"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

const MainShell: React.FC<{
  isDark: boolean;
  onToggleTheme: () => void;
}> = ({ isDark, onToggleTheme }) => {
  const { role } = useIncidents();

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface transition-colors dark:bg-dark-surface dark:text-dark-on-surface">
      <Navbar isDark={isDark} onToggleTheme={onToggleTheme} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {role === 'CITIZEN' && <CitizenView isDark={isDark} />}
        {role === 'CALL_CENTER' && <CallCenterView isDark={isDark} />}
        {role === 'FIREFIGHTER' && <FirefighterView isDark={isDark} />}
      </main>
      <ToastContainer />
    </div>
  );
};

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sentinel_theme_v1');
      return saved === null ? true : saved === 'dark';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('sentinel_theme_v1', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  return (
    <IncidentProvider>
      <MainShell
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />
    </IncidentProvider>
  );
}

export default App;

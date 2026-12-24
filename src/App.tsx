import { useEffect, useRef, useState } from 'react';
import { CarolsSection } from './components/CarolsSection';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EWalletSection } from './components/EWalletSection';
import { Footer } from './components/Footer';
import { GuestbookSection } from './components/GuestbookSection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SparkMark } from './components/Ornaments';
import { Snowfall } from './components/Snowfall';
import { Ticker } from './components/Ticker';
import {
  getDefaultSettings,
  sanitizeWalletSettings,
  type WalletSettings,
} from './data/wallets';
import {
  STORAGE_KEYS,
  readJson,
  readSnowPreference,
  writeJson,
  writeSnowPreference,
} from './lib/storage';
import { usePrefersReducedMotion } from './lib/useReducedMotion';

type Toast = {
  id: number;
  text: string;
  kind: 'ok' | 'error';
};

function readInitialSettings(): WalletSettings {
  return readJson(STORAGE_KEYS.wallets, sanitizeWalletSettings) ?? getDefaultSettings();
}

function readInitialSnow(): boolean {
  return readSnowPreference() ?? false;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [walletSettings, setWalletSettings] = useState<WalletSettings>(readInitialSettings);
  const [snowOn, setSnowOn] = useState<boolean>(readInitialSnow);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [guestbookKey, setGuestbookKey] = useState(0);
  const [playSignal, setPlaySignal] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastCountRef = useRef(0);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function notify(text: string, kind: 'ok' | 'error' = 'ok') {
    toastCountRef.current += 1;
    setToast({ id: toastCountRef.current, text, kind });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(
      () => {
        toastTimerRef.current = null;
        setToast(null);
      },
      kind === 'error' ? 5200 : 3400,
    );
  }

  function handlePlayCarols() {
    setPlaySignal((value) => value + 1);
    const target = document.getElementById('carols');
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  function handleSaveSettings(next: WalletSettings) {
    setWalletSettings(next);
    const persisted = writeJson(STORAGE_KEYS.wallets, next);
    setCustomizeOpen(false);
    if (persisted) {
      notify('Wallet settings saved. Your QR cards are updated.');
    } else {
      notify(
        'Updated for this visit, but this browser blocked local storage. Export a JSON backup to keep the changes.',
        'error',
      );
    }
  }

  function handleToggleSnow() {
    const next = !snowOn;
    setSnowOn(next);
    writeSnowPreference(next);
  }

  function handleResetAll() {
    const confirmed = window.confirm(
      'Reset wallet settings, guestbook notes, and snow preference to their defaults? This clears only the data saved in this browser.',
    );
    if (!confirmed) {
      return;
    }
    try {
      window.localStorage.removeItem(STORAGE_KEYS.wallets);
      window.localStorage.removeItem(STORAGE_KEYS.notes);
      window.localStorage.removeItem(STORAGE_KEYS.snow);
    } catch {
      // Storage may be unavailable; the in-memory state still resets below.
    }
    setWalletSettings(getDefaultSettings());
    setGuestbookKey((value) => value + 1);
    setSnowOn(true);
    setCustomizeOpen(false);
    notify('Defaults restored. Wallet settings, guestbook notes, and snow are back to their starting state.');
  }

  const snowActive = snowOn && !reducedMotion;

  return (
    <div className="app-frame">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="page" id="top">
        <Header onCustomize={() => setCustomizeOpen(true)} />
        <main id="main" tabIndex={-1}>
          <Hero onPlayCarols={handlePlayCarols} />
          <Ticker />
          <CarolsSection playSignal={playSignal} />
          <EWalletSection
            settings={walletSettings}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onNotify={notify}
          />
          <GuestbookSection key={guestbookKey} />
        </main>
        <Footer
          onCustomize={() => setCustomizeOpen(true)}
          snowOn={snowOn}
          reducedMotion={reducedMotion}
          onToggleSnow={handleToggleSnow}
          onResetAll={handleResetAll}
        />
      </div>

      <Snowfall active={snowActive} />

      {customizeOpen ? (
        <CustomizeDrawer
          settings={walletSettings}
          onSave={handleSaveSettings}
          onClose={() => setCustomizeOpen(false)}
        />
      ) : null}

      <div className="toast-region">
        {toast ? (
          <div
            key={toast.id}
            className={`toast toast--${toast.kind}`}
            role={toast.kind === 'error' ? 'alert' : 'status'}
            aria-atomic="true"
          >
            <SparkMark size={14} />
            <span>{toast.text}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { withBase } from '../config/site';

const RELOADED_VERSION_KEY = 'xandekk-reloaded-version';
const SW_CLEANED_KEY = 'xandekk-sw-cleaned';
const POLL_INTERVAL_MS = 3 * 60 * 1000;

async function clearLegacyServiceWorkersAndCaches(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  let hadController = false;

  if ('serviceWorker' in navigator) {
    hadController = Boolean(navigator.serviceWorker.controller);
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (registrations.length > 0) {
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
    } catch {
      // Ignore SW cleanup errors in restricted contexts
    }
  }

  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      if (keys.length > 0) {
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      // Ignore Cache Storage errors
    }
  }

  return hadController;
}

async function hardRefreshPage(targetVersion?: string): Promise<void> {
  try {
    if (targetVersion) {
      sessionStorage.setItem(RELOADED_VERSION_KEY, targetVersion);
    }
  } catch {
    // Ignore storage errors
  }

  await clearLegacyServiceWorkersAndCaches();

  try {
    // Refresh the browser's HTTP cache entry for the current page URL before reloading
    await fetch(window.location.href, {
      cache: 'reload',
      credentials: 'same-origin'
    });
  } catch {
    // Proceed to reload even if prefetch fails
  }

  window.location.reload();
}

export function UpdateNotifier() {
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const checkForUpdate = useCallback(async (allowAutoReload: boolean) => {
    if (!import.meta.env.PROD || typeof window === 'undefined') return;

    try {
      const url = `${withBase('/version.json')}?t=${Date.now()}`;
      const res = await fetch(url, {
        cache: 'no-store',
        credentials: 'same-origin'
      });
      if (!res.ok) return;

      const data = (await res.json()) as { version?: unknown };
      const remoteVersion =
        typeof data.version === 'string' ? data.version.trim() : '';

      if (!remoteVersion || remoteVersion === __BUILD_ID__) return;

      let alreadyReloaded = false;
      try {
        alreadyReloaded =
          sessionStorage.getItem(RELOADED_VERSION_KEY) === remoteVersion;
      } catch {
        alreadyReloaded = false;
      }

      if (allowAutoReload && !alreadyReloaded && window.scrollY < 160) {
        await hardRefreshPage(remoteVersion);
        return;
      }

      setAvailableVersion(remoteVersion);
    } catch {
      // Silently ignore transient network/offline errors
    }
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || typeof window === 'undefined') return;

    let active = true;

    (async () => {
      const hadLegacyController = await clearLegacyServiceWorkersAndCaches();
      if (!active) return;

      if (hadLegacyController) {
        let alreadyCleaned = false;
        try {
          alreadyCleaned = sessionStorage.getItem(SW_CLEANED_KEY) === '1';
          sessionStorage.setItem(SW_CLEANED_KEY, '1');
        } catch {
          alreadyCleaned = false;
        }
        if (!alreadyCleaned) {
          await hardRefreshPage();
          return;
        }
      }

      await checkForUpdate(true);
    })();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate(true);
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate(false);
      }
    }, POLL_INTERVAL_MS);

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [checkForUpdate]);

  if (!availableVersion) return null;

  const handleManualUpdate = () => {
    setUpdating(true);
    void hardRefreshPage(availableVersion);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3.5 shadow-lg flex items-center gap-3.5"
      style={{
        backgroundColor: 'var(--card-bg)',
        borderColor: 'var(--main-border-color)',
        color: 'var(--text-color)'
      }}
    >
      <p className="text-[0.88rem] leading-snug">
        Uma nova versão do conteúdo está disponível.
      </p>

      <button
        type="button"
        disabled={updating}
        onClick={handleManualUpdate}
        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.82rem] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        style={{ backgroundColor: 'var(--link-color)' }}
      >
        <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
        <span>{updating ? 'Atualizando...' : 'Atualizar'}</span>
      </button>

      <button
        type="button"
        onClick={() => setAvailableVersion(null)}
        aria-label="Fechar aviso de atualização"
        className="shrink-0 p-1 rounded-md opacity-70 hover:opacity-100 cursor-pointer"
        style={{ color: 'var(--text-muted-color)' }}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

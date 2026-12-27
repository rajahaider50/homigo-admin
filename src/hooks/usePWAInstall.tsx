import {useEffect, useState} from 'react';
import {Download, Share2, WifiOff, X} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const {outcome} = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {isInstallable: Boolean(deferredPrompt), isInstalled, isIOS, install};
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return isOnline;
}

export function PWAInstallButton({variant = 'compact'}: {variant?: 'compact' | 'primary'}) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={variant === 'primary' ? 'btn sm' : 'btn sm ghost'}
        title="Install Homigo Care app"
      >
        <Download size={16} />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={variant === 'primary' ? 'btn sm' : 'btn sm ghost'}
        >
          <Share2 size={16} />
          <span>Install</span>
        </button>
        {showIOSGuide && (
          <div className="overlay" onClick={() => setShowIOSGuide(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Install on iPhone or iPad">
              <div className="mhead">
                <h3>Install Homigo Care</h3>
                <button type="button" className="icon-btn" onClick={() => setShowIOSGuide(false)} aria-label="Close">
                  <X size={18} />
                </button>
              </div>
              <p className="muted" style={{lineHeight: 1.6}}>
                1. Tap the <strong>Share</strong> button in Safari.<br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.<br />
                3. Tap <strong>Add</strong> for full-screen mobile app mode.
              </p>
              <div className="row">
                <button type="button" className="btn sm" onClick={() => setShowIOSGuide(false)}>Got it</button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div className="offline-toast" role="status">
      <WifiOff size={15} />
      <span>Offline — using cached interface</span>
    </div>
  );
}

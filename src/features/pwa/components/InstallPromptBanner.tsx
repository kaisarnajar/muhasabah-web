'use client';

import { useEffect, useState } from 'react';
import { PlusSquare, Share, X } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

const DISMISSED_KEY = 'muhasabah_pwa_dismissed';

/** Offers to put the website on the home screen, only where the browser can really do it. */
export function InstallPromptBanner() {
  const [offer, setOffer] = useState<BeforeInstallPromptEvent | 'IOS' | null>(null);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches || 'standalone' in navigator && Boolean(navigator.standalone);
    if (isInstalled || localStorage.getItem(DISMISSED_KEY)) return;

    // Safari never sends the event below, so its visitors get the steps instead.
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      setOffer('IOS');
      return;
    }

    const handleOffer = (e: BeforeInstallPromptEvent) => { e.preventDefault(); setOffer(e); };
    const handleInstalled = () => setOffer(null);
    window.addEventListener('beforeinstallprompt', handleOffer);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleOffer);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!offer) return null;

  const handleInstall = async () => {
    if (offer === 'IOS') {
      setShowSteps(true);
      return;
    }
    await offer.prompt();
    await offer.userChoice;
    setOffer(null);
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISSED_KEY, 'true');
    setOffer(null);
  };

  return (
    <>
      <div className="install" role="region" aria-label="Install Muhasabah">
        <p>Keep Muhasabah on your home screen</p>
        <button type="button" className="text-btn" onClick={handleInstall}>Install</button>
        <button type="button" className="icon-btn" onClick={handleDismiss} aria-label="Not now"><X size={20} /></button>
      </div>
      {showSteps && (
        <Dialog title="Install on iPhone or iPad" onClose={() => setShowSteps(false)}>
          <ol className="steps">
            <li>Press Share <Share size={18} aria-hidden="true" /> in Safari.</li>
            <li>Choose Add to Home Screen <PlusSquare size={18} aria-hidden="true" />.</li>
          </ol>
        </Dialog>
      )}
    </>
  );
}

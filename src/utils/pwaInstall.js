import { useSyncExternalStore } from 'react';

let deferredPrompt = null;
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener());

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

const platform = () => {
  if (isIOS()) return 'ios';
  return /android/i.test(window.navigator.userAgent) ? 'android' : 'desktop';
};

const storage = (store) => ({
  get: (key) => { try { return store().getItem(key); } catch { return null; } },
  set: (key, value) => { try { store().setItem(key, value); } catch { /* stockage indisponible */ } },
});
const local = storage(() => window.localStorage);
const session = storage(() => window.sessionStorage);

// =====================
// Mesure (websites-monitoring)
// =====================
// window.monitoringTrack(action, cible) est exposé par tracking.js, chargé en fin de <body>.
// Résultat de la promesse :
//   true / false : envoi réussi / échoué
//   undefined    : envoyé, sans retour (ancienne version du script en cache)
//   null         : script absent (hors ligne, bloqueur) : rien n'est parti
const monitor = (action, target = null) => {
  const send = () =>
    typeof window.monitoringTrack === 'function' ? window.monitoringTrack(action, target) : null;
  if (typeof window.monitoringTrack === 'function' || document.readyState === 'complete') {
    return Promise.resolve(send());
  }
  return new Promise((resolve) => {
    window.addEventListener('load', () => resolve(send()), { once: true });
  });
};

const FIRST_LAUNCH_KEY = 'equiflow-pwa-premier-lancement';
const SESSION_LAUNCH_KEY = 'equiflow-pwa-lancement';

// Ouvertures depuis l'icône (app installée) : une par session, et la toute première
// une seule fois par appareil. Sur iPhone, c'est le seul moyen de compter les
// installations : Safari ne signale pas l'ajout à l'écran d'accueil, et l'app
// installée a son propre stockage, distinct de celui de Safari.
const trackLaunch = () => {
  if (!isStandalone() || session.get(SESSION_LAUNCH_KEY)) return;
  session.set(SESSION_LAUNCH_KEY, '1');
  monitor('pwa_lancement', platform());

  if (local.get(FIRST_LAUNCH_KEY) === '1') return;
  monitor('pwa_premier_lancement', platform()).then((sent) => {
    // Échec ou script absent : on réessaiera à la prochaine ouverture
    if (sent !== false && sent !== null) local.set(FIRST_LAUNCH_KEY, '1');
  });
};

// Clic sur un bouton « Installer » (invite native ou consigne iPhone)
export const trackInstallClick = () => monitor('pwa_cta_click', platform());

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  notify();
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  monitor('pwa_installed', platform());
  notify();
});

window.matchMedia?.('(display-mode: standalone)').addEventListener('change', notify);

trackLaunch();

export const getInstallState = () => {
  if (isStandalone()) return 'installed';
  if (deferredPrompt) return 'available';
  if (isIOS()) return 'ios';
  return 'unsupported';
};

export const promptInstall = async () => {
  if (!deferredPrompt) return;
  const prompt = deferredPrompt;
  deferredPrompt = null;
  trackInstallClick();
  await prompt.prompt();
  const choice = await prompt.userChoice;
  if (choice?.outcome) monitor('pwa_prompt_result', choice.outcome);
  notify();
};

export const registerServiceWorker = () => {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/service-worker.js').catch((err) => {
    console.error('Service worker registration failed:', err);
  });
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const usePwaInstall = () => useSyncExternalStore(subscribe, getInstallState);

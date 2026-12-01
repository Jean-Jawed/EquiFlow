// Liens d'acquisition : renvoient vers la page d'accueil statique avec la
// modale de création ouverte (?creer=1) et des paramètres UTM pour mesurer
// la provenance dans Vercel Analytics.
export const createGroupUrl = (source) =>
  `/?creer=1&utm_source=equiflow&utm_medium=${encodeURIComponent(source)}`;

export const SITE_URL = 'https://equiflow.fr';

const DISMISS_KEY = 'equiflow_banner_dismissed';

export const isBannerDismissed = (groupId) => {
  try {
    return JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]').includes(groupId);
  } catch {
    return false;
  }
};

export const dismissBanner = (groupId) => {
  try {
    const ids = JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]');
    if (!ids.includes(groupId)) ids.push(groupId);
    localStorage.setItem(DISMISS_KEY, JSON.stringify(ids.slice(-50)));
  } catch {
    // stockage indisponible : le bandeau réapparaîtra simplement
  }
};

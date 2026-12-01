// Liens d'acquisition : renvoient vers la page d'accueil statique avec la
// modale de création ouverte (?creer=1) et des paramètres UTM pour mesurer
// la provenance dans Vercel Analytics.
export const createGroupUrl = (source) =>
  `/?creer=1&utm_source=equiflow&utm_medium=${encodeURIComponent(source)}`;

// Version anglaise : page d'accueil /en/ avec ?create=1
export const createGroupUrlEn = (source) =>
  `/en/?create=1&utm_source=equiflow&utm_medium=${encodeURIComponent(source)}`;

export const SITE_URL = 'https://equiflow.fr';

const DISMISS_KEY = 'equiflow_banner_dismissed';
const CREATED_KEY = 'equiflow_created_groups';

const readIds = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const addId = (key, groupId) => {
  try {
    const ids = readIds(key);
    if (!ids.includes(groupId)) ids.push(groupId);
    localStorage.setItem(key, JSON.stringify(ids.slice(-100)));
  } catch {
    // stockage indisponible : le bandeau s'affichera simplement
  }
};

export const isBannerDismissed = (groupId) => readIds(DISMISS_KEY).includes(groupId);
export const dismissBanner = (groupId) => addId(DISMISS_KEY, groupId);

// Le créateur est reconnu localement (l'auth anonyme Firebase n'est pas fiable) :
// les groupes créés depuis ce navigateur n'affichent pas le bandeau d'acquisition.
export const markGroupCreated = (groupId) => addId(CREATED_KEY, groupId);
export const isGroupCreatedHere = (groupId) => readIds(CREATED_KEY).includes(groupId);

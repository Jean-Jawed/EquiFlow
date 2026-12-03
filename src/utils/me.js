import { useCallback, useState } from 'react';

// « Qui êtes-vous ? » : le participant choisi est mémorisé sur cet appareil, par groupe.
// Aucune donnée n'est envoyée : c'est uniquement pour personnaliser l'affichage.
const KEY = 'equiflow_me';

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
};

export const getMe = (groupId) => readAll()[groupId] || null;

export const setMe = (groupId, participantId) => {
  try {
    const all = readAll();
    if (participantId) all[groupId] = participantId;
    else delete all[groupId];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // stockage indisponible : la personnalisation reste valable pour la session
  }
};

export const useMe = (groupId) => {
  const [me, setMeState] = useState(() => getMe(groupId));
  const update = useCallback((participantId) => {
    setMe(groupId, participantId);
    setMeState(participantId);
  }, [groupId]);
  return [me, update];
};

// Les remboursements enregistrés sont des dépenses marquées isSettlement
export const isSettlement = (expense) => expense?.isSettlement === true || expense?.category === 'Remboursement';

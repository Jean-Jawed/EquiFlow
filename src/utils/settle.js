import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

// Un remboursement est enregistré comme une dépense payée par le débiteur
// et entièrement attribuée au créancier : les soldes s'équilibrent d'eux-mêmes.
export const recordSettlement = ({ groupId, from, to, amount, currency, title }) =>
  addDoc(collection(db, `groups/${groupId}/expenses`), {
    title,
    amount,
    currency,
    date: new Date(),
    category: 'Remboursement',
    paidBy: from,
    participants: [to],
    splits: { [to]: amount },
    splitType: 'custom',
    isSettlement: true,
    createdBy: auth.currentUser?.uid || 'anonymous',
    createdAt: serverTimestamp(),
  });

// Nombre de virements qu'il faudrait sans simplification :
// chaque personne rembourse chaque payeur, dépense par dépense (paires uniques).
export const naiveTransferCount = (expenses) => {
  const pairs = new Set();
  expenses.forEach((e) => {
    if (e.isSettlement || e.category === 'Remboursement') return;
    Object.entries(e.splits || {}).forEach(([pid, share]) => {
      if (pid !== e.paidBy && share > 0.005) pairs.add(`${pid}>${e.paidBy}`);
    });
  });
  return pairs.size;
};

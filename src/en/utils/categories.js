// Les catégories sont stockées en base avec leur nom français (valeur partagée
// entre les deux versions du site) : on ne traduit que l'affichage.
export const CATEGORIES = [
  { value: 'Restaurant', label: 'Restaurant' },
  { value: 'Transport', label: 'Transport' },
  { value: 'Hébergement', label: 'Accommodation' },
  { value: 'Courses', label: 'Groceries' },
  { value: 'Loisirs', label: 'Activities' },
  { value: 'Autre', label: 'Other' },
  { value: 'Remboursement', label: 'Repayments' },
];

export const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value)?.label || value;

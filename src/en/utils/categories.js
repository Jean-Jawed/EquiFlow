// Les catégories sont stockées en base avec leur nom français (valeur partagée
// entre les deux versions du site) : on ne traduit que l'affichage.
export const CATEGORIES = [
  { value: 'Restaurant', label: 'Restaurant', icon: '🍽️' },
  { value: 'Transport', label: 'Transport', icon: '🚗' },
  { value: 'Hébergement', label: 'Accommodation', icon: '🏠' },
  { value: 'Courses', label: 'Groceries', icon: '🛒' },
  { value: 'Loisirs', label: 'Activities', icon: '🎉' },
  { value: 'Autre', label: 'Other', icon: '📦' },
];

export const CATEGORY_ICONS = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.icon]));

export const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value)?.label || value;

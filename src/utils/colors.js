// Couleurs des participants : tons sourds qui tiennent sur le fond papier.
const COLORS = [
  '#3E5C76', '#B2472E', '#2E6A4F', '#C99A0E', '#6B4E71',
  '#B5657A', '#2F7A80', '#C46A2B', '#4F7A3A', '#5A5F9E'
];

// Les anciens groupes ont des couleurs Tailwind vives enregistrées dans Firestore :
// on les convertit à l'affichage vers leur équivalent sourd.
const LEGACY = {
  '#3B82F6': '#3E5C76',
  '#EF4444': '#B2472E',
  '#10B981': '#2E6A4F',
  '#F59E0B': '#C99A0E',
  '#8B5CF6': '#6B4E71',
  '#EC4899': '#B5657A',
  '#06B6D4': '#2F7A80',
  '#F97316': '#C46A2B',
  '#14B8A6': '#4F7A3A',
  '#6366F1': '#5A5F9E',
};

export const getRandomColor = () => {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
};

export const participantTone = (color) => {
  if (!color) return COLORS[0];
  return LEGACY[color.toUpperCase()] || color;
};

import { useState, useMemo } from 'react';
import ExpenseCard from './ExpenseCard';
import EditExpenseModal from './EditExpenseModal';
import { CategoryIcon } from '../ui/Icon';
import { useNewIds } from '../../utils/motion';
import { isSettlement } from '../../utils/me';

const CATEGORIES = ['Restaurant', 'Transport', 'Hébergement', 'Courses', 'Loisirs', 'Autre', 'Remboursement'];
const CATEGORY_LABELS = { Remboursement: 'Remboursements' };

const toDate = (value) => value?.toDate?.() || new Date(value);

// Titre de section par jour : « Aujourd'hui », « Hier », « samedi 14 septembre »
const dayLabel = (date) => {
  const today = new Date();
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((startOf(today) - startOf(date)) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Hier';
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
};

const ExpenseList = ({ expenses, participants, currency, groupId, onAdd, onAddParticipants }) => {
  const [editingExpense, setEditingExpense] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const freshIds = useNewIds(expenses.map((e) => e.id));

  // Seules les catégories réellement utilisées apparaissent en filtre
  const usedCategories = useMemo(() => {
    const used = new Set(expenses.map((e) => (isSettlement(e) ? 'Remboursement' : e.category)));
    return CATEGORIES.filter((c) => used.has(c));
  }, [expenses]);

  const filteredExpenses = filterCategory === 'all'
    ? expenses
    : expenses.filter((e) => (isSettlement(e) ? 'Remboursement' : e.category) === filterCategory);

  const groups = useMemo(() => {
    const byDay = [];
    filteredExpenses.forEach((expense) => {
      const label = dayLabel(toDate(expense.date));
      const last = byDay[byDay.length - 1];
      if (last && last.label === label) last.items.push(expense);
      else byDay.push({ label, items: [expense] });
    });
    return byDay;
  }, [filteredExpenses]);

  if (expenses.length === 0) {
    const noParticipants = participants.length === 0;
    return (
      <div className="text-center py-10 sm:py-14">
        <img
          src="/illustrations/addition-terrasse-800.webp"
          alt=""
          className="w-72 max-w-full mx-auto mb-8 rounded-2xl mix-blend-multiply"
        />
        <h3 className="font-display text-2xl font-bold text-ink mb-2">
          {noParticipants ? 'Qui fait partie du groupe ?' : 'Pas encore de dépense'}
        </h3>
        <p className="text-ink-soft max-w-sm mx-auto">
          {noParticipants
            ? 'Ajoutez les prénoms des participants, puis la première dépense.'
            : 'Le premier qui sort sa carte l’ajoute ici. Les comptes se font tout seuls.'}
        </p>
        <button onClick={noParticipants ? onAddParticipants : onAdd} className="btn-primary mt-6">
          {noParticipants ? 'Ajouter les participants' : 'Ajouter une dépense'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      {usedCategories.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => setFilterCategory('all')}
            className={`chip ${filterCategory === 'all' ? 'is-on' : ''}`}
          >
            Toutes
          </button>
          {usedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`chip ${filterCategory === cat ? 'is-on' : ''}`}
            >
              <CategoryIcon category={cat} className="w-4 h-4" />
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
      )}

      {/* Liste par jour */}
      {groups.map((group) => (
        <section key={group.label}>
          <h3 className="eyebrow mb-2.5 px-1 first-letter:uppercase">{group.label}</h3>
          <div className="sheet">
            {group.items.map((expense, index) => (
              <div key={expense.id}>
                {index > 0 && <hr className="dash mx-5" />}
                <ExpenseCard
                  expense={expense}
                  participants={participants}
                  currency={currency}
                  groupId={groupId}
                  isNew={freshIds.has(expense.id)}
                  onEdit={() => setEditingExpense(expense)}
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      {filteredExpenses.length === 0 && filterCategory !== 'all' && (
        <div className="text-center py-8 text-ink-muted">
          Aucune dépense dans cette catégorie
        </div>
      )}

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          groupId={groupId}
          participants={participants}
          currency={currency}
        />
      )}
    </div>
  );
};

export default ExpenseList;

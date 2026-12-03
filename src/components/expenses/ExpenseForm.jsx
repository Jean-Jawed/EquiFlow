import { useState } from 'react';
import Avatar from '../ui/Avatar';
import { CategoryIcon } from '../ui/Icon';
import { formatCurrency } from '../../utils/formatters';
import { showToast } from '../../utils/toast';

const CATEGORIES = ['Restaurant', 'Transport', 'Hébergement', 'Courses', 'Loisirs', 'Autre'];

const SYMBOLS = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF', CAD: '$ CA' };

// Date locale au format AAAA-MM-JJ (toISOString passerait en UTC et décalerait d'un jour la nuit)
const toInputDate = (value) => {
  const date = value?.toDate?.() || (value ? new Date(value) : new Date());
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Formulaire commun à l'ajout et à la modification d'une dépense.
// Le montant vient en premier, en grand : c'est la seule chose qu'on a en tête en sortant sa carte.
const ExpenseForm = ({ expense, participants, currency, me, submitLabel, submittingLabel, onSubmit, onCancel }) => {
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [title, setTitle] = useState(expense?.title || '');
  const [date, setDate] = useState(toInputDate(expense?.date));
  const [category, setCategory] = useState(expense?.category || 'Restaurant');
  const defaultPayer = participants.some((p) => p.id === me) ? me : participants[0]?.id || '';
  const [paidBy, setPaidBy] = useState(expense?.paidBy || defaultPayer);
  const [selectedParticipants, setSelectedParticipants] = useState(
    expense?.participants || participants.map((p) => p.id)
  );
  const [splitType, setSplitType] = useState(expense?.splitType || 'equal');
  const [customSplits, setCustomSplits] = useState(expense?.splits || {});
  const [loading, setLoading] = useState(false);

  const numAmount = parseFloat(String(amount).replace(',', '.'));
  const everyone = selectedParticipants.length === participants.length;

  const toggleParticipant = (participantId) => {
    setSelectedParticipants((prev) =>
      prev.includes(participantId) ? prev.filter((id) => id !== participantId) : [...prev, participantId]
    );
  };

  const calculateSplits = () => {
    const splits = {};
    if (splitType === 'equal') {
      const splitAmount = numAmount / selectedParticipants.length;
      selectedParticipants.forEach((id) => {
        splits[id] = Math.round(splitAmount * 100) / 100;
      });
    } else {
      selectedParticipants.forEach((id) => {
        splits[id] = customSplits[id] || 0;
      });
    }
    return splits;
  };

  const totalCustom = selectedParticipants.reduce((sum, id) => sum + (customSplits[id] || 0), 0);
  const remaining = (Number.isNaN(numAmount) ? 0 : numAmount) - totalCustom;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number.isNaN(numAmount) || numAmount <= 0) {
      showToast('Le montant doit être un nombre positif', 'error');
      return;
    }
    if (!title.trim()) {
      showToast('Le titre est obligatoire', 'error');
      return;
    }
    if (title.length > 100) {
      showToast('Le titre ne peut pas dépasser 100 caractères', 'error');
      return;
    }
    if (selectedParticipants.length === 0) {
      showToast('Sélectionnez au moins un participant', 'error');
      return;
    }
    if (splitType === 'custom' && Math.abs(remaining) >= 0.01) {
      showToast('La somme des montants ne correspond pas au total', 'error');
      return;
    }

    setLoading(true);
    const ok = await onSubmit({
      title: title.trim(),
      amount: numAmount,
      date: new Date(`${date}T12:00:00`),
      category,
      paidBy,
      participants: selectedParticipants,
      splits: calculateSplits(),
      splitType,
    });
    if (!ok) setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Montant */}
      <label className="block">
        <span className="eyebrow">Montant</span>
        <span className="mt-1 flex items-baseline gap-2 border-b-2 border-ink pb-1 focus-within:border-marker-deep transition-colors">
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
            placeholder="0,00"
            autoFocus={!expense}
            className="!border-0 !shadow-none !bg-transparent !p-0 !rounded-none w-full font-display num font-extrabold text-5xl text-ink placeholder:text-line"
            aria-label="Montant"
          />
          <span className="font-display font-bold text-2xl text-ink-muted">{SYMBOLS[currency] || currency}</span>
        </span>
      </label>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <label className="block">
          <span className="block text-sm font-semibold text-ink mb-2">Pour quoi ?</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Courses, essence, resto…"
            maxLength={100}
            className="w-full"
          />
        </label>
        <label className="block">
          <span className="block text-sm font-semibold text-ink mb-2">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="w-[9.5rem]" />
        </label>
      </div>

      {/* Catégorie */}
      <fieldset>
        <legend className="block text-sm font-semibold text-ink mb-2">Catégorie</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`chip ${category === cat ? 'is-on' : ''}`}
              aria-pressed={category === cat}
            >
              <CategoryIcon category={cat} className="w-4 h-4" />
              {cat}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Payé par */}
      <fieldset>
        <legend className="block text-sm font-semibold text-ink mb-2">Payé par</legend>
        <div className="flex flex-wrap gap-2">
          {participants.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPaidBy(p.id)}
              className={`chip has-avatar ${paidBy === p.id ? 'is-on' : ''}`}
              aria-pressed={paidBy === p.id}
            >
              <Avatar participant={p} size="xs" />
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Pour qui */}
      <fieldset>
        <div className="flex items-center justify-between mb-2">
          <legend className="text-sm font-semibold text-ink">Pour qui ?</legend>
          <button
            type="button"
            onClick={() => setSelectedParticipants(everyone ? [] : participants.map((p) => p.id))}
            className="text-xs font-medium text-ink-soft hover:text-ink underline underline-offset-2"
          >
            {everyone ? 'Personne' : 'Tout le monde'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {participants.map((p) => {
            const on = selectedParticipants.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleParticipant(p.id)}
                className={`chip has-avatar ${on ? 'is-on' : 'opacity-60'}`}
                aria-pressed={on}
              >
                <Avatar participant={p} size="xs" />
                {p.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Répartition */}
      {selectedParticipants.length > 0 && (
        <fieldset>
          <legend className="block text-sm font-semibold text-ink mb-2">Répartition</legend>
          <div className="inline-flex p-1 rounded-full bg-paper-deep" role="radiogroup">
            {[
              { id: 'equal', label: 'Parts égales' },
              { id: 'custom', label: 'Montants libres' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={splitType === opt.id}
                onClick={() => setSplitType(opt.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  splitType === opt.id ? 'bg-paper-raised text-ink shadow-sm' : 'text-ink-soft'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {splitType === 'equal' && numAmount > 0 && (
            <p className="text-sm text-ink-soft mt-3">
              Soit <span className="num font-semibold text-ink">{formatCurrency(numAmount / selectedParticipants.length, currency)}</span> par personne.
            </p>
          )}

          {splitType === 'custom' && (
            <div className="mt-3 sheet p-4 space-y-2.5">
              {participants
                .filter((p) => selectedParticipants.includes(p.id))
                .map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <Avatar participant={p} size="xs" />
                    <span className="flex-1 text-sm font-medium">{p.name}</span>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      value={customSplits[p.id] ?? ''}
                      onChange={(e) => setCustomSplits((prev) => ({ ...prev, [p.id]: parseFloat(e.target.value) || 0 }))}
                      placeholder="0,00"
                      className="w-28 !py-2 text-right num"
                    />
                  </div>
                ))}
              <hr className="dash !my-3" />
              <div className={`flex justify-between text-sm font-medium ${Math.abs(remaining) < 0.01 ? 'text-plus' : 'text-minus'}`}>
                <span>{Math.abs(remaining) < 0.01 ? 'Le compte est bon' : 'Reste à répartir'}</span>
                <span className="num">{formatCurrency(remaining, currency)}</span>
              </div>
            </div>
          )}
        </fieldset>
      )}

      <div className="flex gap-3 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;

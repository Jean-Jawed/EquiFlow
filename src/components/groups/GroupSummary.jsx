import { useMemo } from 'react';
import Avatar from '../ui/Avatar';
import { calculateBalances, calculateSettlements } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { useCountUp } from '../../utils/motion';
import { isSettlement } from '../../utils/me';

// En-tête du groupe : total dépensé et, surtout, la situation de la personne qui consulte.
const GroupSummary = ({ participants, expenses, currency, me, onChooseMe }) => {
  const realExpenses = useMemo(() => expenses.filter((e) => !isSettlement(e)), [expenses]);
  const total = useMemo(() => realExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0), [realExpenses]);
  const balances = useMemo(() => calculateBalances(participants, expenses), [participants, expenses]);
  const settlements = useMemo(() => calculateSettlements(participants, expenses), [participants, expenses]);
  const animatedTotal = useCountUp(total);

  const meParticipant = participants.find((p) => p.id === me);
  const nameOf = (id) => participants.find((p) => p.id === id)?.name || '?';

  const renderMe = () => {
    if (participants.length < 2) {
      return (
        <p className="text-ink-soft max-w-md">
          Ajoutez au moins deux participants, puis vos dépenses : EquiFlow calcule qui doit combien à qui.
        </p>
      );
    }

    if (!meParticipant) {
      return (
        <div>
          <p className="text-sm font-semibold text-ink mb-2.5">Qui êtes-vous ?</p>
          <div className="flex flex-wrap gap-2">
            {participants.map((p) => (
              <button
                key={p.id}
                onClick={() => onChooseMe(p.id)}
                className="inline-flex items-center gap-2 pl-1 pr-3.5 py-1 rounded-full border border-line bg-paper-raised hover:border-ink transition-colors text-sm font-medium"
              >
                <Avatar participant={p} size="xs" />
                {p.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-muted mt-2">Pour voir directement ce que vous devez. Mémorisé sur cet appareil uniquement.</p>
        </div>
      );
    }

    const myBalance = balances[me] || 0;
    const myDebts = settlements.filter((s) => s.from === me);
    let headline;

    if (myBalance < -0.01 && myDebts.length > 0) {
      headline = (
        <>
          Vous devez{' '}
          {myDebts.map((s, i) => (
            <span key={s.to}>
              {i > 0 && (i === myDebts.length - 1 ? ' et ' : ', ')}
              <span className="mark-static num font-bold">{formatCurrency(s.amount, currency)}</span> à {nameOf(s.to)}
            </span>
          ))}
          .
        </>
      );
    } else if (myBalance > 0.01) {
      headline = (
        <>
          On vous doit <span className="mark-static num font-bold">{formatCurrency(myBalance, currency)}</span> au total.
        </>
      );
    } else {
      headline = <>Vous êtes quitte. Rien à rembourser.</>;
    }

    return (
      <div className="flex items-start gap-3">
        <Avatar participant={meParticipant} size="md" />
        <div className="min-w-0">
          <p className="font-display text-xl sm:text-2xl font-semibold leading-snug text-ink">{headline}</p>
          <button onClick={() => onChooseMe(null)} className="text-xs text-ink-muted hover:text-ink mt-1 underline underline-offset-2">
            Vous n'êtes pas {meParticipant.name} ?
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="sheet mb-8">
      <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 p-5 sm:p-7">
        <div className="md:pr-10 md:border-r md:border-dashed md:border-line">
          <p className="eyebrow">Total du groupe</p>
          <p className="font-display num font-extrabold text-[2.6rem] sm:text-5xl leading-none mt-2 text-ink">
            {formatCurrency(animatedTotal, currency)}
          </p>
          <p className="text-sm text-ink-soft mt-2">
            {realExpenses.length} dépense{realExpenses.length > 1 ? 's' : ''} · {participants.length} participant{participants.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center min-w-0">{renderMe()}</div>
      </div>
    </section>
  );
};

export default GroupSummary;

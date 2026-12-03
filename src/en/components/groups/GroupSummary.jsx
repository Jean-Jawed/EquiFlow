import { useMemo } from 'react';
import Avatar from '../../../components/ui/Avatar';
import { calculateBalances, calculateSettlements } from '../../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { useCountUp } from '../../../utils/motion';
import { isSettlement } from '../../../utils/me';

// Group header: total spent and, above all, where the viewer stands.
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
          Add at least two people, then your expenses: EquiFlow works out who owes whom.
        </p>
      );
    }

    if (!meParticipant) {
      return (
        <div>
          <p className="text-sm font-semibold text-ink mb-2.5">Which one are you?</p>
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
          <p className="text-xs text-ink-muted mt-2">To see straight away what you owe. Remembered on this device only.</p>
        </div>
      );
    }

    const myBalance = balances[me] || 0;
    const myDebts = settlements.filter((s) => s.from === me);
    let headline;

    if (myBalance < -0.01 && myDebts.length > 0) {
      headline = (
        <>
          You owe{' '}
          {myDebts.map((s, i) => (
            <span key={s.to}>
              {i > 0 && (i === myDebts.length - 1 ? ' and ' : ', ')}
              <span className="mark-static num font-bold">{formatCurrency(s.amount, currency)}</span> to {nameOf(s.to)}
            </span>
          ))}
          .
        </>
      );
    } else if (myBalance > 0.01) {
      headline = (
        <>
          You're owed <span className="mark-static num font-bold">{formatCurrency(myBalance, currency)}</span> in total.
        </>
      );
    } else {
      headline = <>You're all square. Nothing to pay back.</>;
    }

    return (
      <div className="flex items-start gap-3">
        <Avatar participant={meParticipant} size="md" />
        <div className="min-w-0">
          <p className="font-display text-xl sm:text-2xl font-semibold leading-snug text-ink">{headline}</p>
          <button onClick={() => onChooseMe(null)} className="text-xs text-ink-muted hover:text-ink mt-1 underline underline-offset-2">
            Not {meParticipant.name}?
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="sheet mb-8">
      <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 p-5 sm:p-7">
        <div className="md:pr-10 md:border-r md:border-dashed md:border-line">
          <p className="eyebrow">Group total</p>
          <p className="font-display num font-extrabold text-[2.6rem] sm:text-5xl leading-none mt-2 text-ink">
            {formatCurrency(animatedTotal, currency)}
          </p>
          <p className="text-sm text-ink-soft mt-2">
            {realExpenses.length} expense{realExpenses.length !== 1 ? 's' : ''} · {participants.length} {participants.length !== 1 ? 'people' : 'person'}
          </p>
        </div>
        <div className="flex items-center min-w-0">{renderMe()}</div>
      </div>
    </section>
  );
};

export default GroupSummary;

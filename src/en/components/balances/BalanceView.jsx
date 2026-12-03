import { useMemo, useState, useEffect } from 'react';
import Avatar from '../../../components/ui/Avatar';
import Icon from '../../../components/ui/Icon';
import { calculateBalances, calculateSettlements } from '../../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { generatePDF } from '../../utils/pdfExport';
import { createGroupUrlEn } from '../../../utils/growth';
import { recordSettlement, naiveTransferCount } from '../../../utils/settle';
import { useCountUp } from '../../../utils/motion';
import { showToast } from '../../../utils/toast';
import { isSettlement } from '../../../utils/me';

// One balance row: a bar from the centre axis (left: owes, right: is owed)
const BalanceRow = ({ participant, balance, max, currency, isMe, ready }) => {
  const value = useCountUp(balance);
  const ratio = max > 0 ? Math.min(1, Math.abs(balance) / max) : 0;
  const positive = balance > 0.01;
  const negative = balance < -0.01;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[11rem_minmax(0,1fr)_7.5rem] items-center gap-x-4 gap-y-2 py-3.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <Avatar participant={participant} size="sm" />
        <span className="font-medium text-ink truncate">{participant.name}</span>
        {isMe && <span className="text-[0.7rem] font-semibold bg-marker px-1.5 py-0.5 rounded-md text-ink">you</span>}
      </div>

      <div className="col-span-2 sm:col-span-1 row-start-2 sm:row-start-auto relative h-7">
        <span className="absolute left-1/2 top-0 bottom-0 w-px bg-line" aria-hidden="true" />
        <span
          className={`absolute top-1 bottom-1 transition-[width] duration-[1100ms] ease-out ${
            positive ? 'left-1/2 bg-plus rounded-r-full' : 'right-1/2 bg-minus rounded-l-full'
          }`}
          style={{ width: ready ? `${ratio * 50}%` : '0%' }}
          aria-hidden="true"
        />
      </div>

      <div className={`text-right font-display num font-bold ${positive ? 'text-plus' : negative ? 'text-minus' : 'text-ink-muted'}`}>
        {positive && '+'}
        {formatCurrency(value, currency)}
      </div>
    </div>
  );
};

const SettlementRow = ({ settlement, from, to, currency, onConfirm }) => {
  const [step, setStep] = useState('idle'); // idle → confirm → stamped

  const confirm = () => {
    setStep('stamped');
    onConfirm(settlement);
  };

  return (
    <div className={`relative px-4 sm:px-5 py-4 transition-colors duration-300 ${step === 'confirm' ? 'bg-marker-soft/60 rounded-[1.2rem]' : ''}`}>
      <div className={`flex items-center gap-3 sm:gap-4 transition-opacity duration-500 ${step === 'stamped' ? 'opacity-35' : ''}`}>
        <div className="flex items-center -space-x-1.5 flex-shrink-0">
          <Avatar participant={from} size="sm" ring />
          <Avatar participant={to} size="sm" ring />
        </div>
        <p className="flex-1 min-w-0 text-ink leading-snug">
          <span className="font-semibold">{from?.name}</span>
          <Icon name="arrow" className="inline w-4 h-4 mx-1.5 -mt-0.5 text-ink-muted" />
          <span className="font-semibold">{to?.name}</span>
        </p>
        <span className="font-display num font-bold text-lg">{formatCurrency(settlement.amount, currency)}</span>
        {step === 'idle' && (
          <button onClick={() => setStep('confirm')} className="chip !py-1.5 !px-3 text-sm" title="Mark as repaid">
            <Icon name="check" className="w-4 h-4" />
            <span className="hidden sm:inline">Settled</span>
          </button>
        )}
      </div>

      {step === 'confirm' && (
        <div className="mt-3 flex flex-wrap items-center gap-3 pl-0 sm:pl-[4.25rem] pop-in">
          <p className="text-sm text-ink flex-1 min-w-[12rem]">
            Has {from?.name} paid {to?.name} back {formatCurrency(settlement.amount, currency)}?
          </p>
          <div className="flex gap-2">
            <button onClick={() => setStep('idle')} className="btn-secondary !py-2 !px-4 text-sm">Not yet</button>
            <button onClick={confirm} className="btn-primary !py-2 !px-4 text-sm">Yes, settled</button>
          </div>
        </div>
      )}

      {step === 'stamped' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="stamp stamp-in text-2xl">Settled</span>
        </div>
      )}
    </div>
  );
};

const BalanceView = ({ participants, expenses, currency, groupName, groupId, me }) => {
  const balances = useMemo(() => calculateBalances(participants, expenses), [participants, expenses]);
  const settlements = useMemo(() => calculateSettlements(participants, expenses), [participants, expenses]);
  // The "instead of N" comparison only makes sense before any repayment is recorded
  const naive = useMemo(
    () => (expenses.some(isSettlement) ? 0 : naiveTransferCount(expenses)),
    [expenses]
  );
  const [ready, setReady] = useState(false);
  // Repayments being saved: the row stays visible while the stamp plays
  const [pending, setPending] = useState([]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const byId = (id) => participants.find((p) => p.id === id);
  const sorted = [...participants].sort((a, b) => (balances[b.id] || 0) - (balances[a.id] || 0));
  const max = Math.max(0, ...participants.map((p) => Math.abs(balances[p.id] || 0)));

  const keyOf = (s) => `${s.from}>${s.to}`;
  const visible = [
    ...settlements,
    ...pending.filter((p) => !settlements.some((s) => keyOf(s) === keyOf(p))),
  ];

  const handleConfirm = (settlement) => {
    setPending((prev) => [...prev, settlement]);
    // Let the stamp land before the row disappears
    setTimeout(async () => {
      try {
        await recordSettlement({
          groupId,
          from: settlement.from,
          to: settlement.to,
          amount: settlement.amount,
          currency,
          title: 'Repayment',
        });
        showToast(`${byId(settlement.from)?.name} → ${byId(settlement.to)?.name}: settled`, 'success');
      } catch (error) {
        console.error('Error recording settlement:', error);
        showToast('Could not record the repayment', 'error');
      } finally {
        setPending((prev) => prev.filter((p) => keyOf(p) !== keyOf(settlement)));
      }
    }, 1100);
  };

  const handleExportPDF = () => {
    generatePDF(groupName, participants, expenses, balances, settlements, currency);
  };

  if (expenses.length === 0) {
    return (
      <div className="text-center py-10 sm:py-14">
        <img src="/illustrations/balance-equite-800.webp" alt="" className="w-72 max-w-full mx-auto mb-8 rounded-2xl mix-blend-multiply" />
        <h3 className="font-display text-2xl font-bold text-ink mb-2">Nothing to balance yet</h3>
        <p className="text-ink-soft">Add some expenses and balances will show up here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Remboursements */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-3 px-1">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">To settle up</h2>
            {visible.length > 0 && (
              <p className="text-sm text-ink-soft mt-1">
                {visible.length} payment{visible.length > 1 ? 's' : ''} {visible.length > 1 ? 'are' : 'is'} enough
                {naive > visible.length && <> instead of <span className="line-through decoration-minus/70">{naive}</span></>}.
              </p>
            )}
          </div>
          <button onClick={handleExportPDF} className="btn-link text-sm flex-shrink-0">
            <Icon name="download" className="w-4 h-4" />
            PDF
          </button>
        </div>

        {visible.length > 0 ? (
          <div className="sheet">
            {visible.map((s, index) => (
              <div key={keyOf(s)}>
                {index > 0 && <hr className="dash mx-5" />}
                <SettlementRow
                  settlement={s}
                  from={byId(s.from)}
                  to={byId(s.to)}
                  currency={currency}
                  onConfirm={handleConfirm}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="sheet text-center px-6 py-10">
            <span className="stamp stamp-in text-3xl">All square</span>
            <p className="text-ink-soft mt-6">Nobody owes anybody anything. Nicely done.</p>
            <hr className="dash my-7 max-w-xs mx-auto" />
            <p className="text-ink mb-4">Another trip or night out coming up?</p>
            <a href={createGroupUrlEn('settled_cta')} className="btn-primary">
              Create a new group
            </a>
          </div>
        )}
      </section>

      {/* Soldes */}
      <section>
        <div className="mb-3 px-1">
          <h2 className="font-display text-2xl font-bold text-ink">Balances</h2>
          <p className="text-sm text-ink-soft mt-1">What each person paid, minus their share.</p>
        </div>
        <div className="sheet px-4 sm:px-5 divide-y divide-dashed divide-line">
          {sorted.map((participant) => (
            <BalanceRow
              key={participant.id}
              participant={participant}
              balance={balances[participant.id] || 0}
              max={max}
              currency={currency}
              isMe={participant.id === me}
              ready={ready}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-ink-muted mt-2 px-1 sm:pl-[12rem] sm:pr-[8.5rem]">
          <span>← owes</span>
          <span>is owed →</span>
        </div>
      </section>
    </div>
  );
};

export default BalanceView;

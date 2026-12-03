import { useState, useMemo } from 'react';
import AddParticipantModal from './AddParticipantModal';
import Avatar from '../../../components/ui/Avatar';
import Icon from '../../../components/ui/Icon';
import { formatCurrency } from '../../utils/formatters';
import { getParticipantTotalPaid, getParticipantTotalOwed } from '../../../utils/calculations';
import { useNewIds } from '../../../utils/motion';
import { isSettlement } from '../../../utils/me';
import { db } from '../../../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { showToast } from '../../../utils/toast';

const ParticipantList = ({ participants, groupId, expenses, currency, me, onChooseMe }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const freshIds = useNewIds(participants.map((p) => p.id));
  // Repayments count neither as money paid nor as a share
  const realExpenses = useMemo(() => expenses.filter((e) => !isSettlement(e)), [expenses]);

  const canDelete = (participantId) => {
    return !expenses.some(e =>
      e.paidBy === participantId ||
      e.participants?.includes(participantId)
    );
  };

  const handleDelete = async (participantId, participantName) => {
    if (!canDelete(participantId)) {
      showToast('You cannot remove someone who has expenses', 'error');
      return;
    }

    if (!window.confirm(`Remove ${participantName} from the group?`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, `groups/${groupId}/participants`, participantId));
      if (participantId === me) onChooseMe(null);
      showToast('Person removed', 'success');
    } catch (error) {
      console.error('Error deleting participant:', error);
      showToast('Could not remove this person', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4 px-1">
        <h2 className="font-display text-2xl font-bold text-ink">
          {participants.length} {participants.length !== 1 ? 'people' : 'person'}
        </h2>
        <button className="btn-secondary !py-2 !px-4 text-sm" onClick={() => setShowAddModal(true)}>
          <Icon name="plus" className="w-4 h-4" strokeWidth={2.25} />
          Add
        </button>
      </div>

      {participants.length > 0 ? (
        <div className="sheet">
          {participants.map((participant, index) => {
            const totalPaid = getParticipantTotalPaid(participant.id, realExpenses);
            const share = getParticipantTotalOwed(participant.id, realExpenses);
            const isDeletable = canDelete(participant.id);
            const isMe = participant.id === me;

            return (
              <div key={participant.id}>
                {index > 0 && <hr className="dash mx-5" />}
                <div className={`flex items-center gap-4 px-4 sm:px-5 py-4 ${freshIds.has(participant.id) ? 'pop-in' : ''}`}>
                  <Avatar participant={participant} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink truncate flex items-center gap-2">
                      {participant.name}
                      {isMe && <span className="text-[0.7rem] font-semibold bg-marker px-1.5 py-0.5 rounded-md">you</span>}
                    </p>
                    <p className="text-sm text-ink-soft">
                      paid <span className="num font-medium text-ink">{formatCurrency(totalPaid, currency)}</span>
                      <span className="mx-1.5 text-ink-muted">·</span>
                      share <span className="num font-medium text-ink">{formatCurrency(share, currency)}</span>
                    </p>
                  </div>

                  {!isMe && participants.length > 1 && (
                    <button onClick={() => onChooseMe(participant.id)} className="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-2 hidden sm:inline">
                      That's me
                    </button>
                  )}

                  {isDeletable && participants.length > 1 && (
                    <button
                      onClick={() => handleDelete(participant.id, participant.name)}
                      className="btn-icon !w-9 !h-9 hover:!text-minus"
                      title="Remove"
                      aria-label={`Remove ${participant.name}`}
                    >
                      <Icon name="trash" className="w-[18px] h-[18px]" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="sheet text-center py-10 px-6">
          <Icon name="users" className="w-10 h-10 mx-auto text-ink-muted" />
          <h3 className="font-display text-xl font-bold text-ink mt-4 mb-1">Nobody here yet</h3>
          <p className="text-ink-soft mb-5">Add everyone's first names to get started.</p>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            Add people
          </button>
        </div>
      )}

      {showAddModal && (
        <AddParticipantModal
          onClose={() => setShowAddModal(false)}
          groupId={groupId}
        />
      )}
    </div>
  );
};

export default ParticipantList;

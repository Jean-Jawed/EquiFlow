import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { db, auth } from '../../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { formatCurrency } from '../../utils/formatters';
import { showToast } from '../../utils/toast';
import { isSettlement } from '../../utils/me';
import Icon, { CategoryIcon } from '../ui/Icon';
import Avatar from '../ui/Avatar';

const ExpenseCard = ({ expense, participants, currency, groupId, isNew, onEdit }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const menuRef = useRef(null);

  const payer = participants.find(p => p.id === expense.paidBy);
  const isOwner = expense.createdBy === auth.currentUser?.uid;
  const settlement = isSettlement(expense);
  const receiver = settlement ? participants.find(p => p.id === expense.participants?.[0]) : null;
  const count = expense.participants?.length || 0;

  useEffect(() => {
    if (!showMenu) return undefined;
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [showMenu]);

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, `groups/${groupId}/expenses`, expense.id));
      showToast(settlement ? 'Remboursement annulé' : 'Dépense supprimée', 'success');
    } catch (error) {
      console.error('Error deleting expense:', error);
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  return (
    <div className={`relative flex items-center gap-4 px-4 sm:px-5 py-4 ${isNew ? 'pop-in' : ''}`}>
      <span className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
        settlement ? 'bg-plus-soft text-plus' : 'bg-paper-deep text-ink'
      }`}>
        <CategoryIcon category={settlement ? 'Remboursement' : expense.category} className="w-[22px] h-[22px]" />
      </span>

      <div className="flex-1 min-w-0">
        {settlement ? (
          <>
            <h4 className="font-semibold text-ink truncate flex items-center gap-1.5">
              <Avatar participant={payer} size="xs" />
              {payer?.name || 'Inconnu'}
              <Icon name="arrow" className="w-4 h-4 text-ink-muted" />
              <Avatar participant={receiver} size="xs" />
              {receiver?.name || 'Inconnu'}
            </h4>
            <p className="text-sm text-ink-soft mt-0.5">Remboursement</p>
          </>
        ) : (
          <>
            <h4 className="font-semibold text-ink text-[1.05rem] truncate">{expense.title}</h4>
            <p className="text-sm text-ink-soft truncate mt-0.5">
              <span className="font-medium text-ink">{payer?.name || 'Inconnu'}</span> a payé
              {count > 0 && <> · pour {count === participants.length && count > 1 ? 'tout le monde' : `${count} pers.`}</>}
            </p>
          </>
        )}
      </div>

      <div className={`font-display num font-bold text-lg sm:text-xl text-right ${settlement ? 'text-plus' : 'text-ink'}`}>
        {formatCurrency(expense.amount, currency)}
      </div>

      {isOwner ? (
        <div className="relative -mr-2" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="btn-icon !w-9 !h-9"
            aria-label="Options de la dépense"
          >
            <Icon name="more" className="w-[18px] h-[18px]" />
          </button>
          {showMenu && (
            <div className="menu !min-w-[12rem]">
              {!settlement && (
                <button
                  onClick={() => { setShowMenu(false); onEdit(); }}
                  className="menu-item"
                >
                  <Icon name="edit" className="w-[18px] h-[18px]" />
                  Modifier
                </button>
              )}
              <button
                onClick={() => { setShowMenu(false); setShowDeleteConfirm(true); }}
                className="menu-item is-danger"
              >
                <Icon name="trash" className="w-[18px] h-[18px]" />
                {settlement ? 'Annuler le remboursement' : 'Supprimer'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <span className="w-7 -mr-2 hidden sm:block" aria-hidden="true" />
      )}

      {showDeleteConfirm && createPortal(
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content !max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 sm:p-7">
              <h3 className="font-display text-2xl font-bold mb-2">
                {settlement ? 'Annuler ce remboursement ?' : 'Supprimer la dépense ?'}
              </h3>
              <p className="text-ink-soft text-sm mb-6">
                {settlement
                  ? 'Le remboursement sera retiré et les soldes recalculés.'
                  : `Cette action est irréversible. La dépense « ${expense.title} » sera définitivement supprimée.`}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary flex-1">
                  Garder
                </button>
                <button onClick={handleDelete} className="btn-danger flex-1">
                  {settlement ? 'Retirer' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ExpenseCard;

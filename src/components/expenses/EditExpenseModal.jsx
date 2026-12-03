import { db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Modal from '../ui/Modal';
import ExpenseForm from './ExpenseForm';
import { showToast } from '../../utils/toast';

const EditExpenseModal = ({ expense, onClose, groupId, participants, currency }) => {
  const handleSubmit = async (data) => {
    try {
      await updateDoc(doc(db, `groups/${groupId}/expenses`, expense.id), data);
      showToast('Dépense modifiée', 'success');
      onClose();
      return true;
    } catch (error) {
      console.error('Error updating expense:', error);
      showToast('Erreur lors de la modification', 'error');
      return false;
    }
  };

  return (
    <Modal onClose={onClose} title="Modifier la dépense">
      <ExpenseForm
        expense={expense}
        participants={participants}
        currency={currency}
        submitLabel="Enregistrer"
        submittingLabel="Enregistrement…"
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default EditExpenseModal;

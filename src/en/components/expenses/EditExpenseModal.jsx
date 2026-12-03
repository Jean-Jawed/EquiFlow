import { db } from '../../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Modal from '../../../components/ui/Modal';
import ExpenseForm from './ExpenseForm';
import { showToast } from '../../../utils/toast';

const EditExpenseModal = ({ expense, onClose, groupId, participants, currency }) => {
  const handleSubmit = async (data) => {
    try {
      await updateDoc(doc(db, `groups/${groupId}/expenses`, expense.id), data);
      showToast('Expense updated', 'success');
      onClose();
      return true;
    } catch (error) {
      console.error('Error updating expense:', error);
      showToast('Could not update the expense', 'error');
      return false;
    }
  };

  return (
    <Modal onClose={onClose} title="Edit expense">
      <ExpenseForm
        expense={expense}
        participants={participants}
        currency={currency}
        submitLabel="Save"
        submittingLabel="Saving…"
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default EditExpenseModal;

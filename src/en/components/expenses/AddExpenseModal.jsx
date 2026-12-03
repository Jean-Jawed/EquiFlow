import { db, auth } from '../../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Modal from '../../../components/ui/Modal';
import ExpenseForm from './ExpenseForm';
import { showToast } from '../../../utils/toast';

const AddExpenseModal = ({ onClose, groupId, participants, currency, me }) => {
  const handleSubmit = async (data) => {
    try {
      await addDoc(collection(db, `groups/${groupId}/expenses`), {
        ...data,
        currency,
        createdBy: auth.currentUser?.uid || 'anonymous',
        createdAt: serverTimestamp(),
      });
      showToast('Expense added', 'success');
      onClose();
      return true;
    } catch (error) {
      console.error('Error adding expense:', error);
      showToast('Could not add the expense', 'error');
      return false;
    }
  };

  return (
    <Modal onClose={onClose} title="New expense">
      <ExpenseForm
        participants={participants}
        currency={currency}
        me={me}
        submitLabel="Add expense"
        submittingLabel="Saving…"
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default AddExpenseModal;

import { db, auth } from '../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Modal from '../ui/Modal';
import ExpenseForm from './ExpenseForm';
import { showToast } from '../../utils/toast';

const AddExpenseModal = ({ onClose, groupId, participants, currency, me }) => {
  const handleSubmit = async (data) => {
    try {
      await addDoc(collection(db, `groups/${groupId}/expenses`), {
        ...data,
        currency,
        createdBy: auth.currentUser?.uid || 'anonymous',
        createdAt: serverTimestamp(),
      });
      showToast('Dépense ajoutée', 'success');
      onClose();
      return true;
    } catch (error) {
      console.error('Error adding expense:', error);
      showToast("Erreur lors de l'ajout de la dépense", 'error');
      return false;
    }
  };

  return (
    <Modal onClose={onClose} title="Nouvelle dépense">
      <ExpenseForm
        participants={participants}
        currency={currency}
        me={me}
        submitLabel="Ajouter la dépense"
        submittingLabel="Enregistrement…"
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default AddExpenseModal;

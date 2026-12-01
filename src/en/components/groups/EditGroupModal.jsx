import { useState } from 'react';
import { db } from '../../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { showToast } from '../../../utils/toast';
import { addOrUpdate } from '../../../utils/recentGroups';

const EditGroupModal = ({ onClose, group }) => {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Group name is required', 'error');
      return;
    }

    if (name.length > 60) {
      showToast('Name cannot exceed 60 characters', 'error');
      return;
    }

    if (description.length > 200) {
      showToast('Description cannot exceed 200 characters', 'error');
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'groups', group.id), {
        name: name.trim(),
        description: description.trim(),
      });
      addOrUpdate(group.id, name.trim());
      showToast('Group updated!', 'success');
      onClose();
    } catch (error) {
      console.error('Error updating group:', error);
      showToast('Could not update the group', 'error');
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Edit group">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Group name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Barcelona trip"
          maxLength={60}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your group..."
            maxLength={200}
            rows={3}
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">{description.length}/200</p>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditGroupModal;

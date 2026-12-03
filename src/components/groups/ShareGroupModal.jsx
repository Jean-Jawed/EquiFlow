import { useState } from 'react';
import Modal from '../ui/Modal';
import Icon from '../ui/Icon';
import { showToast } from '../../utils/toast';

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.2 4.23-9.42 9.44-9.42 2.52 0 4.89.98 6.67 2.77a9.36 9.36 0 0 1 2.76 6.66c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.28l5.68-1.49a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.35-11.34 0-3.03-1.18-5.88-3.32-8.02" />
  </svg>
);

const ShareGroupModal = ({ onClose, shareLink, groupName }) => {
  const [copied, setCopied] = useState(false);

  const message = `Rejoins le groupe « ${groupName} » sur EquiFlow pour suivre nos dépenses communes (gratuit, sans inscription) : ${shareLink}`;
  const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      showToast('Lien copié', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Impossible de copier le lien', 'error');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title: `EquiFlow – ${groupName}`, text: message });
    } catch {
      // partage annulé par l'utilisateur
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <Modal onClose={onClose} title="Inviter le groupe" subtitle="Toute personne qui a le lien peut voir et ajouter des dépenses. Pas besoin de compte.">
      <div className="space-y-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2.5 w-full py-3.5 px-6 rounded-full font-semibold text-white bg-[#1f8f4e] hover:bg-[#187a41] transition-colors"
        >
          <WhatsAppIcon />
          Envoyer sur WhatsApp
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="group w-full flex items-center gap-3 p-2 pl-4 rounded-full border-[1.5px] border-line bg-[#fffdf9] hover:border-ink transition-colors text-left"
        >
          <Icon name="link" className="w-[18px] h-[18px] text-ink-muted flex-shrink-0" />
          <span className="flex-1 min-w-0 truncate text-sm text-ink-soft">{shareLink.replace(/^https?:\/\//, '')}</span>
          <span className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
            copied ? 'bg-plus text-white' : 'bg-ink text-paper-raised'
          }`}>
            <Icon name={copied ? 'check' : 'copy'} className="w-4 h-4" />
            {copied ? 'Copié' : 'Copier'}
          </span>
        </button>

        {canNativeShare && (
          <button type="button" onClick={handleNativeShare} className="btn-link text-sm mx-auto flex">
            <Icon name="share" className="w-4 h-4" />
            Autres applications…
          </button>
        )}
      </div>
    </Modal>
  );
};

export default ShareGroupModal;

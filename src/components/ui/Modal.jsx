import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';

const Modal = ({ onClose, title, children, subtitle }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  // Rendue dans <body> : échappe aux contextes d'empilement (transitions de vue, en-tête collant)
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-[1.6rem] leading-tight font-bold text-ink">{title}</h2>
              {subtitle && <p className="text-ink-soft text-sm mt-1">{subtitle}</p>}
            </div>
            <button type="button" onClick={onClose} className="btn-icon -mr-2 -mt-1" aria-label={document.documentElement.lang === 'en' ? 'Close' : 'Fermer'}>
              <Icon name="close" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;

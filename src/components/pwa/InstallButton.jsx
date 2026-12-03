import { useState } from 'react';
import { usePwaInstall, promptInstall, trackInstallClick } from '../../utils/pwaInstall';
import Icon from '../ui/Icon';

// Ligne « Installer l'application » du menu du groupe (masquée si déjà installée ou non supportée)
const InstallButton = ({ onDone }) => {
  const state = usePwaInstall();
  const [showIosTip, setShowIosTip] = useState(false);

  if (state === 'installed' || state === 'unsupported') return null;

  const handleClick = () => {
    if (state === 'available') {
      promptInstall();
      onDone?.();
    } else if (state === 'ios') {
      if (!showIosTip) trackInstallClick();
      setShowIosTip((prev) => !prev);
    }
  };

  return (
    <div>
      <button onClick={handleClick} className="menu-item">
        <Icon name="install" className="w-[18px] h-[18px]" />
        Installer l'application
      </button>
      {showIosTip && (
        <p className="px-4 pb-3 text-xs text-ink-soft leading-relaxed">
          Appuyez sur <strong>Partager</strong> puis <strong>« Sur l'écran d'accueil »</strong>.
        </p>
      )}
    </div>
  );
};

export default InstallButton;

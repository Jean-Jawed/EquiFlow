import { useState } from 'react';
import { usePwaInstall, promptInstall, trackInstallClick } from '../../../utils/pwaInstall';
import Icon from '../../../components/ui/Icon';

// "Install the app" item in the group menu (hidden when installed or unsupported)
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
        Install the app
      </button>
      {showIosTip && (
        <p className="px-4 pb-3 text-xs text-ink-soft leading-relaxed">
          Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
        </p>
      )}
    </div>
  );
};

export default InstallButton;

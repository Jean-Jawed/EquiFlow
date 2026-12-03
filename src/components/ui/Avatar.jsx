import { participantTone } from '../../utils/colors';

const SIZES = {
  xs: 'w-6 h-6 text-[0.7rem]',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
};

const Avatar = ({ participant, size = 'md', className = '', ring = false }) => {
  const name = participant?.name || '?';
  return (
    <span
      className={`${SIZES[size]} rounded-full inline-flex items-center justify-center font-display font-bold text-white flex-shrink-0 select-none ${ring ? 'ring-2 ring-paper-raised' : ''} ${className}`}
      style={{ backgroundColor: participantTone(participant?.color) }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
};

export default Avatar;

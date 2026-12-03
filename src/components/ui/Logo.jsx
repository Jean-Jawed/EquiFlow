// Logo EquiFlow : un « = » dont la barre du haut est partagée en deux.
// Composant sans texte traduisible, partagé entre les versions FR et EN.

export const LogoMark = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="#1D1B16" />
    <rect x="13" y="22" width="18.5" height="7.5" rx="3.75" fill="#F4C93B" />
    <rect x="32.5" y="22" width="18.5" height="7.5" rx="3.75" fill="#F4C93B" />
    <rect x="13" y="34.5" width="38" height="7.5" rx="3.75" fill="#FBF8F2" />
  </svg>
);

const Logo = ({ className = '', markClassName = 'w-9 h-9', showWord = true }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <LogoMark className={markClassName} />
    {showWord && (
      <span className="font-display font-extrabold text-[1.35rem] tracking-[-0.04em] leading-none text-ink">
        equiflow
      </span>
    )}
  </span>
);

export default Logo;

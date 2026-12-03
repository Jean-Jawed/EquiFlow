import { useLocation } from 'react-router-dom';
import Logo from '../ui/Logo';

const Footer = ({ compact = false }) => {
  const { pathname } = useLocation();
  // Bascule vers la même page en anglais quand elle existe (/group/xxx -> /en/group/xxx)
  const englishUrl = pathname.startsWith('/group/') ? `/en${pathname}` : pathname === '/confidentialite' ? '/en/privacy' : '/en/';
  const year = new Date().getFullYear();

  // Version discrète pour l'app : une ligne, sans navigation du site
  if (compact) {
    return (
      <footer className="border-t border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-24 sm:pb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-ink-muted">
          <a href="/" className="font-display font-bold text-ink-soft hover:text-ink">equiflow</a>
          <div className="flex gap-5">
            <a href="/confidentialite" className="hover:text-ink">Confidentialité</a>
            <a href={englishUrl} hrefLang="en" lang="en" className="hover:text-ink">English</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-8 text-sm text-ink-soft">
        <div className="space-y-3">
          <a href="/" aria-label="EquiFlow, accueil"><Logo markClassName="w-8 h-8" /></a>
          <p className="text-ink-muted">
            © {year} EquiFlow · Site par{' '}
            <a href="https://virgule-studio.fr" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
              Virgule-Studio Marseille
            </a>
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end md:max-w-md">
          <a href="/" className="hover:text-ink">Accueil</a>
          <a href="/alternative-tricount" className="hover:text-ink">Alternative à Tricount</a>
          <a href="/comparatif-applications-partage-depenses" className="hover:text-ink">Comparatif</a>
          <a href="/application" className="hover:text-ink">Installer l'application</a>
          <a href="/confidentialite" className="hover:text-ink">Confidentialité</a>
          <a href={englishUrl} hrefLang="en" lang="en" className="hover:text-ink">English</a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;

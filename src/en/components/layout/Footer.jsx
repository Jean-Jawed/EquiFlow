import { useLocation } from 'react-router-dom';
import Logo from '../../../components/ui/Logo';

const Footer = ({ compact = false }) => {
  const { pathname } = useLocation();
  // Bascule vers la même page en français quand elle existe (/en/group/xxx -> /group/xxx)
  const frenchUrl = pathname.startsWith('/en/group/') ? pathname.replace(/^\/en/, '') : pathname === '/en/privacy' ? '/confidentialite' : '/';
  const year = new Date().getFullYear();

  // Low-key version for the app: one line, no site navigation
  if (compact) {
    return (
      <footer className="border-t border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-24 sm:pb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-ink-muted">
          <a href="/en/" className="font-display font-bold text-ink-soft hover:text-ink">equiflow</a>
          <div className="flex gap-5">
            <a href="/en/privacy" className="hover:text-ink">Privacy</a>
            <a href={frenchUrl} hrefLang="fr" lang="fr" className="hover:text-ink">Français</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-8 text-sm text-ink-soft">
        <div className="space-y-3">
          <a href="/en/" aria-label="EquiFlow home"><Logo markClassName="w-8 h-8" /></a>
          <p className="text-ink-muted">
            © {year} EquiFlow · Site by{' '}
            <a href="https://virgule-studio.fr" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
              Virgule-Studio Marseille
            </a>
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end md:max-w-md">
          <a href="/en/" className="hover:text-ink">Home</a>
          <a href="/en/tricount-alternative" className="hover:text-ink">Tricount alternative</a>
          <a href="/en/expense-sharing-apps-compared" className="hover:text-ink">Comparison</a>
          <a href="/en/application" className="hover:text-ink">Install the app</a>
          <a href="/en/privacy" className="hover:text-ink">Privacy</a>
          <a href={frenchUrl} hrefLang="fr" lang="fr" className="hover:text-ink">Français</a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;

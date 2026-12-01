import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const { pathname } = useLocation();
  // Bascule vers la même page en français quand elle existe (/en/group/xxx -> /group/xxx)
  const frenchUrl = pathname.startsWith('/en/group/') ? pathname.replace(/^\/en/, '') : pathname === '/en/privacy' ? '/confidentialite' : '/';

  return (
    <footer className="py-8 border-t border-gray-200 mt-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 w-full flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
        <div>
          © EquiFlow 2025, Website by{' '}
          <a
            href="https://virgule-studio.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            Virgule-Studio Marseille
          </a>
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          <a href="/en/" className="hover:text-primary transition-colors">Home</a>
          <a href="/en/tricount-alternative" className="hover:text-primary transition-colors">Tricount alternative</a>
          <a href="/en/expense-sharing-apps-compared" className="hover:text-primary transition-colors">Comparison</a>
          <a href="/en/application" className="hover:text-primary transition-colors">Mobile apps</a>
          <Link to="/en/privacy" className="hover:text-primary transition-colors">Privacy</Link>
          <a href={frenchUrl} hrefLang="fr" lang="fr" className="hover:text-primary transition-colors">🇫🇷 Français</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

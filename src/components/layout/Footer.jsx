import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const { pathname } = useLocation();
  // Bascule vers la même page en anglais quand elle existe (/group/xxx -> /en/group/xxx)
  const englishUrl = pathname.startsWith('/group/') ? `/en${pathname}` : pathname === '/confidentialite' ? '/en/privacy' : '/en/';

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
          <Link to="/" className="hover:text-primary transition-colors">Accueil</Link>
          <a href="/alternative-tricount" className="hover:text-primary transition-colors">Alternative à Tricount</a>
          <a href="/comparatif-applications-partage-depenses" className="hover:text-primary transition-colors">Comparatif</a>
          <Link to="/application" className="hover:text-primary transition-colors">Applications mobiles</Link>
          <Link to="/confidentialite" className="hover:text-primary transition-colors">Confidentialité</Link>
          <a href={englishUrl} hrefLang="en" lang="en" className="hover:text-primary transition-colors">🇬🇧 English</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
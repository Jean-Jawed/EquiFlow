import Footer from '../components/layout/Footer';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-16">
        <img src="/illustrations/limite-riviere-800.webp" alt="" className="w-80 max-w-full mb-8 rounded-2xl mix-blend-multiply" />
        <p className="eyebrow">Error 404</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mt-3">This page got lost on the way.</h1>
        <p className="text-ink-soft mt-3 mb-8">The link may be incomplete.</p>
        <a href="/en/" className="btn-primary">
          Back to home
        </a>
      </div>
      <Footer />
    </div>
  );
};

export default NotFound;

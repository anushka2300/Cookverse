import { ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="site-container flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-stone-900"><ChefHat size={20} className="text-orange-600" />Cookverse</Link>
        <p className="text-sm text-stone-500">Good food brings us together.</p>
        <Link to="/about" className="text-sm font-medium text-stone-600 transition hover:text-orange-700">About Cookverse</Link>
      </div>
    </footer>
  );
};

export default Footer;
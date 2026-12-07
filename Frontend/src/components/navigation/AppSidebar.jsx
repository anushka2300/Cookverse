import { Heart, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const linkClassName = ({ isActive }) => (
  `app-sidebar-link ${isActive ? 'app-sidebar-link-active' : ''}`
);

export default function AppSidebar() {
  const { user } = useAuth();
  const favouritesPath = user?._id ? `/saved/${user._id}` : '/login';

  return (
    <aside className="app-sidebar" aria-label="Kitchen shortcuts">
      <p className="eyebrow px-3">My kitchen</p>
      <nav className="mt-3 flex flex-col gap-1">
        <NavLink to={favouritesPath} className={linkClassName}>
          <Heart size={18} aria-hidden="true" />
          <span>Favourites</span>
        </NavLink>
        <NavLink to="/generateRecipe" className={linkClassName}>
          <Sparkles size={18} aria-hidden="true" />
          <span>Generate recipe</span>
        </NavLink>
      </nav>
    </aside>
  );
}

import { Camera, Carrot, Compass, Heart, Info, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const linkClassName = ({ isActive }) => (
  `app-sidebar-link ${isActive ? 'app-sidebar-link-active' : ''}`
);

export default function AppSidebar() {
  const { user } = useAuth();
  // Signed-out visitors are sent to login by ProtectedRoute, then brought back to their favourites.
  const favouritesPath = `/saved/${user?._id || 'me'}`;

  return (
    <aside className="app-sidebar" aria-label="Kitchen shortcuts">
      <p className="eyebrow px-3">Explore</p>
      <nav className="mt-3 flex flex-col gap-1">
        <NavLink to="/" end className={linkClassName}>
          <Compass size={18} aria-hidden="true" />
          <span>Discover</span>
        </NavLink>
        <NavLink to="/pantry" className={linkClassName}>
          <Carrot size={18} aria-hidden="true" />
          <span>Pantry to recipe</span>
        </NavLink>
        <NavLink to="/generateRecipe" className={linkClassName}>
          <Camera size={18} aria-hidden="true" />
          <span>Image to recipe</span>
        </NavLink>
        <NavLink to="/about" className={linkClassName}>
          <Info size={18} aria-hidden="true" />
          <span>About</span>
        </NavLink>
        <NavLink to="/community" className={linkClassName}>
          <Users size={18} aria-hidden="true" />
          <span>Community</span>
        </NavLink>
      </nav>
      <p className="eyebrow mt-5 px-3">My kitchen</p>
      <nav className="mt-3 flex flex-col gap-1">
        <NavLink to={favouritesPath} className={linkClassName}>
          <Heart size={18} aria-hidden="true" />
          <span>Favourites</span>
        </NavLink>
      </nav>
    </aside>
  );
}

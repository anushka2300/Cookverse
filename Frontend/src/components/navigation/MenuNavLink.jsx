import { NavLink, useLocation, useNavigate } from 'react-router-dom';

const HOME = '/';

function isPlainLeftClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * Sidebar and menu link that keeps the browser history as "home, then one page":
 * - leaving home adds a history entry, so Back returns home;
 * - moving between menu pages replaces that entry instead of piling up history;
 * - going to Discover steps back to the existing home entry instead of adding another.
 * Ctrl/Cmd-click still opens the link in a new tab as usual.
 */
export default function MenuNavLink({ to, onClick, ...linkProps }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isOnHome = location.pathname === HOME;
  const cameFromHome = isOnHome || location.state?.menuFromHome === true;

  const handleClick = (event) => {
    onClick?.(event);
    if (to === HOME && !isOnHome && location.state?.menuFromHome && isPlainLeftClick(event)) {
      event.preventDefault();
      navigate(-1);
    }
  };

  return (
    <NavLink
      {...linkProps}
      to={to}
      onClick={handleClick}
      replace={!isOnHome}
      state={cameFromHome ? { menuFromHome: true } : undefined}
    />
  );
}

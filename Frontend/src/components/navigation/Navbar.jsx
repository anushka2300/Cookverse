import { useEffect, useState } from "react";
import { ChefHat, Menu, Search, X } from "lucide-react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import UserAvatar from "../common/UserAvatar";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { user, logout, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("query") || "";
  const [searchText, setSearchText] = useState(searchQuery);

  useEffect(() => {
    setSearchText(searchQuery);
  }, [searchQuery]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Could not log out:", error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const submittedQuery = new FormData(e.currentTarget).get("query")?.toString().trim();
    navigate(submittedQuery ? `/?query=${encodeURIComponent(submittedQuery)}` : "/");
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav className="site-container flex min-h-16 flex-wrap items-center justify-between gap-3 py-3" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-stone-900">
          <span className="grid size-9 place-items-center rounded-xl bg-orange-100 text-orange-700"><ChefHat size={20} /></span>
          Cookverse
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>Discover</NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>About</NavLink>
          <NavLink to="/community" className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>Community</NavLink>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <form onSubmit={handleSearch} className="relative">
            <label htmlFor="desktop-search" className="sr-only">Search dishes</label>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input id="desktop-search" type="search" name="query" placeholder="Search dishes" value={searchText} onChange={(event) => setSearchText(event.target.value)} className="field-control w-52 pl-9" />
          </form>
          {!isLoading && (user ? (
            <>
              <button onClick={handleLogout} className="button-quiet">Log out</button>
              <UserAvatar user={user} />
            </>
          ) : <Link to="/login" className="button-primary">Log in</Link>)}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {!isLoading && user && <UserAvatar user={user} />}
          <button type="button" className="icon-button" aria-label="Search" aria-expanded={isSearchOpen} onClick={() => setIsSearchOpen(!isSearchOpen)}><Search size={19} /></button>
          <button type="button" className="icon-button" aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>{isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>

        {(isSearchOpen || isMobileMenuOpen) && <div className="w-full border-t border-stone-100 pt-3 lg:hidden">
          {isSearchOpen && <form onSubmit={handleSearch} className="relative mb-3">
            <label htmlFor="mobile-search" className="sr-only">Search dishes</label>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input id="mobile-search" type="search" name="query" placeholder="Search dishes" value={searchText} onChange={(event) => setSearchText(event.target.value)} className="field-control w-full pl-9" />
          </form>}
          {isMobileMenuOpen && <div className="flex flex-col gap-1 pb-1">
            <NavLink to="/" end onClick={() => setIsMobileMenuOpen(false)} className="nav-link">Discover</NavLink>
            <NavLink to="/about" onClick={() => setIsMobileMenuOpen(false)} className="nav-link">About</NavLink>
            <NavLink to="/community" onClick={() => setIsMobileMenuOpen(false)} className="nav-link">Community</NavLink>
            <NavLink to={user?._id ? `/saved/${user._id}` : '/login'} onClick={() => setIsMobileMenuOpen(false)} className="nav-link">Favourites</NavLink>
            <NavLink to="/generateRecipe" onClick={() => setIsMobileMenuOpen(false)} className="nav-link">Generate recipe</NavLink>
            {!isLoading && (user ? <>
              <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="nav-link text-left">Log out</button>
            </> : <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="nav-link">Log in</Link>)}
          </div>}
        </div>}
      </nav>
    </header>
  );
};

export default Navbar;

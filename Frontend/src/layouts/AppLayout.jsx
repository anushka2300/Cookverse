import Navbar from '../components/navigation/Navbar';
import AppSidebar from '../components/navigation/AppSidebar';
import Footer from '../components/navigation/Footer';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-content-shell">
        <AppSidebar />
        <main className="app-content-main min-h-[calc(100vh-4rem)]">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
import useAuth from '../hooks/useAuth';
import { Navigate, useLocation } from 'react-router-dom';
import { buildLoginState } from '../utils/loginRedirect';
import LoadingState from '../components/common/LoadingState';

const ProtectedRoute = ({ children, reason = 'Sign in to view that page.' }) => {
  const location = useLocation();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={buildLoginState(location, reason)} />;
  }

  return children;
};

export default ProtectedRoute;

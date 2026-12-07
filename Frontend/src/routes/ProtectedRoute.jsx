import useAuth from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import LoadingState from '../components/common/LoadingState';

const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

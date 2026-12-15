import { useState } from 'react';
import { ChefHat, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { authService } from '../services/api';
import { getLoginDestination } from '../utils/loginRedirect';
import AuthLayout from '../layouts/AuthLayout';
import Button from '../components/common/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { setUser, fetchUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = getLoginDestination(location.state);

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      const user = await authService.login({ email, password });
      setUser(user);
      navigate(destination, { replace: true });
    } catch (error) {
      setError(error.status === 401
        ? 'Incorrect email or password.'
        : error.message || 'Sign in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const [error, setError] = useState('');

  const handleGoogleLogin = () => {
  setError('');
  window.open(authService.googleLoginUrl, '_blank', 'width=500,height=600');
  window.addEventListener(
    'message',
    async (event) => {
      if (event.data === 'success') {
        try {
          await fetchUser();
          navigate(destination, { replace: true });
        } catch (loginError) {
          setError(loginError.message || 'Google sign in failed. Please try again.');
        } finally {
          setIsLoading(false);
        }
      }
    },
    { once: true }
  );
};

  return (
    <AuthLayout>
      <div className="auth-card">
          <div className="mb-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><ChefHat size={25} /></span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-stone-900">Welcome back</h1>
            <p className="mt-2 text-sm text-stone-500">Sign in to continue to Cookverse</p>
          </div>

          <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); handleLogin(); }}>
            {location.state?.message && <p role="status" className="feedback-success">{location.state.message}</p>}
            {location.state?.reason && <p role="status" className="feedback-info">{location.state.reason}</p>}
            {error && <p role="alert" className="feedback-error">{error}</p>}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-stone-400" />
              </div>
              <input
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                autoComplete="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="field-control pl-10"
              />
            </div>


            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-5 w-5 text-stone-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                aria-label="Password"
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="field-control pl-10 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>

            <div className="text-right text-sm">
              <Link to="/forgot-password" state={location.state} className="font-semibold text-orange-700 hover:text-orange-800">Forgot password?</Link>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-stone-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-stone-500">or continue with</span>
              </div>
            </div>

          <button type="button" onClick={handleGoogleLogin} className="button-secondary w-full">
             <img
                src="https://developers.google.com/identity/images/g-logo.png"
                alt="Google Logo"
                className="mr-3 size-5"
            />
              <span>Continue with Google</span>
            </button>
          </form>


          <div className="mt-8 text-center">
            <p className="text-sm text-stone-600">
              Don't have an account?{' '}
              <Link to="/signup" state={location.state} className="font-semibold text-orange-700 hover:text-orange-800">
                Create an account
              </Link>
            </p>
          </div>
        </div>

    </AuthLayout>
  );
};

export default Login;
import { useState } from 'react';
import { ChefHat, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import AuthLayout from '../layouts/AuthLayout';
import Button from '../components/common/Button';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const signup = async () => {
    setIsLoading(true);
    try {
      await authService.signup({ name, email, password });
      navigate('/login', { state: { from: location.state?.from, message: 'Account created. Sign in to get started.' } });
    } catch (error) {
      setError(error.message || 'Could not create your account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
          <div className="mb-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><ChefHat size={25} /></span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-stone-900">Create your account</h1>
            <p className="mt-2 text-sm text-stone-500">Join the Cookverse community</p>
          </div>

          {error && <p role="alert" className="feedback-error mb-5">{error}</p>}
          <div>
            <form className="space-y-5" onSubmit={(e)=>{ e.preventDefault(); signup(); }}>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-5 w-5 text-stone-400" />
              </div>

              <input
                type="text"
                required
                placeholder="Full name"
                aria-label="Full name"
                autoComplete="name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="field-control pl-10"
              />
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-stone-400" />
              </div>
              <input
                type="email"
                required
                placeholder="Email address"
                aria-label="Email address"
                autoComplete="email"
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
                required
                placeholder="Password"
                aria-label="Password"
                autoComplete="new-password"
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


            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create account'}
            </Button>
             </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-stone-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-stone-500">or continue with</span>
              </div>
            </div>


            <a href={authService.googleLoginUrl} className="button-secondary mt-5 w-full">
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Continue with Google</span>
            </a>
          </div>



          <div className="mt-8 text-center">
            <p className="text-sm text-stone-600">
              Already have an account?{' '}
              <Link to="/login" state={location.state} className="font-semibold text-orange-700 hover:text-orange-800">
                Log In
              </Link>
            </p>
          </div>
        </div>

    </AuthLayout>
  );
};

export default Signup;
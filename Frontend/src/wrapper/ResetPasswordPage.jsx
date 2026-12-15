import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import AuthLayout from '../layouts/AuthLayout';
import Button from '../components/common/Button';

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPasswordPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await authService.resetPassword({ token, password });
      navigate('/login', { replace: true, state: { message: 'Password updated. Sign in with your new password.' } });
    } catch (requestError) {
      setError(requestError.message || 'Could not reset your password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="mb-8 text-center text-2xl font-semibold tracking-tight text-stone-900">Set a new password</h1>
        {token ? (
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && <p role="alert" className="feedback-error">{error}</p>}
            <label className="block text-sm font-medium text-stone-700">
              New password (at least {MIN_PASSWORD_LENGTH} characters)
              <input type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={password} onChange={(event) => setPassword(event.target.value)} className="field-control mt-1" />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Confirm new password
              <input type="password" autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="field-control mt-1" />
            </label>
            <Button type="submit" className="w-full" disabled={isSaving}>{isSaving ? 'Saving...' : 'Update password'}</Button>
          </form>
        ) : <p role="alert" className="feedback-error">This reset link is incomplete. Request a new one.</p>}
        <p className="mt-8 text-center text-sm">
          <Link to="/forgot-password" className="font-semibold text-orange-700 hover:text-orange-800">Request a new link</Link>
        </p>
      </div>
    </AuthLayout>
  );
}

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '../services/api';
import AuthLayout from '../layouts/AuthLayout';
import Button from '../components/common/Button';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSending(true);
    setError('');
    setNotice('');
    try {
      const response = await authService.forgotPassword(email);
      setNotice(response.message);
    } catch (requestError) {
      setError(requestError.message || 'Could not send a reset link. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-stone-900">Forgot your password?</h1>
        <p className="mb-8 mt-2 text-center text-sm text-stone-500">Enter your email and we will send you a link to set a new one.</p>
        <form className="space-y-5" onSubmit={handleSubmit}>
          {notice && <p role="status" className="feedback-success">{notice}</p>}
          {error && <p role="alert" className="feedback-error">{error}</p>}
          <input
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field-control"
          />
          <Button type="submit" className="w-full" disabled={isSending}>{isSending ? 'Sending...' : 'Send reset link'}</Button>
        </form>
        <p className="mt-8 text-center text-sm">
          <Link to="/login" state={location.state} className="font-semibold text-orange-700 hover:text-orange-800">Back to sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { login } from '@/features/auth/actions';
import AuthScreen from '@/features/auth/components/AuthScreen';

export default function Login() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const result = await login(new FormData(e.currentTarget));
      if (result?.error) {
        setError(result.error);
        setIsLoading(false);
      }
    } catch (problem) {
      // A good sign-in arrives here too, as the redirect to the home page.
      unstable_rethrow(problem);
      console.error(problem);
      setError('The website could not sign you in right now. Try again in a minute.');
      setIsLoading(false);
    }
  };

  return (
    <AuthScreen title="Muhasabah" note="Take account of your day.">
      <form className="form" method="post" onSubmit={handleSubmit}>
        <label className="field">
          Email
          <input type="email" name="email" className="search-input" autoComplete="username" required autoFocus />
        </label>
        <label className="field">
          Password
          <input type="password" name="password" className="search-input" autoComplete="current-password" required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="primary-btn" disabled={isLoading}>{isLoading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="foot">First time here? <Link href="/register">Register</Link></p>
    </AuthScreen>
  );
}

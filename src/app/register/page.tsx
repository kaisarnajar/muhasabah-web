'use client';

import { useState } from 'react';
import Link from 'next/link';
import { register } from '@/features/auth/actions';
import AuthScreen from '@/features/auth/components/AuthScreen';

export default function Register() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const result = await register(new FormData(e.currentTarget));
      if (result.error) setError(result.error);
      if (result.success) setSuccess(result.success);
    } catch (problem) {
      console.error(problem);
      setError('The website could not register you right now. Try again in a minute.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthScreen title="Register" note={success || 'Your email has to be on the allowed list.'}>
      {success ? (
        <Link href="/login" className="primary-btn">Sign in</Link>
      ) : (
        <>
          <form className="form" method="post" onSubmit={handleSubmit}>
            <label className="field">
              Name
              <input name="name" className="search-input" autoComplete="name" required autoFocus />
            </label>
            <label className="field">
              Email
              <input type="email" name="email" className="search-input" autoComplete="email" required />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="primary-btn" disabled={isLoading}>{isLoading ? 'Registering…' : 'Register'}</button>
          </form>
          <p className="foot">Already registered? <Link href="/login">Sign in</Link></p>
        </>
      )}
    </AuthScreen>
  );
}

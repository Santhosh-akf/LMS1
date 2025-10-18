import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { mockVerifyEmail } from '../services/mockApi';

const VerifyEmailPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    } else {
      // If no email is passed, redirect to registration
      navigate('/register');
    }
  }, [location.state, navigate]);

  const handleVerify = async () => {
    if (!email) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await mockVerifyEmail(email);
      setSuccess('Your email has been successfully verified! You can now log in.');
    } catch (err) {
      setError((err as Error).message || 'Failed to verify email.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleResend = () => {
      // In a real app, this would trigger a backend API call.
      // For this mock, we just show a confirmation message.
      setSuccess(`A new verification link has been sent to ${email}.`);
      setError('');
  }

  if (!email) {
    return null; // Or a loading spinner while redirecting
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-md text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Verify Your Email</h1>
        {error && <p className="text-red-500">{error}</p>}
        {success ? (
          <div>
            <p className="text-green-500 mb-4">{success}</p>
            <Link to="/login" className="w-full inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">
              Go to Login
            </Link>
          </div>
        ) : (
          <div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              A verification link has been sent to <strong>{email}</strong>. Please check your inbox and click the link to activate your account.
            </p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mb-6">
              (For demonstration purposes, you can click the button below to verify.)
            </p>
            <button
              onClick={handleVerify}
              disabled={loading}
              className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
            <p className="text-sm text-center text-gray-600 dark:text-gray-400 mt-4">
              Didn't receive the email?{' '}
              <button onClick={handleResend} className="font-medium text-primary-600 hover:text-primary-500">
                Resend link
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;

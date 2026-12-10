import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin?: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  onRegister?: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  onForgotPassword?: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  onResetPassword?: (token: string, pass: string) => Promise<{ success: boolean; error?: string }>;
}

type ModalView = 'login' | 'register' | 'forgot-password' | 'forgot-success' | 'reset-password';

export default function AuthModal({
  isOpen,
  onClose,
  onLogin,
  onRegister,
  onForgotPassword,
  onResetPassword,
}: AuthModalProps) {
  const [view, setView] = useState<ModalView>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('reset_token');
      
      if (token) {
        setView('reset-password');
      } else {
        setView('login');
      }
      
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setError('');
    setIsLoading(false);
    onClose();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      let result;
      if (typeof onLogin === 'function') {
        result = await onLogin(email, password);
      } else {
        await api.login({ email, pass: password });
        result = { success: true };
      }

      if (result.success) {
        handleClose();
      } else {
        setError(result.error || 'Login failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      let result;
      if (typeof onRegister === 'function') {
        result = await onRegister(name, email, password);
      } else {
        await api.register({ name, email, pass: password });
        result = { success: true };
      }

      if (result.success) {
        handleClose();
      } else {
        setError(result.error || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      let result;
      if (typeof onForgotPassword === 'function') {
        result = await onForgotPassword(email);
      } else {
        const data = await api.forgotPassword({ email });
        result = { success: true, message: data.message };
      }
      
      if (result && result.success) {
        setView('forgot-success');
      } else {
        setError(result?.error || 'Failed to send reset link.');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('reset_token') || '';
    
    try {
      let result;
      if (typeof onResetPassword === 'function') {
        result = await onResetPassword(token, password);
      } else {
        await api.resetPassword({ token, newPassword: password });
        result = { success: true };
      }

      if (result.success) {
        window.history.replaceState({}, document.title, window.location.pathname);
        setView('login');
        setError('');
        alert('Password successfully reset! You can now log in with your new password.');
      } else {
        setError(result.error || 'Failed to reset password. The link may have expired.');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500 text-white font-bold p-1.5 rounded text-sm">ES</div>
            <h2 className="text-lg font-bold text-gray-900">
              {view === 'login' && 'Log In'}
              {view === 'register' && 'Create Account'}
              {(view === 'forgot-password' || view === 'forgot-success') && 'Forgot Password'}
              {view === 'reset-password' && 'Set New Password'}
            </h2>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">
              {error}
            </div>
          )}

          {/* LOGIN VIEW */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter your email"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <button type="button" onClick={() => setView('forgot-password')} className="text-xs text-orange-600 hover:underline">
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter your password"
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-orange-500 text-white font-bold py-2.5 rounded-lg hover:bg-orange-600 disabled:bg-orange-300 transition-colors mt-2">
                {isLoading ? 'Logging in...' : 'Log In'}
              </button>
              <p className="text-center text-sm text-gray-600 mt-2">
                Don't have an account?{' '}
                <button type="button" onClick={() => setView('register')} className="text-orange-600 font-semibold hover:underline">
                  Create one
                </button>
              </p>
            </form>
          )}

          {/* REGISTER VIEW */}
          {view === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter your email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Create a password (min 6 chars)"
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-orange-500 text-white font-bold py-2.5 rounded-lg hover:bg-orange-600 disabled:bg-orange-300 transition-colors mt-2">
                {isLoading ? 'Creating account...' : 'Create Account'}
              </button>
              <p className="text-center text-sm text-gray-600 mt-2">
                Already have an account?{' '}
                <button type="button" onClick={() => setView('login')} className="text-orange-600 font-semibold hover:underline">
                  Log in
                </button>
              </p>
            </form>
          )}

          {/* REQUEST FORGOT PASSWORD VIEW */}
          {view === 'forgot-password' && (
            <form onSubmit={handleForgotPasswordSubmit} className="flex flex-col gap-4">
              <p className="text-sm text-gray-600 mb-2">
                Enter your registered email address and we will send you a secure link to reset your password.
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter your registered email"
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-orange-500 text-white font-bold py-2.5 rounded-lg hover:bg-orange-600 disabled:bg-orange-300 transition-colors mt-2">
                {isLoading ? 'Sending Request...' : 'Send Reset Link'}
              </button>
              <button type="button" onClick={() => setView('login')} className="text-sm text-gray-500 hover:text-gray-800 transition-colors mt-2">
                Back to Login
              </button>
            </form>
          )}

          {/* SUCCESS MESSAGE VIEW */}
          {view === 'forgot-success' && (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Success!</h3>
              <p className="text-green-600 font-medium mb-8">Password reset link sent to your email!</p>
              
              <p className="text-sm text-gray-600">
                Remember your password?{' '}
                <button type="button" onClick={() => setView('login')} className="text-orange-600 font-bold hover:underline">
                  Log In
                </button>
              </p>
            </div>
          )}

          {/* SET NEW PASSWORD VIEW (Opened via Email Link) */}
          {view === 'reset-password' && (
            <form onSubmit={handleResetPasswordSubmit} className="flex flex-col gap-4">
              <p className="text-sm text-gray-600 mb-2">
                Please enter and confirm your new secure password below.
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Enter new password (min 6 chars)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  placeholder="Re-enter new password"
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-orange-500 text-white font-bold py-2.5 rounded-lg hover:bg-orange-600 disabled:bg-orange-300 transition-colors mt-2">
                {isLoading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader, Mail, CheckCircle, ArrowLeft } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [touched, setTouched] = useState(false);
  const [emailError, setEmailError] = useState('');

  const validateEmail = (value: string): boolean => {
    if (!value) {
      setEmailError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (touched) {
      validateEmail(value);
    }
  };

  const handleEmailBlur = () => {
    setTouched(true);
    validateEmail(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setTouched(true);
    
    if (!validateEmail(email)) {
      setError('Please fix the errors above');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      setSuccessMessage('');
      setResetLink('');
      
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setSuccessMessage(data.message || 'Password reset instructions have been sent to your email.');
        
        // In development, show the reset link directly
        if (data.resetLink) {
          setResetLink(data.resetLink);
        }
      } else {
        setError(data.error || 'Failed to process password reset request. Please try again.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-['Plus_Jakarta_Sans',Helvetica,Arial,sans-serif] text-white" style={{
      background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
      backgroundColor: '#1e2129'
    }}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{
            background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
            border: '1px solid rgba(255, 215, 83, 0.4)',
            backdropFilter: 'blur(20px)'
          }}>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-transparent pointer-events-none" />
            
            <div className="relative p-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">Reset Password</h1>
                  <p className="text-slate-300 font-light">Enter your email to receive reset instructions</p>
                </div>
                <LanguageSelector />
              </div>

              {successMessage && (
                <div className="mb-8 p-4 rounded-2xl animate-fadeIn" style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.2)'
                }}>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-green-400 font-medium">{successMessage}</p>
                      {resetLink && (
                        <div className="mt-3 p-3 bg-black/20 rounded">
                          <p className="text-green-300/80 text-sm mb-2">Reset link (development only):</p>
                          <a 
                            href={resetLink} 
                            className="text-yellow-400 hover:text-yellow-300 text-sm break-all"
                          >
                            {resetLink}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-8 p-4 rounded-2xl animate-fadeIn" style={{
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }} role="alert" aria-live="polite">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-red-400 mt-0.5" />
                    <div>
                      <p className="text-red-400 font-medium">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {!successMessage && (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      disabled={isLoading}
                      className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${
                        emailError && touched 
                          ? 'border-red-400 focus:ring-red-400/50' 
                          : 'border-white/10 focus:ring-yellow-400/50'
                      } text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:opacity-50`}
                      placeholder="your.email@example.com"
                      aria-required="true"
                      aria-invalid={!!emailError && touched}
                      aria-describedby={emailError && touched ? "email-error" : undefined}
                      autoComplete="email"
                      autoFocus
                    />
                    {emailError && touched && (
                      <p id="email-error" className="mt-2 text-sm text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {emailError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black font-semibold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="animate-spin mr-2 h-5 w-5" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-5 w-5" />
                        <span>Send Reset Instructions</span>
                      </>
                    )}
                  </button>

                  <div className="text-center space-y-3">
                    <Link 
                      to="/login"
                      className="text-sm text-yellow-400 hover:text-yellow-300 transition-colors inline-flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Sign In
                    </Link>
                    
                    <p className="text-sm text-slate-400">
                      Don't have an account?{' '}
                      <Link to="/register" className="text-yellow-400 hover:text-yellow-300 transition-colors">
                        Create one
                      </Link>
                    </p>
                  </div>
                </form>
              )}

              {successMessage && (
                <div className="mt-6 text-center">
                  <Link 
                    to="/login"
                    className="text-sm text-yellow-400 hover:text-yellow-300 transition-colors inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
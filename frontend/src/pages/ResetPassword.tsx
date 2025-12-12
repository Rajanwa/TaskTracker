// front/src/pages/ResetPassword.tsx
import React, { useState, useEffect } from 'react';
import { Lock, CheckCircle, AlertCircle, Eye, EyeOff, Shield, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';

export const ResetPassword: React.FC = () => {
    const [searchParams] = useSearchParams();
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(true);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [tokenValid, setTokenValid] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [companyDatabase, setCompanyDatabase] = useState('');
    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        message: '',
        color: 'text-gray-500'
    });

    const navigate = useNavigate();

    const token = searchParams.get('token');
    const email = searchParams.get('email');
    const company = searchParams.get('company');

    useEffect(() => {
        if (!token || !email || !company) {
            setError('Invalid reset link. Missing required parameters.');
            setVerifying(false);
            return;
        }

        setUserEmail(email);
        setCompanyDatabase(company);
        verifyResetToken();
    }, [token, email, company]);

    const verifyResetToken = async () => {
        try {
            const response = await fetch('http://tasktracker.claud/api/standalone-password/verify-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token,
                    email,
                    company
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Invalid or expired reset link');
            }

            setTokenValid(true);
            setError('');
        } catch (err: any) {
            console.error('Token verification error:', err);
            setError(err.message || 'This password reset link is invalid or has expired.');
        } finally {
            setVerifying(false);
        }
    };


    const checkPasswordStrength = (password: string) => {
        let score = 0;
        let message = '';
        let color = 'text-gray-500';

        if (password.length >= 6) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/[0-9]/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;

        switch (score) {
            case 0:
                message = 'Very weak';
                color = 'text-red-500';
                break;
            case 1:
                message = 'Weak';
                color = 'text-red-400';
                break;
            case 2:
                message = 'Fair';
                color = 'text-yellow-500';
                break;
            case 3:
                message = 'Good';
                color = 'text-blue-500';
                break;
            case 4:
                message = 'Strong';
                color = 'text-green-500';
                break;
            case 5:
                message = 'Very strong';
                color = 'text-green-600';
                break;
        }

        setPasswordStrength({ score, message, color });
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newPassword = e.target.value;
        setFormData(prev => ({ ...prev, password: newPassword }));
        checkPasswordStrength(newPassword);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validation
        if (!formData.password || !formData.confirmPassword) {
            setError('Both password fields are required');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (!token || !userEmail || !companyDatabase) {
            setError('Invalid reset parameters');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://tasktracker.claud/api/standalone-password/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token,
                    email: userEmail,
                    password: formData.password,
                    confirmPassword: formData.confirmPassword,
                    company: companyDatabase
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to reset password');
            }

            setSuccess(true);

            // Redirect to login after 3 seconds
            setTimeout(() => {
                navigate('/login', {
                    state: {
                        message: 'Password has been reset successfully. Please login with your new password.'
                    }
                });
            }, 3000);

        } catch (err: any) {
            console.error('Reset password error:', err);
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (verifying) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Verifying reset link...</p>
                    <p className="text-sm text-gray-500 mt-2">Please wait while we validate your reset link</p>
                </div>
            </div>
        );
    }

    if (!tokenValid) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full">
                    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                        <div className="text-center">
                            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="h-8 w-8 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Invalid Reset Link
                            </h2>
                            <p className="text-gray-600 mb-6">
                                {error || 'This password reset link is invalid or has expired.'}
                            </p>

                            <div className="space-y-4">
                                <Link
                                    to="/forgot-password"
                                    className="inline-flex items-center justify-center w-full px-5 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                                >
                                    Request New Reset Link
                                </Link>

                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center w-full px-5 py-3 border border-gray-300 text-base font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                                >
                                    Back to Login
                                </Link>
                            </div>

                            <div className="mt-6 p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">
                                    If you continue to have issues, please contact your system administrator.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-4">
                            <Shield className="h-8 w-8 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            Set New Password
                        </h2>
                        <p className="text-gray-600">
                            Create a strong, secure password
                        </p>
                        {userEmail && (
                            <p className="text-sm text-gray-500 mt-1">
                                For: <span className="font-medium">{userEmail}</span>
                            </p>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Success Message */}
                        {success && (
                            <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
                                <div className="flex items-start">
                                    <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-semibold">Password Reset Successful!</p>
                                        <p className="text-sm mt-1">
                                            Redirecting to login page in 3 seconds...
                                        </p>
                                        <div className="mt-3">
                                            <button
                                                type="button"
                                                onClick={() => navigate('/login')}
                                                className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                            >
                                                Go to Login Now
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && !success && (
                            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                                <div className="flex items-start">
                                    <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-semibold">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Password Input */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                New Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={formData.password}
                                    onChange={handlePasswordChange}
                                    className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    disabled={loading || success}
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={loading || success}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                    )}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {formData.password && (
                                <div className="mt-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm text-gray-600">Password strength:</span>
                                        <span className={`text-sm font-medium ${passwordStrength.color}`}>
                                            {passwordStrength.message}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-300 ${passwordStrength.score <= 1 ? 'bg-red-500' :
                                                    passwordStrength.score <= 2 ? 'bg-yellow-500' :
                                                        passwordStrength.score <= 3 ? 'bg-blue-500' :
                                                            'bg-green-500'
                                                }`}
                                            style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                    <ul className="mt-2 text-xs text-gray-500 space-y-1">
                                        <li className={`flex items-center ${formData.password.length >= 6 ? 'text-green-600' : ''}`}>
                                            {formData.password.length >= 6 ? '✓' : '○'} At least 6 characters
                                        </li>
                                        <li className={`flex items-center ${/[A-Z]/.test(formData.password) ? 'text-green-600' : ''}`}>
                                            {/[A-Z]/.test(formData.password) ? '✓' : '○'} One uppercase letter
                                        </li>
                                        <li className={`flex items-center ${/[0-9]/.test(formData.password) ? 'text-green-600' : ''}`}>
                                            {/[0-9]/.test(formData.password) ? '✓' : '○'} One number
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password Input */}
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    required
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    disabled={loading || success}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    disabled={loading || success}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                    )}
                                </button>
                            </div>
                            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                                <p className="mt-1 text-sm text-red-600">Passwords do not match</p>
                            )}
                        </div>

                        {/* Security Tips */}
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <h4 className="font-semibold text-blue-800 mb-2">🔒 Password Tips:</h4>
                            <ul className="text-sm text-blue-700 space-y-1">
                                <li>• Use at least 6 characters</li>
                                <li>• Mix uppercase and lowercase letters</li>
                                <li>• Include numbers and special characters</li>
                                <li>• Avoid common words or patterns</li>
                                <li>• Don't reuse old passwords</li>
                            </ul>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || success || formData.password !== formData.confirmPassword}
                            className="w-full py-4 px-4 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                                    Resetting Password...
                                </span>
                            ) : (
                                'Reset Password'
                            )}
                        </button>

                        {/* Navigation Links */}
                        <div className="text-center space-y-2">
                            <p className="text-sm text-gray-600">
                                Remember your password?{' '}
                                <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                                    Back to Login
                                </Link>
                            </p>
                            <p className="text-xs text-gray-500">
                                Need help? Contact your system administrator
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
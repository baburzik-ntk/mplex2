// frontend/src/pages/AuthPage/AuthPage.tsx - Complete with password recovery system
import React, { useState, useEffect } from 'react';
import { AuthPageProps } from '../../types';
import styles from './AuthPage.module.css';

// Password recovery form interfaces
interface ForgotPasswordFormData {
  email: string;
}

interface ResetPasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

// Load reCAPTCHA script with better error handling
const loadRecaptcha = () => {
  return new Promise<void>((resolve, reject) => {
    // Check if already loaded
    if (window.grecaptcha) {
      console.log('✅ reCAPTCHA already loaded');
      resolve();
      return;
    }

    // Check if script already exists
    if (document.querySelector('#recaptcha-script')) {
      console.log('🔄 reCAPTCHA script already in DOM, waiting...');
      const checkInterval = setInterval(() => {
        if (window.grecaptcha) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      
      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        if (!window.grecaptcha) {
          reject(new Error('reCAPTCHA loading timeout'));
        }
      }, 10000);
      return;
    }

    console.log('📜 Loading reCAPTCHA script...');
    const script = document.createElement('script');
    script.id = 'recaptcha-script';
    script.src = `https://www.google.com/recaptcha/api.js?render=6Le6bGYrAAAAAII50jLq1wekSvQMBMEUVoi9TJSS`;
    script.onload = () => {
      console.log('✅ reCAPTCHA script loaded');
      resolve();
    };
    script.onerror = () => {
      console.error('❌ Failed to load reCAPTCHA script');
      reject(new Error('Failed to load reCAPTCHA'));
    };
    document.head.appendChild(script);
  });
};

const AuthPage: React.FC<AuthPageProps> = ({ onLogin, setCurrentPage }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Password recovery states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetToken, setResetToken] = useState<string>('');
  const [resetEmail, setResetEmail] = useState<string>('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    ageDivision: '',
    experience: 'beginner',
    waiver: false
  });

  const [forgotPasswordData, setForgotPasswordData] = useState<ForgotPasswordFormData>({
    email: ''
  });

  const [resetPasswordData, setResetPasswordData] = useState<ResetPasswordFormData>({
    newPassword: '',
    confirmPassword: ''
  });

  // Check for reset token in URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const email = urlParams.get('email');
    
    if (token && email) {
      setResetToken(token);
      setResetEmail(decodeURIComponent(email));
      setShowResetPassword(true);
      setShowForgotPassword(false);
      setIsLogin(false);
      
      // Verify token validity
      verifyResetToken(token, email);
    }
  }, []);

  // Verify reset token validity
  const verifyResetToken = async (token: string, email: string) => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/auth/verify-reset-token?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
      );
      
      const data = await response.json();
      
      if (!data.success) {
        setMessage(`Error: ${data.error}`);
        setShowResetPassword(false);
        setTimeout(() => {
          setShowForgotPassword(false);
          setIsLogin(true);
          window.history.replaceState({}, document.title, window.location.pathname);
        }, 3000);
      } else {
        setMessage('');
      }
    } catch (error) {
      setMessage('Error: Unable to verify reset token. Please try again.');
      setShowResetPassword(false);
    }
  };

  // Load reCAPTCHA on component mount with enhanced error handling
  useEffect(() => {
    console.log('🔐 Starting CAPTCHA initialization...');
    
    loadRecaptcha()
      .then(() => {
        // Wait a bit for grecaptcha to be fully ready
        setTimeout(() => {
          if (window.grecaptcha) {
            window.grecaptcha.ready(() => {
              console.log('✅ reCAPTCHA ready');
              setRecaptchaLoaded(true);
              setMessage('Security verification ready');
            });
          } else {
            console.error('❌ grecaptcha still not available after load');
            setMessage('Error: Security verification unavailable');
          }
        }, 500);
      })
      .catch((error) => {
        console.error('❌ reCAPTCHA initialization failed:', error);
        setMessage(`Security verification unavailable: ${error.message}`);
        setRecaptchaLoaded(false);
      });
  }, []);

  // Get CAPTCHA token with enhanced error handling
  const getCaptchaToken = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      console.log('🔐 Generating CAPTCHA token...');
      
      if (!window.grecaptcha) {
        console.error('❌ grecaptcha not available');
        reject(new Error('reCAPTCHA not loaded'));
        return;
      }
      
      if (!recaptchaLoaded) {
        console.error('❌ reCAPTCHA not ready');
        reject(new Error('reCAPTCHA not ready'));
        return;
      }

      try {
        window.grecaptcha.ready(() => {
          console.log('🔐 Executing reCAPTCHA...');
          
          const action = showForgotPassword ? 'forgot_password' : 
                        showResetPassword ? 'reset_password' :
                        isLogin ? 'login' : 'register';
          
          window.grecaptcha
            .execute('6Le6bGYrAAAAAII50jLq1wekSvQMBMEUVoi9TJSS', { action })
            .then((token: string) => {
              console.log('✅ CAPTCHA token generated:', token.substring(0, 20) + '...');
              resolve(token);
            })
            .catch((error: any) => {
              console.error('❌ CAPTCHA execution failed:', error);
              reject(new Error(`CAPTCHA execution failed: ${error.message || error}`));
            });
        });
      } catch (error) {
        console.error('❌ CAPTCHA ready callback error:', error);
        reject(new Error(`CAPTCHA error: ${error}`));
      }
    });
  };

  // Enhanced validation function
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isLogin) {
      // Registration validation
      if (!formData.username || formData.username.length < 3) {
        newErrors.username = 'Gamertag must be at least 3 characters';
      } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
        newErrors.username = 'Gamertag can only contain letters, numbers, underscores, and hyphens';
      }

      if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }

      if (!formData.password || formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }

      if (!formData.ageDivision) {
        newErrors.ageDivision = 'Please select your age division';
      }

      if (!formData.waiver) {
        newErrors.waiver = 'You must accept the safety waiver and terms of service to continue';
      }
    } else {
      // Login validation
      if (!formData.username) {
        newErrors.username = 'Username is required';
      }
      if (!formData.password) {
        newErrors.password = 'Password is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle forgot password form submission
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setErrors({});

    // Validate email
    if (!forgotPasswordData.email || !/\S+@\S+\.\S+/.test(forgotPasswordData.email)) {
      setErrors({ email: 'Please enter a valid email address' });
      setLoading(false);
      return;
    }

    try {
      setMessage('Processing request...');
      
      const captchaToken = await getCaptchaToken();
      
      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: forgotPasswordData.email,
          captchaToken
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Success! If an account with this email exists, you will receive a password reset link shortly.');
        setForgotPasswordData({ email: '' });
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Error: Unable to process password reset request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle reset password form submission
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setErrors({});

    // Validate passwords
    const newErrors: Record<string, string> = {};
    
    if (!resetPasswordData.newPassword || resetPasswordData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    }
    
    if (resetPasswordData.newPassword !== resetPasswordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      setMessage('Resetting password...');
      
      const captchaToken = await getCaptchaToken();
      
      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: resetToken,
          email: resetEmail,
          newPassword: resetPasswordData.newPassword,
          captchaToken
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Success! Your password has been reset. You can now log in with your new password.');
        
        // Reset form and redirect to login after delay
        setResetPasswordData({ newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setShowResetPassword(false);
          setShowForgotPassword(false);
          setIsLogin(true);
          setMessage('');
          // Clear URL parameters
          window.history.replaceState({}, document.title, window.location.pathname);
        }, 3000);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Error: Unable to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle main form submission (login/register)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setErrors({});

    // Validation
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    // Check CAPTCHA readiness
    if (!recaptchaLoaded) {
      setMessage('Error: Security verification is loading. Please wait and try again.');
      setLoading(false);
      return;
    }

    setMessage('Getting security token...');
    
    getCaptchaToken()
      .then((captchaToken) => {
        console.log('✅ CAPTCHA token obtained');
        setMessage('Security verified, submitting...');

        const endpoint = isLogin ? 'login' : 'register';
        const url = `${process.env.REACT_APP_API_URL}/auth/${endpoint}`;
        
        // Prepare payload
        const payload = isLogin ? {
          username: formData.username,
          password: formData.password,
          captchaToken
        } : {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          ageDivision: formData.ageDivision,
          experience: formData.experience,
          waiver: formData.waiver,
          captchaToken
        };
        
        console.log('📤 Submitting to:', url);
        
        return fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        });
      })
      .then((response) => {
        console.log('📥 Response received, status:', response.status);
        
        return response.json().then((data) => {
          return { data, status: response.status, ok: response.ok };
        });
      })
      .then(({ data, status, ok }) => {
        console.log('📄 Response data:', data);
        
        if (ok) {
          setMessage('Success!');
          
          // Extract JWT token from response
          const token = data.token;
          
          if (!token) {
            console.error('❌ No JWT token in response');
            setMessage('Authentication successful but no token received. Please try again.');
            setLoading(false);
            return;
          }
          
          console.log('🎉 Authentication successful, processing...');
          
          setTimeout(() => {
            try {
              // Create user data object
              const userData = {
                username: data.user?.username || formData.username,
                email: data.user?.email || formData.email,
                ageDivision: data.user?.ageDivision || formData.ageDivision,
                experience: data.user?.experience || formData.experience,
                waiver: data.user?.waiver || formData.waiver,
                password: '' // Never store password
              };
              
              console.log('📞 Calling onLogin with token...');
              // Pass both userData and JWT token
              onLogin(userData, token);
              console.log('✅ Login process completed');
            } catch (error) {
              console.error('❌ Login callback error:', error);
              setMessage('Authentication successful but navigation failed. Please refresh.');
              setLoading(false);
            }
          }, 500);
        } else {
          console.log('❌ Authentication failed:', status, data);
          
          if (data.field && data.error) {
            setErrors({ [data.field]: data.error });
          } else {
            setMessage(`Error: ${data.error || 'Authentication failed'}`);
          }
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error('❌ Request error:', error);
        setMessage(`Error: ${error.message || 'Network error - please check your connection'}`);
        setLoading(false);
      });
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setMessage('');
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      ageDivision: '',
      experience: 'beginner',
      waiver: false
    });
  };

  const resetToLogin = () => {
    setShowForgotPassword(false);
    setShowResetPassword(false);
    setIsLogin(true);
    setMessage('');
    setErrors({});
    setForgotPasswordData({ email: '' });
    setResetPasswordData({ newPassword: '', confirmPassword: '' });
  };

  return (
    <section className={styles.infoSection}>
      <div className={styles.infoContainer}>
        <div className={styles.infoCard}>
          <h1 className={styles.authTitle}>
            {showForgotPassword ? 'PASSWORD RECOVERY' : 
             showResetPassword ? 'RESET PASSWORD' :
             isLogin ? 'ACCESS' : 'REGISTRATION'}
          </h1>
          <p className={styles.authSubtitle}>
            {showForgotPassword ? 'Recover Your Account' :
             showResetPassword ? 'Create New Password' :
             isLogin ? 'Welcome Back, User' : 'Hello, User'}
          </p>

          {/* Mode Toggle - Only show if not in password recovery modes */}
          {!showForgotPassword && !showResetPassword && (
            <div className={styles.modeToggle}>
              <button
                type="button"
                className={`${styles.toggleButton} ${isLogin ? styles.toggleActive : ''}`}
                onClick={() => {
                  if (!isLogin) toggleMode();
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`${styles.toggleButton} ${!isLogin ? styles.toggleActive : ''}`}
                onClick={() => {
                  if (isLogin) toggleMode();
                }}
              >
                Register
              </button>
            </div>
          )}

          {/* Status Messages */}
          {message && (
            <div className={`${styles.errorAlert} ${message.includes('Success') ? styles.successAlert : ''}`}>
              <div className={styles.errorTitle}>
                {message.includes('Error') ? 'Error' : message.includes('Success') ? 'Success!' : 'Status'}
              </div>
              <div className={styles.errorMessage}>{message}</div>
            </div>
          )}

          {/* Forgot Password Form */}
          {showForgotPassword && (
            <form onSubmit={handleForgotPasswordSubmit} className={styles.formContainer}>
              <div className={styles.formGroup}>
                <label htmlFor="resetEmail" className={styles.formLabel}>Email Address</label>
                <input
                  id="resetEmail"
                  type="email"
                  value={forgotPasswordData.email}
                  onChange={(e) => setForgotPasswordData(prev => ({ ...prev, email: e.target.value }))}
                  className={`${styles.formInput} ${errors.email ? styles.formInputError : ''}`}
                  required
                  placeholder="Enter your email address"
                  disabled={loading}
                />
                {errors.email && <div className={styles.fieldError}>{errors.email}</div>}
              </div>

              <button
                type="submit"
                disabled={loading || !recaptchaLoaded}
                className={`${styles.ctaButton} ${styles.ctaOrange}`}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <div className={styles.formFooter}>
                <button
                  type="button"
                  onClick={resetToLogin}
                  className={styles.linkButton}
                >
                  ← Back to Login
                </button>
              </div>
            </form>
          )}

          {/* Reset Password Form */}
          {showResetPassword && (
            <form onSubmit={handleResetPasswordSubmit} className={styles.formContainer}>
              <div className={styles.formGroup}>
                <label htmlFor="newPassword" className={styles.formLabel}>New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  value={resetPasswordData.newPassword}
                  onChange={(e) => setResetPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                  className={`${styles.formInput} ${errors.newPassword ? styles.formInputError : ''}`}
                  required
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  disabled={loading}
                />
                {errors.newPassword && <div className={styles.fieldError}>{errors.newPassword}</div>}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="confirmNewPassword" className={styles.formLabel}>Confirm New Password</label>
                <input
                  id="confirmNewPassword"
                  type="password"
                  value={resetPasswordData.confirmPassword}
                  onChange={(e) => setResetPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className={`${styles.formInput} ${errors.confirmPassword ? styles.formInputError : ''}`}
                  required
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  disabled={loading}
                />
                {errors.confirmPassword && <div className={styles.fieldError}>{errors.confirmPassword}</div>}
              </div>

              <button
                type="submit"
                disabled={loading || !recaptchaLoaded}
                className={`${styles.ctaButton} ${styles.ctaOrange}`}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <div className={styles.formFooter}>
                <p style={{ color: '#666', fontSize: '14px', marginTop: '10px', textAlign: 'center' }}>
                  Resetting password for: <strong>{resetEmail}</strong>
                </p>
              </div>
            </form>
          )}

          {/* Normal Login/Register Form */}
          {!showForgotPassword && !showResetPassword && (
            <form onSubmit={handleSubmit} className={styles.formContainer}>
              {/* Honeypot fields */}
              <div className={styles.honeypot}>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  style={{ display: 'none' }}
                />
              </div>

              {/* Username */}
              <div className={styles.formGroup}>
                <label htmlFor="username" className={styles.formLabel}>
                  {isLogin ? 'Username' : 'Gamertag'}
                </label>
                <input
                  id="username"
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  className={`${styles.formInput} ${errors.username ? styles.formInputError : ''}`}
                  required
                  placeholder={isLogin ? 'Enter your username' : 'Choose your battle name'}
                  autoComplete="username"
                  disabled={loading}
                />
                {errors.username && <div className={styles.fieldError}>{errors.username}</div>}
              </div>

              {/* Registration Fields */}
              {!isLogin && (
                <>
                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.formLabel}>Email Address</label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className={`${styles.formInput} ${errors.email ? styles.formInputError : ''}`}
                      required
                      placeholder="Enter your email address"
                      autoComplete="email"
                      disabled={loading}
                    />
                    {errors.email && <div className={styles.fieldError}>{errors.email}</div>}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="ageDivision" className={styles.formLabel}>Age Division</label>
                    <select
                      id="ageDivision"
                      value={formData.ageDivision}
                      onChange={(e) => setFormData(prev => ({ ...prev, ageDivision: e.target.value }))}
                      className={`${styles.formInput} ${errors.ageDivision ? styles.formInputError : ''}`}
                      required
                      disabled={loading}
                    >
                      <option value="">Select your division</option>
                      <option value="recruit">Recruit (Ages 7-9)</option>
                      <option value="cadet">Cadet (Ages 10-12)</option>
                      <option value="acolyte">Acolyte (Ages 13-17)</option>
                      <option value="commander">Commander (18+)</option>
                    </select>
                    {errors.ageDivision && <div className={styles.fieldError}>{errors.ageDivision}</div>}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="experience" className={styles.formLabel}>Experience Level</label>
                    <select
                      id="experience"
                      value={formData.experience}
                      onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                      className={styles.formInput}
                      disabled={loading}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                </>
              )}

              {/* Password */}
              <div className={styles.formGroup}>
                <label htmlFor="password" className={styles.formLabel}>Password</label>
                <input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className={`${styles.formInput} ${errors.password ? styles.formInputError : ''}`}
                  required
                  placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  disabled={loading}
                />
                {errors.password && <div className={styles.fieldError}>{errors.password}</div>}
              </div>

              {/* Confirm Password */}
              {!isLogin && (
                <div className={styles.formGroup}>
                  <label htmlFor="confirmPassword" className={styles.formLabel}>Confirm Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className={`${styles.formInput} ${errors.confirmPassword ? styles.formInputError : ''}`}
                    required
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    disabled={loading}
                  />
                  {errors.confirmPassword && <div className={styles.fieldError}>{errors.confirmPassword}</div>}
                </div>
              )}

              {/* Waiver */}
              {!isLogin && (
                <div className={`${styles.waiverGroup} ${errors.waiver ? styles.waiverGroupError : ''}`}>
                  <input
                    type="checkbox"
                    id="waiver"
                    checked={formData.waiver}
                    onChange={(e) => setFormData(prev => ({ ...prev, waiver: e.target.checked }))}
                    required
                    disabled={loading}
                  />
                  <label htmlFor="waiver" className={styles.waiverLabel}>
                    I acknowledge that I have read and agree to the{' '}
                    <button
                      type="button"
                      className={styles.waiverLink}
                      onClick={() => setCurrentPage('safety-waiver-terms')}
                    >
                      Safety Waiver & Terms of Service
                    </button>
                    . I understand the risks involved in robot programming activities.
                  </label>
                  {errors.waiver && <div className={styles.fieldError}>{errors.waiver}</div>}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !recaptchaLoaded}
                className={`${styles.ctaButton} ${styles.ctaOrange}`}
              >
                {loading ? (
                  <span className={styles.loadingText}>
                    <span className={styles.spinner}></span>
                    Processing...
                  </span>
                ) : !recaptchaLoaded ? (
                  'Loading Security...'
                ) : (
                  isLogin ? 'ENTER ARENA' : 'PLAY'
                )}
              </button>

              {/* Forgot Password Link - Only show on login form */}
              {isLogin && (
                <div className={styles.formFooter}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(true);
                      setMessage('');
                      setErrors({});
                    }}
                    className={styles.linkButton}
                  >
                    Forgot your password?
                  </button>
                </div>
              )}
            </form>
          )}

          {/* CAPTCHA Status */}
          {!showForgotPassword && !showResetPassword && (
            <div className={styles.captchaNotice}>
              <div className={styles.captchaIcon}>🔐</div>
              <div className={styles.captchaText}>
                Security Status: {recaptchaLoaded ? '✅ Ready' : '⏳ Loading...'}
                <br />
                This site is protected by reCAPTCHA and the Google{' '}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and{' '}
                <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> apply.
              </div>
            </div>
          )}

          {/* Mode Switch */}
          {!isLogin && !showForgotPassword && !showResetPassword && (
            <div className={styles.loginPrompt}>
              <span className={styles.loginText}>Already have an account?</span>
              <button
                type="button"
                className={styles.loginLink}
                onClick={toggleMode}
              >
                Login here
              </button>
            </div>
          )}

          {/* Back Button */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button 
              type="button"
              onClick={() => setCurrentPage('landing')}
              className={styles.backToLanding}
            >
              ← Back to Landing
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// TypeScript declaration for reCAPTCHA
declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

export default AuthPage;
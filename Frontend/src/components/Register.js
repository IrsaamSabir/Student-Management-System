import React, { useReducer } from 'react';
import './Register.css';

// Initial state
const initialState = {
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  showPassword: false,
  showConfirmPassword: false,
  errors: {},
  success: '',
  isLoading: false,
};

// Reducer
const reducer = (state, action) => {
  switch (action.type) {
    case 'FIELD':
      return {
        ...state,
        [action.field]: action.value,
        errors: { ...state.errors, [action.field]: '' },
        success: '',
      };
    case 'TOGGLE_PASSWORD':
      return {
        ...state,
        [action.field]: !state[action.field],
      };
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors,
        success: '',
      };
    case 'SET_SUCCESS':
      return {
        ...state,
        success: action.success,
        errors: {},
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.value,
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
};

export default function Register() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const validateForm = () => {
    const errors = {};
    if (!state.username.trim()) errors.username = 'Username is required';
    else if (state.username.length < 3) errors.username = 'Username must be at least 3 characters';
    
    if (!state.email.trim()) errors.email = 'Email is required';
    else if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(state.email))
      errors.email = 'Please enter a valid email address';
    
    if (!state.password.trim()) errors.password = 'Password is required';
    else if (state.password.length < 8)
      errors.password = 'Password must be at least 8 characters';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(state.password))
      errors.password = 'Password must contain uppercase, lowercase, and number';
    
    if (!state.confirmPassword.trim())
      errors.confirmPassword = 'Please confirm your password';
    else if (state.password !== state.confirmPassword)
      errors.confirmPassword = 'Passwords do not match';
    
    return errors;
  };

  const handleRegister = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_ERRORS', errors });
      return;
    }

    dispatch({ type: 'SET_LOADING', value: true });

    try {
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: state.username.trim(),
          email: state.email.trim(),
          password: state.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({
          type: 'SET_SUCCESS',
          success: 'Account created successfully! Redirecting to login...',
        });
        setTimeout(() => window.location.href = '/', 2000);
      } else {
        dispatch({
          type: 'SET_ERRORS',
          errors: { general: data.error || 'Registration failed. Please try again.' },
        });
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERRORS',
        errors: { general: 'Unable to connect to server. Please try again later.' },
      });
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !state.isLoading) {
      handleRegister();
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, text: '', color: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
      { strength: 0, text: '', color: '' },
      { strength: 1, text: 'Very Weak', color: '#ef4444' },
      { strength: 2, text: 'Weak', color: '#f97316' },
      { strength: 3, text: 'Fair', color: '#eab308' },
      { strength: 4, text: 'Good', color: '#3b82f6' },
      { strength: 5, text: 'Strong', color: '#10b981' }
    ];

    return levels[score];
  };

  const passwordStrength = getPasswordStrength(state.password);

  return (
    <div className="register-container">
      <div className="register-wrapper">
        {/* Header */}
        <div className="register-header">
          <div className="register-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <h1 className="register-title">Create Account</h1>
          <p className="register-subtitle">Join us today and get started</p>
        </div>

        {/* Form Card */}
        <div className="register-card">
          <div className="register-form">
            
            {/* Username Field */}
            <div className="form-group">
              <label className="form-label">Username</label>
              <div className="input-container">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <input
                  type="text"
                  value={state.username}
                  onChange={(e) => dispatch({ type: 'FIELD', field: 'username', value: e.target.value })}
                  onKeyDown={handleKeyDown}
                  className={`form-input ${state.errors.username ? 'error' : ''}`}
                  placeholder="Enter your username"
                />
              </div>
              {state.errors.username && (
                <div className="error-message">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span>{state.errors.username}</span>
                </div>
              )}
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-container">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                <input
                  type="email"
                  value={state.email}
                  onChange={(e) => dispatch({ type: 'FIELD', field: 'email', value: e.target.value })}
                  onKeyDown={handleKeyDown}
                  className={`form-input ${state.errors.email ? 'error' : ''}`}
                  placeholder="Enter your email"
                />
              </div>
              {state.errors.email && (
                <div className="error-message">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span>{state.errors.email}</span>
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-container">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <circle cx="12" cy="16" r="1"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <input
                  type={state.showPassword ? 'text' : 'password'}
                  value={state.password}
                  onChange={(e) => dispatch({ type: 'FIELD', field: 'password', value: e.target.value })}
                  onKeyDown={handleKeyDown}
                  className={`form-input ${state.errors.password ? 'error' : ''}`}
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_PASSWORD', field: 'showPassword' })}
                  className="password-toggle"
                >
                  {state.showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
              
              {/* Password Strength Indicator */}
              {state.password && (
                <div className="password-strength">
                  <div className="strength-info">
                    <span className="strength-label">Password strength</span>
                    <span className="strength-text" style={{ color: passwordStrength.color }}>
                      {passwordStrength.text}
                    </span>
                  </div>
                  <div className="strength-bar">
                    <div 
                      className="strength-fill"
                      style={{ 
                        width: `${(passwordStrength.strength / 5) * 100}%`,
                        backgroundColor: passwordStrength.color 
                      }}
                    />
                  </div>
                </div>
              )}
              
              {state.errors.password && (
                <div className="error-message">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span>{state.errors.password}</span>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-container">
                <div className="input-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <circle cx="12" cy="16" r="1"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <input
                  type={state.showConfirmPassword ? 'text' : 'password'}
                  value={state.confirmPassword}
                  onChange={(e) => dispatch({ type: 'FIELD', field: 'confirmPassword', value: e.target.value })}
                  onKeyDown={handleKeyDown}
                  className={`form-input ${state.errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_PASSWORD', field: 'showConfirmPassword' })}
                  className="password-toggle"
                >
                  {state.showConfirmPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
              {state.errors.confirmPassword && (
                <div className="error-message">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="15" y1="9" x2="9" y2="15"/>
                    <line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <span>{state.errors.confirmPassword}</span>
                </div>
              )}
            </div>

            {/* General Error */}
            {state.errors.general && (
              <div className="alert alert-error">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                <span>{state.errors.general}</span>
              </div>
            )}

            {/* Success Message */}
            {state.success && (
              <div className="alert alert-success">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22,4 12,14.01 9,11.01"/>
                </svg>
                <span>{state.success}</span>
              </div>
            )}

            {/* Register Button */}
            <button
              type="button"
              onClick={handleRegister}
              disabled={state.isLoading}
              className={`register-button ${state.isLoading ? 'loading' : ''}`}
            >
              {state.isLoading ? (
                <>
                  <div className="spinner"></div>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </div>

          {/* Login Link */}
          <div className="register-footer">
            <p className="login-text">
              Already have an account?{' '}
              <button
                onClick={() => window.location.href = '/'}
                className="login-link"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="register-terms">
          <p>By creating an account, you agree to our Terms of Service and Privacy Policy</p>
        </div>
      </div>
    </div>
  );
}
import React, { useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css'; // We'll create this CSS file

// Initial form state
const initialState = {
  username: '',
  password: '',
  showPassword: false,
  loading: false,
  errors: {},
};

// Reducer for form state and validation
const reducer = (state, action) => {
  switch (action.type) {
    case 'FIELD':
      return {
        ...state,
        [action.field]: action.value,
        errors: { ...state.errors, [action.field]: '' },
      };
    case 'TOGGLE_PASSWORD':
      return {
        ...state,
        showPassword: !state.showPassword,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.loading,
      };
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors,
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
};

export default function Login() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};
    if (!state.username.trim()) errors.username = 'Username is required';
    if (!state.password.trim()) errors.password = 'Password is required';
    if (state.password.length < 6) errors.password = 'Password must be at least 6 characters';
    return errors;
  };

  const handleLogin = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_ERRORS', errors });
      return;
    }

    dispatch({ type: 'SET_LOADING', loading: true });

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: state.username, password: state.password }),
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({ type: 'RESET' });
        navigate('/dashboard');
      } else {
        dispatch({
          type: 'SET_ERRORS',
          errors: { general: data.error || 'Login failed' },
        });
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERRORS',
        errors: { general: 'Server error. Please try again later.' },
      });
    } finally {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !state.loading) {
      handleLogin();
    }
  };

  const handleSocialLogin = (provider) => {
    console.log(`Login with ${provider}`);
    // Implement your social login logic here
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Main Card */}
        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <div className="login-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
            <h1 className="login-title">Mini Jira Board</h1>
            <p className="login-subtitle">Student Task Management</p>
          </div>

          <div className="login-body">
            {/* Social Login */}
            <div className="social-login">
              <button 
                className="social-btn" 
                onClick={() => handleSocialLogin('Google')}
                disabled={state.loading}
              >
                <svg className="google-icon" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              <div className="divider">
                <span>or continue with email</span>
              </div>
            </div>

            {/* Error Alert */}
            {state.errors.general && (
              <div className="error-alert">
                <svg className="error-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="error-text">{state.errors.general}</p>
                </div>
              </div>
            )}

            {/* Login Form */}
            <div className="login-form" onKeyPress={handleKeyPress}>
              {/* Username Field */}
              <div className="form-group">
                <label htmlFor="username" className="form-label">
                  Username or Email
                </label>
                <div className="input-group">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                  <input
                    id="username"
                    type="text"
                    className={`form-input ${state.errors.username ? 'error' : ''}`}
                    value={state.username}
                    onChange={(e) => dispatch({ type: 'FIELD', field: 'username', value: e.target.value })}
                    disabled={state.loading}
                    placeholder="Enter your username or email"
                  />
                </div>
                {state.errors.username && (
                  <p className="error-message">{state.errors.username}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="input-group">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18,8h-1V6c0-2.76-2.24-5-5-5S7,3.24,7,6v2H6c-1.1,0-2,0.9-2,2v10c0,1.1,0.9,2,2,2h12c1.1,0,2-0.9,2-2V10 C20,8.9,19.1,8,18,8z M12,17c-1.1,0-2-0.9-2-2s0.9-2,2-2s2,0.9,2,2S13.1,17,12,17z M15.1,8H8.9V6c0-1.71,1.39-3.1,3.1-3.1 s3.1,1.39,3.1,3.1V8z"/>
                  </svg>
                  <input
                    id="password"
                    type={state.showPassword ? 'text' : 'password'}
                    className={`form-input ${state.errors.password ? 'error' : ''}`}
                    value={state.password}
                    onChange={(e) => dispatch({ type: 'FIELD', field: 'password', value: e.target.value })}
                    disabled={state.loading}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => dispatch({ type: 'TOGGLE_PASSWORD' })}
                    disabled={state.loading}
                  >
                    {state.showPassword ? (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                      </svg>
                    )}
                  </button>
                </div>
                {state.errors.password && (
                  <p className="error-message">{state.errors.password}</p>
                )}
              </div>

              {/* Forgot Password */}
              <div className="forgot-password">
                <button type="button" className="forgot-link">
                  Forgot your password?
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="button"
                className="login-btn"
                onClick={handleLogin}
                disabled={state.loading}
              >
                {state.loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>

            {/* Sign Up Link */}
            <div className="signup-link">
              <p>
                Don't have an account?{' '}
                <button
                  className="signup-btn"
                  onClick={() => navigate('/register')}
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="footer">
          <p className="footer-text">© 2024 Your Company. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
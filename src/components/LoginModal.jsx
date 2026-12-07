import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Mail, Lock, CheckCircle2, Info } from 'lucide-react';

export default function LoginModal({
  isOpen,
  onClose,
  onSwitchToSignup,
  onDemoLoginSuccess,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address (e.g., reader@example.com).';
    }

    if (!password) {
      next.password = 'Please enter your password.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const displayName = email.trim().split('@')[0];
    setSuccessMsg(
      `Demo login successful! Welcome back, ${displayName}. (Frontend demonstration only — no real account session or password was saved.)`
    );
    // Never store password anywhere
    setPassword('');
    onDemoLoginSuccess({
      name: displayName,
      email: email.trim(),
      rememberMe,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--auth"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close login dialog"
        >
          <X size={20} />
        </button>

        <div className="auth-modal__header">
          <span className="auth-badge">Frontend Demo</span>
          <h2 id="login-modal-title">Welcome back to BOOKVERSE</h2>
          <p>Sign in to preview your personalized reading space.</p>
        </div>

        <div className="auth-demo-notice">
          <Info size={16} aria-hidden="true" />
          <span>
            This login is a frontend demonstration only. No backend is connected and passwords are never stored.
          </span>
        </div>

        {successMsg ? (
          <div className="auth-success">
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <strong>Demo Session Active</strong>
              <p>{successMsg}</p>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => {
                setSuccessMsg('');
                onClose();
              }}
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email Address</label>
              <div className={`input-group ${errors.email ? 'has-error' : ''}`}>
                <Mail size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div className={`input-group ${errors.password ? 'has-error' : ''}`}>
                <Lock size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter at least 6 characters"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-group__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-row-between">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me (demo display name only)</span>
              </label>
            </div>

            <button type="submit" className="btn btn--primary btn--full btn--lg">
              Log In (Demo)
            </button>
          </form>
        )}

        <div className="auth-modal__footer">
          <span>New to BOOKVERSE?</span>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => {
              setErrors({});
              setSuccessMsg('');
              onSwitchToSignup();
            }}
          >
            Create a demo profile
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import {
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  CheckCircle2,
  Info,
} from 'lucide-react';

export default function SignupModal({
  isOpen,
  onClose,
  onSwitchToLogin,
  onDemoSignupSuccess,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
    if (!fullName.trim()) {
      next.fullName = 'Please enter your full name.';
    } else if (fullName.trim().length < 2) {
      next.fullName = 'Name must be at least 2 characters.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Please create a password.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSuccessMsg(
      `Demo signup validated for ${fullName.trim()}! No real account was created, and no password was stored.`
    );
    // Clear password fields immediately; never store passwords anywhere
    setPassword('');
    setConfirmPassword('');
    onDemoSignupSuccess({
      name: fullName.trim(),
      email: email.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-modal-title"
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
          aria-label="Close sign up dialog"
        >
          <X size={20} />
        </button>

        <div className="auth-modal__header">
          <span className="auth-badge">Frontend Demo</span>
          <h2 id="signup-modal-title">Join BOOKVERSE</h2>
          <p>Try the interactive sign up preview for your reading journey.</p>
        </div>

        <div className="auth-demo-notice">
          <Info size={16} aria-hidden="true" />
          <span>
            Frontend demonstration only: submitting does not create a real account or store passwords in localStorage.
          </span>
        </div>

        {successMsg ? (
          <div className="auth-success">
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <strong>Demo Profile Preview Ready</strong>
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
              Start Reading
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="signup-name">Full Name</label>
              <div className={`input-group ${errors.fullName ? 'has-error' : ''}`}>
                <User size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="signup-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
                  placeholder="Alex Mercer"
                  autoComplete="name"
                  required
                />
              </div>
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="signup-email">Email Address</label>
              <div className={`input-group ${errors.email ? 'has-error' : ''}`}>
                <Mail size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="signup-email"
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
              <label htmlFor="signup-password">Password</label>
              <div className={`input-group ${errors.password ? 'has-error' : ''}`}>
                <Lock size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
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

            <div className="form-field">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <div className={`input-group ${errors.confirmPassword ? 'has-error' : ''}`}>
                <Lock size={17} className="input-group__icon" aria-hidden="true" />
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                    }
                  }}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="input-group__toggle"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>

            <button type="submit" className="btn btn--primary btn--full btn--lg">
              Sign Up (Demo)
            </button>
          </form>
        )}

        <div className="auth-modal__footer">
          <span>Already have a demo profile?</span>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => {
              setErrors({});
              setSuccessMsg('');
              onSwitchToLogin();
            }}
          >
            Log in
          </button>
        </div>
      </div>
    </div>
  );
}

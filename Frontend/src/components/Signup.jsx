import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, Trees, ArrowLeft, User,
  CheckCircle, AlertCircle, Compass, Sparkles, Shield,
} from 'lucide-react';

// ─── Google Icon ─────────────────────────────────────────────
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

// ─── Floating Label Input ────────────────────────────────────
const FloatingInput = ({
  id, label, type = 'text', value, onChange, required, icon: Icon,
  rightElement, error, hint, autoComplete,
}) => {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const isActive = focused || hasValue;

  return (
    <div className="relative group">
      {/* Glow halo */}
      <div
        className={`absolute -inset-0.5 rounded-2xl transition-all duration-400 ${
          error ? 'opacity-100' : focused ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
        }`}
        style={{
          background: error
            ? 'linear-gradient(135deg, rgba(244,63,94,0.3), rgba(244,63,94,0.15))'
            : 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(14,165,233,0.15))',
        }}
      />

      <div
        className={`relative rounded-2xl transition-all duration-300 ${
          error
            ? 'border border-rose-500/50 bg-rose-500/8'
            : focused
            ? 'border border-emerald-400/50 bg-white/12'
            : 'border border-white/12 bg-white/7 hover:border-white/22 hover:bg-white/10'
        }`}
        style={{ backdropFilter: 'blur(12px)' }}
      >
        {/* Icon */}
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
            <motion.div
              animate={{
                color: error ? '#f43f5e' : focused ? '#10b981' : 'rgba(255,255,255,0.4)',
                scale: focused ? 1.1 : 1,
              }}
              transition={{ duration: 0.2 }}
            >
              <Icon size={18} />
            </motion.div>
          </div>
        )}

        {/* Floating label */}
        <motion.label
          htmlFor={id}
          animate={{
            top: isActive ? '8px' : '50%',
            translateY: isActive ? '0%' : '-50%',
            fontSize: isActive ? '10px' : '14px',
            color: error ? '#f43f5e' : focused ? '#10b981' : 'rgba(255,255,255,0.45)',
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute left-11 z-10 font-medium pointer-events-none uppercase tracking-wider"
          style={{ position: 'absolute' }}
        >
          {label}
        </motion.label>

        <input
          id={id}
          type={type}
          name={id}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full pl-11 pr-12 pt-6 pb-2 bg-transparent text-white text-sm focus:outline-none"
        />

        {rightElement && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
            {rightElement}
          </div>
        )}
      </div>

      {/* Hint or Error */}
      <AnimatePresence>
        {(error || hint) && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-center gap-1 mt-1.5 ml-2 text-xs ${
              error ? 'text-rose-400' : 'text-white/35'
            }`}
          >
            {error ? <AlertCircle size={11} /> : null}
            {error || hint}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Password Strength Bar ───────────────────────────────────
const PasswordStrength = ({ password }) => {
  const getStrength = (pwd) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getStrength(password);
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#f43f5e', '#f97316', '#eab308', '#10b981'];

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="mt-2 ml-1"
    >
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="h-1 flex-1 rounded-full overflow-hidden bg-white/10"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i <= strength ? 1 : 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="h-full origin-left rounded-full"
              style={{ background: i <= strength ? colors[strength] : 'transparent' }}
            />
          </motion.div>
        ))}
      </div>
      {strength > 0 && (
        <p className="text-xs" style={{ color: colors[strength] }}>
          {labels[strength]} password
        </p>
      )}
    </motion.div>
  );
};

// ─── Background Decoration ───────────────────────────────────
const BackgroundOrbs = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <motion.div
      animate={{ x: [0, -30, 0], y: [0, 25, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-40 -right-32 w-96 h-96 rounded-full opacity-20"
      style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 65%)' }}
    />
    <motion.div
      animate={{ x: [0, 25, 0], y: [0, -30, 0], scale: [1.1, 1, 1.1] }}
      transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      className="absolute -bottom-40 -left-32 w-96 h-96 rounded-full opacity-20"
      style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 65%)' }}
    />
    <motion.div
      animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      className="absolute top-1/3 left-1/2 w-72 h-72 rounded-full opacity-10"
      style={{ background: 'radial-gradient(circle, #0ea5e9 0%, transparent 65%)' }}
    />
    <div
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }}
    />
  </div>
);

const Particles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full"
        style={{
          right: `${8 + i * 11}%`,
          bottom: '-4px',
          background: i % 3 === 0 ? '#8b5cf6' : i % 3 === 1 ? '#10b981' : '#0ea5e9',
        }}
        animate={{ y: [0, -600], opacity: [0, 0.5, 0] }}
        transition={{ duration: 7 + i, delay: i * 0.9, repeat: Infinity, ease: 'easeOut' }}
      />
    ))}
  </div>
);

// ─── Success Overlay ─────────────────────────────────────────
const SuccessOverlay = ({ message }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl"
    style={{ background: 'rgba(4, 47, 31, 0.96)', backdropFilter: 'blur(20px)' }}
  >
    <motion.div
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.1 }}
    >
      <motion.div
        animate={{ boxShadow: ['0 0 0px rgba(16,185,129,0.5)', '0 0 50px rgba(16,185,129,0.4)', '0 0 0px rgba(16,185,129,0.5)'] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4"
      >
        <CheckCircle className="w-10 h-10 text-emerald-400" />
      </motion.div>
    </motion.div>
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="text-white font-semibold text-lg"
      style={{ fontFamily: 'var(--font-heading, Outfit, sans-serif)' }}
    >
      {message}
    </motion.p>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="text-emerald-400/60 text-sm mt-1"
    >
      Redirecting to login…
    </motion.p>
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════
// MAIN SIGNUP COMPONENT
// ═══════════════════════════════════════════════════════════════
const Signup = () => {
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [shake, setShake] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError('Please accept the Terms of Service to continue.');
      triggerShake();
      return;
    }
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message || 'Account created successfully!');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.message || 'Failed to create account');
        triggerShake();
      }
    } catch {
      setError('Failed to connect to the server');
      triggerShake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ googleToken: credentialResponse.credential }),
      });
      const data = await response.json();
      if (response.ok) {
        setSuccess(data.message || 'Google Signup successful!');
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        setError(data.message || 'Google Signup failed');
        triggerShake();
      }
    } catch {
      setError('Failed to connect to the server');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #1e1b4b 0%, #0c4a6e 30%, #064e3b 65%, #042f1f 100%)',
      }}
    >
      <BackgroundOrbs />
      <Particles />

      {/* Back to Home */}
      <Link to="/" className="absolute top-6 left-6 z-20">
        <motion.div
          whileHover={{ x: -3 }}
          className="flex items-center gap-2 text-white/60 hover:text-white transition-colors duration-300 text-sm font-medium"
        >
          <ArrowLeft size={18} />
          <span>Back to Home</span>
        </motion.div>
      </Link>

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={
          shake
            ? { x: [-8, 8, -8, 8, 0], opacity: 1, scale: 1, y: 0 }
            : { opacity: 1, y: 0, scale: 1, x: 0 }
        }
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative w-full max-w-md z-10"
      >
        <AnimatePresence>
          {success && <SuccessOverlay message={success} />}
        </AnimatePresence>

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <motion.div
              animate={{ rotate: [0, -8, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Trees className="w-10 h-10 text-emerald-400" />
            </motion.div>
            <span
              className="text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-heading, Outfit, sans-serif)' }}
            >
              Jharkhand Explorer
            </span>
          </div>
          <h1
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: 'var(--font-heading, Outfit, sans-serif)' }}
          >
            Join Us Today
          </h1>
          <p className="text-white/50 text-sm">Create your account and start exploring</p>
        </motion.div>

        {/* Card */}
        <div
          className="relative rounded-3xl p-8 shadow-2xl"
          style={{
            background: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.11)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.09)',
          }}
        >
          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="flex items-center gap-2 p-3 rounded-xl text-sm text-rose-300"
                style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)' }}
              >
                <AlertCircle size={16} className="flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.form
            onSubmit={handleSubmit}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {/* Full Name */}
            <motion.div variants={itemVariants}>
              <FloatingInput
                id="fullName"
                label="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                required
                icon={User}
                autoComplete="name"
              />
            </motion.div>

            {/* Email */}
            <motion.div variants={itemVariants}>
              <FloatingInput
                id="email"
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                icon={Mail}
                autoComplete="email"
              />
            </motion.div>

            {/* Password with strength */}
            <motion.div variants={itemVariants}>
              <FloatingInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                required
                icon={Lock}
                autoComplete="new-password"
                rightElement={
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-white/40 hover:text-white/80 transition-colors duration-200"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={showPassword ? 'off' : 'on'}
                        initial={{ opacity: 0, rotate: -15 }}
                        animate={{ opacity: 1, rotate: 0 }}
                        exit={{ opacity: 0, rotate: 15 }}
                        transition={{ duration: 0.2 }}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </motion.div>
                    </AnimatePresence>
                  </motion.button>
                }
              />
              <PasswordStrength password={formData.password} />
            </motion.div>

            {/* Terms */}
            <motion.div variants={itemVariants}>
              <label className="flex items-start gap-3 cursor-pointer group">
                <div
                  onClick={() => setTermsAccepted(!termsAccepted)}
                  className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border transition-all duration-250 flex items-center justify-center cursor-pointer ${
                    termsAccepted
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-white/25 bg-white/5 hover:border-white/40'
                  }`}
                >
                  <AnimatePresence>
                    {termsAccepted && (
                      <motion.svg
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        viewBox="0 0 12 10"
                        className="w-3 h-3 text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="1 5 4.5 8.5 11 1" />
                      </motion.svg>
                    )}
                  </AnimatePresence>
                </div>
                <span className="text-xs text-white/50 leading-relaxed group-hover:text-white/70 transition-colors">
                  I agree to the{' '}
                  <a href="#" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 decoration-emerald-400/40">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 decoration-emerald-400/40">
                    Privacy Policy
                  </a>
                </span>
              </label>
            </motion.div>

            {/* Submit button */}
            <motion.div variants={itemVariants}>
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={!isLoading ? { scale: 1.02 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                className="relative w-full py-4 px-6 rounded-2xl text-white font-semibold text-base overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                style={{
                  background: isLoading
                    ? 'rgba(16,185,129,0.45)'
                    : 'linear-gradient(135deg, #7c3aed, #0d9488)',
                  boxShadow: isLoading ? 'none' : '0 8px 30px rgba(124,58,237,0.3)',
                }}
              >
                {!isLoading && (
                  <motion.div
                    className="absolute inset-0 -skew-x-12"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
                    }}
                    animate={{ x: ['-150%', '250%'] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Creating Account…
                    </>
                  ) : (
                    <>
                      <Compass size={18} />
                      Create Account
                    </>
                  )}
                </span>
              </motion.button>
            </motion.div>

            {/* Divider */}
            <motion.div variants={itemVariants} className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/35 font-medium uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </motion.div>

            {/* Google */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex justify-center rounded-2xl overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.95)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }}
            >
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google Authentication Failed')}
                theme="outline"
                size="large"
                text="continue_with"
              />
            </motion.div>

            {/* Sign in link */}
            <motion.div variants={itemVariants} className="text-center pt-2">
              <span className="text-white/40 text-sm">Already have an account? </span>
              <Link
                to="/login"
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors duration-200 underline underline-offset-2 decoration-emerald-400/40"
              >
                Sign In →
              </Link>
            </motion.div>
          </motion.form>
        </div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex items-center justify-center gap-2 mt-5 text-white/25 text-xs"
        >
          <Shield size={12} className="text-emerald-400/50" />
          <span>Secure & encrypted</span>
          <span className="mx-1">•</span>
          <Sparkles size={12} className="text-violet-400/50" />
          <span>Join thousands of explorers</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Signup;
import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, Trees, ArrowLeft,
  CheckCircle, AlertCircle, Compass, Sparkles,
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
  rightElement, error, autoComplete,
}) => {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const isActive = focused || hasValue;

  return (
    <div className="relative group">
      {/* Glow ring on focus */}
      <div
        className={`absolute -inset-0.5 rounded-2xl transition-all duration-400 ${
          error
            ? 'bg-rose-500/30 opacity-100'
            : focused
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-50'
        }`}
        style={
          focused && !error
            ? {
                background:
                  'linear-gradient(135deg, rgba(16,185,129,0.3), rgba(14,165,233,0.2))',
              }
            : {}
        }
      />

      {/* Input wrapper */}
      <div
        className={`relative rounded-2xl transition-all duration-300 ${
          error
            ? 'border border-rose-500/60 bg-rose-500/10'
            : focused
            ? 'border border-emerald-400/60 bg-white/12'
            : 'border border-white/15 bg-white/8 hover:border-white/25 hover:bg-white/10'
        }`}
        style={{ backdropFilter: 'blur(12px)' }}
      >
        {/* Icon */}
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
            <motion.div
              animate={{
                color: error ? '#f43f5e' : focused ? '#10b981' : 'rgba(255,255,255,0.45)',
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
            color: error
              ? '#f43f5e'
              : focused
              ? '#10b981'
              : 'rgba(255,255,255,0.5)',
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute left-11 z-10 font-medium pointer-events-none origin-left uppercase tracking-wider"
          style={{ position: 'absolute' }}
        >
          {label}
        </motion.label>

        {/* Input */}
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

        {/* Right element (eye toggle etc.) */}
        {rightElement && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
            {rightElement}
          </div>
        )}
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            className="flex items-center gap-1 mt-1.5 ml-2 text-xs text-rose-400"
          >
            <AlertCircle size={12} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Animated Background Orbs ────────────────────────────────
const BackgroundOrbs = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <motion.div
      animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-25"
      style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 65%)' }}
    />
    <motion.div
      animate={{ x: [0, -25, 0], y: [0, 30, 0], scale: [1.1, 1, 1.1] }}
      transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-20"
      style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 65%)' }}
    />
    <motion.div
      animate={{ x: [0, 20, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
      className="absolute top-1/2 -right-20 w-72 h-72 rounded-full opacity-15"
      style={{ background: 'radial-gradient(circle, #0ea5e9 0%, transparent 65%)' }}
    />

    {/* Subtle grid pattern */}
    <div
      className="absolute inset-0 opacity-[0.04]"
      style={{
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }}
    />
  </div>
);

// ─── Particle dots ───────────────────────────────────────────
const Particles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full"
        style={{
          left: `${10 + i * 11}%`,
          bottom: '-4px',
          background: i % 2 === 0 ? '#10b981' : '#0ea5e9',
          opacity: 0.6,
        }}
        animate={{ y: [0, -500], opacity: [0, 0.6, 0] }}
        transition={{
          duration: 6 + i,
          delay: i * 0.8,
          repeat: Infinity,
          ease: 'easeOut',
        }}
      />
    ))}
  </div>
);

// ─── Success Overlay ─────────────────────────────────────────
const SuccessOverlay = ({ message }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl"
    style={{ background: 'rgba(4, 47, 31, 0.95)', backdropFilter: 'blur(20px)' }}
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
    >
      <motion.div
        animate={{ boxShadow: ['0 0 0px rgba(16,185,129,0.4)', '0 0 40px rgba(16,185,129,0.4)', '0 0 0px rgba(16,185,129,0.4)'] }}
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
    >
      {message}
    </motion.p>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="text-emerald-400/70 text-sm mt-1"
    >
      Redirecting to dashboard…
    </motion.p>
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════
// MAIN LOGIN COMPONENT
// ═══════════════════════════════════════════════════════════════
const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [shake, setShake] = useState(false);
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
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message || 'Login successful!');
        setTimeout(() => navigate('/dashboard'), 1800);
      } else {
        setError(data.message || 'Login failed');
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
        setSuccess(data.message || 'Google Login successful!');
        setTimeout(() => navigate('/dashboard'), 1800);
      } else {
        setError(data.message || 'Google Login failed');
        triggerShake();
      }
    } catch {
      setError('Failed to connect to the server');
    } finally {
      setIsLoading(false);
    }
  };

  // Stagger container for form fields
  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.09 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #042f1f 0%, #064e3b 30%, #0c4a6e 65%, #1e1b4b 100%)',
      }}
    >
      <BackgroundOrbs />
      <Particles />

      {/* Back to Home */}
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-2 z-20 group"
      >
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
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        animate={shake ? { x: [-8, 8, -8, 8, 0] } : { opacity: 1, y: 0, scale: 1, x: 0 }}
        className="relative w-full max-w-md z-10"
      >
        {/* Success overlay */}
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
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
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
            Welcome Back
          </h1>
          <p className="text-white/50 text-sm">Sign in to continue your journey</p>
        </motion.div>

        {/* Card */}
        <div
          className="relative rounded-3xl p-8 shadow-2xl"
          style={{
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
        >
          {/* Error alert */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="flex items-center gap-2 p-3 rounded-xl text-sm text-rose-300"
                style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)' }}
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
            className="space-y-5"
          >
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

            {/* Password */}
            <motion.div variants={itemVariants}>
              <FloatingInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                required
                icon={Lock}
                autoComplete="current-password"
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
            </motion.div>

            {/* Remember me + Forgot password row */}
            <motion.div variants={itemVariants} className="flex items-center justify-between">
              {/* Remember me toggle */}
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  onClick={() => setRememberMe(!rememberMe)}
                  className={`w-9 h-5 rounded-full transition-all duration-300 flex items-center px-0.5 cursor-pointer ${
                    rememberMe ? 'bg-emerald-500' : 'bg-white/15'
                  }`}
                >
                  <motion.div
                    animate={{ x: rememberMe ? 16 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="w-4 h-4 rounded-full bg-white shadow-md"
                  />
                </div>
                <span className="text-xs text-white/50 group-hover:text-white/80 transition-colors">
                  Remember me
                </span>
              </label>

              <Link
                to="/forgot-password"
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors duration-200 underline underline-offset-2 decoration-emerald-400/40 hover:decoration-emerald-300"
              >
                Forgot password?
              </Link>
            </motion.div>

            {/* Submit button */}
            <motion.div variants={itemVariants}>
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={!isLoading ? { scale: 1.02 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                className="relative w-full py-4 px-6 rounded-2xl text-white font-semibold text-base overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: isLoading
                    ? 'rgba(16,185,129,0.5)'
                    : 'linear-gradient(135deg, #059669, #0d9488)',
                  boxShadow: isLoading ? 'none' : '0 8px 30px rgba(5,150,105,0.35)',
                }}
              >
                {/* Shimmer */}
                {!isLoading && (
                  <motion.div
                    className="absolute inset-0 -skew-x-12"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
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
                      Signing In…
                    </>
                  ) : (
                    <>
                      <Compass size={18} />
                      Sign In
                    </>
                  )}
                </span>
              </motion.button>
            </motion.div>

            {/* Divider */}
            <motion.div variants={itemVariants} className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/40 font-medium uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </motion.div>

            {/* Google Login */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex justify-center rounded-2xl overflow-hidden transition-all duration-300"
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

            {/* Sign up link */}
            <motion.div variants={itemVariants} className="text-center pt-2">
              <span className="text-white/40 text-sm">Don't have an account? </span>
              <Link
                to="/signup"
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors duration-200 underline underline-offset-2 decoration-emerald-400/40 hover:decoration-emerald-300"
              >
                Create one →
              </Link>
            </motion.div>
          </motion.form>
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-6 text-white/30 text-xs flex items-center justify-center gap-1"
        >
          <Sparkles size={12} className="text-emerald-400/60" />
          Discover the beautiful landscapes of Jharkhand
          <Sparkles size={12} className="text-emerald-400/60" />
        </motion.p>
      </motion.div>
    </div>
  );
};

export default Login;
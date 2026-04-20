import { useState, useEffect, createContext, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trees } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════
// LOADER CONTEXT — globally accessible
// ═══════════════════════════════════════════════════════════════
const LoaderContext = createContext();

export const useLoader = () => useContext(LoaderContext);

// ═══════════════════════════════════════════════════════════════
// TRAVEL COMPASS SVG (animated)
// ═══════════════════════════════════════════════════════════════
const CompassLoader = () => (
  <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="mx-auto">
    {/* Outer ring */}
    <circle cx="40" cy="40" r="36" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
    {/* Animated arc */}
    <motion.circle
      cx="40"
      cy="40"
      r="36"
      stroke="url(#arcGradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="226"
      strokeDashoffset="0"
      fill="none"
      animate={{ strokeDashoffset: [226, 0, 226] }}
      transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity }}
    />
    {/* Inner decorative ring */}
    <circle cx="40" cy="40" r="28" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
    {/* Cardinal marks */}
    {[0, 90, 180, 270].map((angle, i) => (
      <motion.line
        key={i}
        x1="40"
        y1="12"
        x2="40"
        y2="18"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        style={{
          transformOrigin: '40px 40px',
          rotate: `${angle}deg`,
        }}
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, delay: i * 0.25, repeat: Infinity }}
      />
    ))}
    {/* Compass needle — North (emerald) */}
    <motion.polygon
      points="40,20 36,42 40,38 44,42"
      fill="#10b981"
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 4, ease: 'linear', repeat: Infinity }}
      style={{ transformOrigin: '40px 40px' }}
    />
    {/* Compass needle — South (white) */}
    <motion.polygon
      points="40,60 36,38 40,42 44,38"
      fill="rgba(255,255,255,0.6)"
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 4, ease: 'linear', repeat: Infinity }}
      style={{ transformOrigin: '40px 40px' }}
    />
    {/* Center dot */}
    <circle cx="40" cy="40" r="3" fill="white" />
    {/* Gradient def */}
    <defs>
      <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
        <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
      </linearGradient>
    </defs>
  </svg>
);

// ═══════════════════════════════════════════════════════════════
// LOADING PHRASES
// ═══════════════════════════════════════════════════════════════
const phrases = [
  'Exploring destinations…',
  'Preparing your journey…',
  'Charting the forests…',
  'Finding hidden gems…',
  'Loading experiences…',
];

// ═══════════════════════════════════════════════════════════════
// FULL-SCREEN LOADER OVERLAY
// ═══════════════════════════════════════════════════════════════
const LoaderOverlay = ({ isVisible }) => {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % phrases.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{
            background:
              'linear-gradient(135deg, #042f1f 0%, #064e3b 35%, #0c4a6e 70%, #1e1b4b 100%)',
          }}
        >
          {/* Ambient glowing orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.25, 0.15] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
              style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
            />
            <motion.div
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
              style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }}
            />
            <motion.div
              animate={{ scale: [1, 1.4, 1], opacity: [0.08, 0.15, 0.08] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
              className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full"
              style={{ background: 'radial-gradient(circle, #0ea5e9 0%, transparent 70%)' }}
            />
          </div>

          {/* Particle dots */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: Math.random() * 3 + 1,
                  height: Math.random() * 3 + 1,
                  left: `${8 + i * 7.5}%`,
                  bottom: '-4px',
                  background: i % 3 === 0 ? '#10b981' : i % 3 === 1 ? '#0ea5e9' : '#8b5cf6',
                }}
                animate={{
                  y: [0, -(400 + Math.random() * 400)],
                  x: [0, (Math.random() - 0.5) * 80],
                  opacity: [0, 0.7, 0],
                }}
                transition={{
                  duration: 4 + Math.random() * 3,
                  delay: i * 0.4,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-8">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="flex items-center gap-3"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Trees className="w-10 h-10 text-emerald-400" />
              </motion.div>
              <span
                className="text-2xl font-bold text-white"
                style={{ fontFamily: 'var(--font-heading, Outfit, sans-serif)' }}
              >
                Jharkhand Explorer
              </span>
            </motion.div>

            {/* Compass animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <CompassLoader />
            </motion.div>

            {/* Progress bar */}
            <div className="w-48 h-0.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #10b981, #0ea5e9, #8b5cf6)',
                }}
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            {/* Animated phrase */}
            <AnimatePresence mode="wait">
              <motion.p
                key={phraseIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="text-white/60 text-sm tracking-widest uppercase"
                style={{ fontFamily: 'var(--font-body, Inter, sans-serif)' }}
              >
                {phrases[phraseIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ═══════════════════════════════════════════════════════════════
// PAGE TRANSITION WRAPPER
// ═══════════════════════════════════════════════════════════════
const PageTransition = ({ children }) => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// ═══════════════════════════════════════════════════════════════
// GLOBAL LOADER PROVIDER — wraps entire app
// ═══════════════════════════════════════════════════════════════
export const GlobalLoaderProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const [prevLocation, setPrevLocation] = useState(null);

  // Initial page load
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Route change loader (only for meaningful navigations)
  useEffect(() => {
    if (prevLocation === null) {
      setPrevLocation(location.pathname);
      return;
    }
    if (prevLocation !== location.pathname) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 900);
      setPrevLocation(location.pathname);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  return (
    <LoaderContext.Provider value={{ isLoading, setIsLoading }}>
      <LoaderOverlay isVisible={isLoading} />
      <PageTransition>{children}</PageTransition>
    </LoaderContext.Provider>
  );
};

export default GlobalLoaderProvider;

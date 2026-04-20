import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Menu,
  X,
  MapPin,
  ArrowRight,
  Trees,
  Palette,
  ShoppingBag,
  Leaf,
  Mail,
  Phone,
  ChevronDown,
  Star,
  Sparkles,
  Play,
  Mountain,
  Tent,
  Music,
  Camera,
  Compass,
  Globe,
  Zap,
  Heart,
  Users,
  Trophy,
  Quote,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════
// CUSTOM HOOKS
// ═══════════════════════════════════════════════════════════════

// Scroll-triggered animation via Intersection Observer
const useScrollAnimation = (options = {}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: options.threshold || 0.15, rootMargin: options.rootMargin || '0px' }
    );

    const currentRef = ref.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, [options.threshold, options.rootMargin]);

  return [ref, isVisible];
};

// Parallax offset based on scroll position
const useParallax = (speed = 0.5) => {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const scrolled = window.innerHeight - rect.top;
      setOffset(scrolled * speed);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return [ref, offset];
};

// Animated counter
const useCounterAnimation = (end, duration = 2000, isVisible = false) => {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;
    hasAnimated.current = true;

    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration, isVisible]);

  return count;
};

// 3D Tilt effect on mouse hover
const useTilt = (maxTilt = 12) => {
  const ref = useRef(null);

  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const tiltX = (0.5 - y) * maxTilt;
    const tiltY = (x - 0.5) * maxTilt;
    el.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.03, 1.03, 1.03)`;
  }, [maxTilt]);

  const handleMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  }, []);

  return { ref, handleMouseMove, handleMouseLeave };
};

// Lazy video loader — only loads video when visible
const useLazyVideo = () => {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '200px' }
    );

    const currentRef = videoRef.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, []);

  return { videoRef, shouldLoad };
};

// Video file paths
const VIDEOS = {
  hero: '/videos/4K_UHD_Aerial_view_drone_4k_of_lake_pichola_View_of_amber_fort_in_jaipur_india_Free_Stocks_video(2160p).webm',
  transition: '/videos/5302184_India_Indian_3840x2160.mp4',
  ghat: '/videos/7228_Dashashwamedh_Ghat_Ghat_1920x1080.mp4',
};

// ═══════════════════════════════════════════════════════════════
// NAVBAR COMPONENT - Sticky with glassmorphism
// ═══════════════════════════════════════════════════════════════
const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Destinations', href: '#destinations' },
    { name: 'Experiences', href: '#experiences' },
    { name: 'Events', href: '#events' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-[0_2px_30px_rgba(0,0,0,0.08)] border-b border-white/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <Trees
              className={`w-8 h-8 transition-all duration-300 group-hover:scale-110 ${
                isScrolled ? 'text-emerald-800' : 'text-white'
              }`}
            />
            <span
              className={`text-xl font-bold tracking-tight transition-all duration-300 ${
                isScrolled ? 'text-emerald-800' : 'text-white'
              }`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Jharkhand Explorer
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-all duration-300 hover:text-emerald-400 relative group ${
                  isScrolled ? 'text-gray-700' : 'text-white/90'
                }`}
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 transition-all duration-300 group-hover:w-full rounded-full" />
              </a>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <Link
              to="/login"
              className="relative bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:scale-105 overflow-hidden"
            >
              <span className="relative z-10">Sign In</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg transition-colors duration-200"
          >
            {isMobileMenuOpen ? (
              <X className={isScrolled ? 'text-gray-800' : 'text-white'} size={24} />
            ) : (
              <Menu className={isScrolled ? 'text-gray-800' : 'text-white'} size={24} />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="md:hidden glass-card-white mt-2 p-4"
            >
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block py-3 px-4 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition-colors duration-200"
                >
                  {link.name}
                </motion.a>
              ))}
              <Link
                to="/login"
                className="block w-full mt-4 bg-emerald-700 hover:bg-emerald-800 text-white py-3 rounded-full font-semibold transition-all duration-300 text-center"
              >
                Sign In
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

// ═══════════════════════════════════════════════════════════════
// HERO SECTION - Cinematic fullscreen video + parallax
// ═══════════════════════════════════════════════════════════════
const Hero = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.5, 0.85]);

  // Animated text words
  const headingWords = ['Discover', 'the', 'Land'];
  const subWords = ['of', 'Forests'];

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Video Background */}
      <motion.div className="absolute inset-0" style={{ scale: videoScale }}>
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="https://images.unsplash.com/photo-1448375240586-882707db888b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
          className="w-full h-full object-cover"
        >
          <source src={VIDEOS.hero} type="video/webm" />
        </video>
      </motion.div>

      {/* Multi-layer gradient overlay */}
      <motion.div
        className="absolute inset-0"
        style={{ opacity: overlayOpacity }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-900/40 to-emerald-950/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
      </motion.div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-emerald-400/40 rounded-full"
            style={{
              left: `${15 + i * 15}%`,
              bottom: '-5%',
              animation: `particleFloat ${8 + i * 2}s linear ${i * 1.5}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <motion.div
        style={{ y: textY }}
        className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
      >
        {/* Animated heading — staggered word reveal */}
        <motion.h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white mb-6 leading-tight tracking-tight"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <span className="block">
            {headingWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 40, rotateX: -60 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.12, ease: 'easeOut' }}
                className="inline-block mr-3 sm:mr-4"
                style={{ transformOrigin: 'bottom', display: 'inline-block' }}
              >
                {word}
              </motion.span>
            ))}
          </span>
          <span className="block">
            {subWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 40, rotateX: -60 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.7, delay: 0.7 + i * 0.12, ease: 'easeOut' }}
                className="inline-block mr-3 sm:mr-4 text-emerald-300"
                style={{ transformOrigin: 'bottom', display: 'inline-block' }}
              >
                {word}
              </motion.span>
            ))}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          Explore hidden gems, tribal culture, and eco-tourism in the heart of India.
          Experience nature like never before.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.35 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            to="/login"
            className="animate-pulse-glow bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-4 rounded-full text-lg font-semibold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
          >
            <Compass size={20} />
            Explore Now
          </Link>
          <button className="glass-card-dark !rounded-full px-10 py-4 text-white text-lg font-semibold transition-all duration-300 hover:scale-105 hover:bg-white/15 flex items-center justify-center gap-2">
            <Play size={20} />
            Watch Story
          </button>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 animate-scroll-bounce z-10">
        <div className="flex flex-col items-center gap-2">
          <span className="text-white/50 text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
            />
          </div>
        </div>
      </div>
    </section>
  );
};


// ═══════════════════════════════════════════════════════════════
// DESTINATION CARD - 3D Tilt effect
// ═══════════════════════════════════════════════════════════════
const DestinationCard = ({ image, title, location, description, video, index }) => {
  const tilt = useTilt(14);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.12 }}
    >
      <div
        ref={tilt.ref}
        onMouseMove={tilt.handleMouseMove}
        onMouseLeave={(e) => {
          tilt.handleMouseLeave(e);
          setIsHovered(false);
        }}
        onMouseEnter={() => setIsHovered(true)}
        className="tilt-card bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Shine overlay */}
        <div className="tilt-card-shine" />

        {/* Image/Video Container */}
        <div className="relative h-56 overflow-hidden">
          <img
            src={image}
            alt={title}
            className={`w-full h-full object-cover transition-all duration-700 ${
              isHovered ? 'scale-110 blur-[1px]' : 'scale-100'
            }`}
          />

          {/* Video preview on hover */}
          {video && isHovered && (
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-0 animate-[fadeIn_0.5s_ease_forwards]"
            >
              <source src={video} type="video/mp4" />
            </video>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Floating badge */}
          <div
            className="absolute top-4 right-4 glass-card-dark !rounded-full px-3 py-1 text-xs text-white font-medium flex items-center gap-1"
            style={{ transform: 'translateZ(30px)' }}
          >
            <Star size={12} className="text-amber-400 fill-amber-400" />
            4.8
          </div>
        </div>

        {/* Content */}
        <div className="p-6" style={{ transform: 'translateZ(20px)' }}>
          <h3
            className="text-xl font-bold text-gray-800 mb-2"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {title}
          </h3>
          <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
            <MapPin size={14} className="text-emerald-600" />
            <span>{location}</span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed mb-4">{description}</p>
          <a
            href="#"
            className="inline-flex items-center gap-2 text-emerald-700 font-semibold hover:text-emerald-800 transition-all duration-200 group/link"
          >
            Explore
            <ArrowRight
              size={16}
              className="transform group-hover/link:translate-x-2 transition-transform duration-300"
            />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

// ═══════════════════════════════════════════════════════════════
// FEATURED DESTINATIONS SECTION
// ═══════════════════════════════════════════════════════════════
const FeaturedDestinations = () => {
  const [headerRef, headerVisible] = useScrollAnimation();

  const destinations = [
    {
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      title: 'Netarhat',
      location: 'Latehar District',
      description: 'Known as the Queen of Chotanagpur, famous for stunning sunrises and pine forests.',
    },
    {
      image: 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      title: 'Betla National Park',
      location: 'Palamau District',
      description: 'Home to tigers, elephants, and ancient forts amidst dense sal forests.',
    },
    {
      image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      title: 'Hundru Falls',
      location: 'Ranchi District',
      description: 'A magnificent 98-meter waterfall cascading through lush green landscapes.',
    },
    {
      image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      title: 'Deoghar',
      location: 'Deoghar District',
      description: 'Sacred pilgrimage site with the famous Baidyanath Jyotirlinga temple.',
    },
  ];

  return (
    <section id="destinations" className="py-20 px-4 sm:px-6 lg:px-8 bg-stone-50 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #065f46 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="max-w-7xl mx-auto relative">
        {/* Section Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headerVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-emerald-700 font-semibold text-sm uppercase tracking-wider bg-emerald-50 px-4 py-1.5 rounded-full mb-4">
            Explore Jharkhand
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mt-3 mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Featured Destinations
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Discover the most breathtaking locations in Jharkhand, from misty hill stations to
            ancient temples and wildlife sanctuaries.
          </p>
        </motion.div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {destinations.map((dest, index) => (
            <DestinationCard key={index} {...dest} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// ECO & CULTURAL EXPERIENCES SECTION (Enhanced)
// ═══════════════════════════════════════════════════════════════
const EcoCulturalExperiences = () => {
  const [counterRef, counterVisible] = useScrollAnimation({ threshold: 0.4 });
  const villages = useCounterAnimation(500, 2000, counterVisible);
  const waterfalls = useCounterAnimation(50, 1800, counterVisible);
  const wildlife = useCounterAnimation(30, 1500, counterVisible);
  const tribes = useCounterAnimation(32, 1600, counterVisible);

  const experiences = [
    {
      icon: <Palette className="w-6 h-6" />,
      title: 'Tribal Art',
      description: 'Discover ancient Sohrai and Khovar paintings by Santhal and Oraon tribes.',
    },
    {
      icon: <ShoppingBag className="w-6 h-6" />,
      title: 'Handicrafts',
      description: 'Traditional bamboo crafts, Dokra metal work, and Paitkar paintings.',
    },
    {
      icon: <Leaf className="w-6 h-6" />,
      title: 'Eco-Tourism',
      description: 'Sustainable travel through pristine forests and wildlife corridors.',
    },
  ];

  const images = [
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1504893524553-b855bce32c67?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1500534623283-312aade485b7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  ];

  const stats = [
    { value: villages, suffix: '+', label: 'Tribal Villages', icon: <Users size={20} /> },
    { value: waterfalls, suffix: '+', label: 'Waterfalls', icon: <Mountain size={20} /> },
    { value: wildlife, suffix: '+', label: 'Wildlife Species', icon: <Heart size={20} /> },
    { value: tribes, suffix: '', label: 'Unique Tribes', icon: <Globe size={20} /> },
  ];

  return (
    <section id="experiences" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Animated Stats Bar */}
        <motion.div
          ref={counterRef}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="neo-card p-6 text-center group hover:scale-[1.03] transition-transform duration-300"
            >
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                {stat.icon}
              </div>
              <div className="text-3xl font-bold text-gray-800 mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                {stat.value}{stat.suffix}
              </div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-block text-emerald-700 font-semibold text-sm uppercase tracking-wider bg-emerald-50 px-4 py-1.5 rounded-full mb-4">
              Immerse Yourself
            </span>
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mt-3 mb-6 leading-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Eco & Cultural
              <span className="block text-emerald-700">Experiences</span>
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-8">
              Jharkhand is a treasure trove of cultural heritage and natural wonders. Experience
              the warmth of tribal hospitality, witness age-old art forms, and explore sustainable
              eco-tourism initiatives.
            </p>

            {/* Experience Cards with micro-interactions */}
            <div className="space-y-4 mb-8">
              {experiences.map((exp, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  whileHover={{ x: 8 }}
                  className="flex items-start gap-4 p-4 bg-stone-50 rounded-xl hover:bg-emerald-50 transition-all duration-300 cursor-pointer group border border-transparent hover:border-emerald-100"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-110 transition-all duration-300">
                    {exp.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                      {exp.title}
                    </h4>
                    <p className="text-gray-600 text-sm">{exp.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:shadow-[0_0_25px_rgba(217,119,6,0.3)] flex items-center gap-2"
            >
              <ShoppingBag size={20} />
              Shop Local Crafts
            </motion.button>
          </motion.div>

          {/* Right — Image Grid with parallax */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="grid grid-cols-2 gap-4"
          >
            {images.map((img, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05, zIndex: 10 }}
                transition={{ duration: 0.3 }}
                className={`relative overflow-hidden rounded-2xl ${
                  index === 0 ? 'row-span-2' : ''
                } ${index === 0 ? 'h-full min-h-[320px]' : 'h-40 sm:h-48'}`}
              >
                <img
                  src={img}
                  alt={`Experience ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/30 to-transparent" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// VIDEO TRANSITION SECTION — Cinematic divider
// ═══════════════════════════════════════════════════════════════
const VideoTransition = () => {
  const { videoRef, shouldLoad } = useLazyVideo();

  return (
    <section ref={videoRef} className="video-section relative h-[50vh] md:h-[60vh] video-fade-mask">
      {/* Lazy-loaded video */}
      {shouldLoad && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        >
          <source src={VIDEOS.transition} type="video/mp4" />
        </video>
      )}

      {/* Overlay */}
      <div className="video-overlay bg-gradient-to-b from-emerald-950/70 via-emerald-900/50 to-emerald-950/70 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center z-10"
        >
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block text-emerald-300 text-sm uppercase tracking-[0.3em] mb-4"
          >
            Your Journey Awaits
          </motion.span>
          <h2
            className="text-3xl md:text-5xl lg:text-6xl font-bold text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Experience the <span className="text-emerald-300">Journey</span>
          </h2>
          <p className="text-white/60 mt-4 text-lg max-w-md mx-auto">
            Immerse yourself in the stories and landscapes that define Jharkhand
          </p>
        </motion.div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// EVENTS & ACTIVITIES — 3D Perspective Carousel
// ═══════════════════════════════════════════════════════════════
const EventsActivities = () => {
  const scrollContainerRef = useRef(null);

  const events = [
    {
      title: 'Sarhul Festival',
      date: 'March - April',
      image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      description: 'Celebrate the vibrant spring festival honoring the Sal tree, the sacred tree of Jharkhand.',
      icon: <Music size={20} />,
      color: 'from-rose-500 to-pink-600',
    },
    {
      title: 'Jungle Trekking',
      date: 'Oct - March',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      description: 'Trek through dense Sal forests and discover hidden waterfalls in Dalma ranges.',
      icon: <Mountain size={20} />,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Wildlife Safari',
      date: 'Year Round',
      image: 'https://images.unsplash.com/photo-1547970810-dc1eac37d174?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      description: 'Spot elephants, tigers, and exotic birds in Betla National Park.',
      icon: <Camera size={20} />,
      color: 'from-amber-500 to-orange-600',
    },
    {
      title: 'Tribal Cultural Tour',
      date: 'Year Round',
      image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      description: 'Visit authentic tribal villages and experience traditional Mundari and Santhal culture.',
      icon: <Globe size={20} />,
      color: 'from-violet-500 to-purple-600',
    },
    {
      title: 'Camping & Bonfires',
      date: 'Nov - Feb',
      image: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      description: 'Camp under starlit skies at Netarhat with bonfires and tribal folk music.',
      icon: <Tent size={20} />,
      color: 'from-sky-500 to-blue-600',
    },
  ];

  const scrollTo = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = 360;
    container.scrollBy({ left: direction === 'right' ? scrollAmount : -scrollAmount, behavior: 'smooth' });
  };

  return (
    <section id="events" className="py-20 bg-gradient-to-b from-gray-900 via-emerald-950 to-gray-900 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-emerald-400 font-semibold text-sm uppercase tracking-wider glass-card-dark !rounded-full px-4 py-1.5 mb-4">
            Don't Miss Out
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-3 mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Events & <span className="text-emerald-400">Activities</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            From vibrant festivals to thrilling adventures, find your perfect Jharkhand experience.
          </p>
        </motion.div>

        {/* Scroll controls */}
        <div className="flex justify-end gap-2 mb-6">
          <button
            onClick={() => scrollTo('left')}
            className="w-10 h-10 rounded-full glass-card-dark flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all"
          >
            <ArrowRight size={18} className="rotate-180" />
          </button>
          <button
            onClick={() => scrollTo('right')}
            className="w-10 h-10 rounded-full glass-card-dark flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all"
          >
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Carousel */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto snap-scroll-x hide-scrollbar pb-4"
          style={{ perspective: '1200px' }}
        >
          {events.map((event, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, rotateY: 15 }}
              whileInView={{ opacity: 1, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="flex-shrink-0 w-[320px] md:w-[340px] group"
            >
              <div className="relative rounded-2xl overflow-hidden glass-card-dark h-[440px] flex flex-col transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]">
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${event.color} opacity-30`} />
                  <div className="absolute top-4 left-4 glass-card-dark !rounded-full px-3 py-1.5 text-xs text-white font-medium flex items-center gap-1.5">
                    {event.icon}
                    {event.date}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                    {event.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed flex-1">{event.description}</p>
                  <button className="mt-4 inline-flex items-center gap-2 text-emerald-400 font-semibold text-sm hover:text-emerald-300 transition-colors group/btn">
                    Learn More
                    <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// TESTIMONIALS — Glassmorphic auto-sliding cards
// ═══════════════════════════════════════════════════════════════
const Testimonials = () => {
  const [current, setCurrent] = useState(0);

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Solo Traveler',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      text: 'Jharkhand Explorer made my solo trip unforgettable. The tribal village homestay experience was truly life-changing. The forests, waterfalls, and warm hospitality — everything exceeded my expectations!',
      rating: 5,
    },
    {
      name: 'Rahul Mehta',
      role: 'Adventure Enthusiast',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      text: 'The trekking routes through Dalma Wildlife Sanctuary were breathtaking. Saw wild elephants up close! The platform made booking so seamless, and the local guides were incredibly knowledgeable.',
      rating: 5,
    },
    {
      name: 'Ananya Das',
      role: 'Cultural Explorer',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      text: 'I fell in love with Sohrai art during my visit. The AI-powered recommendations led me to hidden gems I would have never found on my own. This is how modern tourism should work!',
      rating: 5,
    },
  ];

  // Auto-slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-stone-50 relative overflow-hidden">
      {/* Decorative blurred circles */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-emerald-200/30 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-60 h-60 bg-amber-200/30 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-emerald-700 font-semibold text-sm uppercase tracking-wider bg-emerald-50 px-4 py-1.5 rounded-full mb-4">
            What Travelers Say
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mt-3"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Stories from <span className="text-emerald-700">Explorers</span>
          </h2>
        </motion.div>

        {/* Testimonial Cards */}
        <div className="relative h-[320px] md:h-[280px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -60, scale: 0.95 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="absolute inset-0"
            >
              <div className="glass-card-white p-8 md:p-10 h-full flex flex-col md:flex-row items-center gap-6 md:gap-8">
                <div className="flex-shrink-0">
                  <img
                    src={testimonials[current].image}
                    alt={testimonials[current].name}
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-emerald-100 shadow-lg"
                  />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <Quote size={24} className="text-emerald-300 mb-3 mx-auto md:mx-0" />
                  <p className="text-gray-600 leading-relaxed text-base mb-4 italic">
                    "{testimonials[current].text}"
                  </p>
                  <div className="flex items-center gap-1 justify-center md:justify-start mb-2">
                    {[...Array(testimonials[current].rating)].map((_, i) => (
                      <Star key={i} size={16} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <h4 className="font-semibold text-gray-800" style={{ fontFamily: 'var(--font-heading)' }}>
                    {testimonials[current].name}
                  </h4>
                  <p className="text-sm text-gray-500">{testimonials[current].role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                i === current
                  ? 'bg-emerald-600 w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// AI SMART SUGGESTIONS — Premium AI vibe section
// ═══════════════════════════════════════════════════════════════
const AISmartSuggestions = () => {
  const suggestions = [
    {
      title: 'Weekend Getaway',
      subtitle: 'Perfect for 2-day trips',
      description: 'AI-curated weekend plans based on weather, crowd density, and your preferences.',
      icon: <Zap size={22} />,
      gradient: 'from-emerald-400 to-teal-500',
    },
    {
      title: 'Hidden Gems',
      subtitle: 'Off the beaten path',
      description: 'Discover unexplored waterfalls, caves, and tribal villages few tourists know about.',
      icon: <Compass size={22} />,
      gradient: 'from-sky-400 to-blue-500',
    },
    {
      title: 'Cultural Immersion',
      subtitle: 'Deep dive experiences',
      description: 'AI-matched cultural experiences based on your interests and travel history.',
      icon: <Sparkles size={22} />,
      gradient: 'from-violet-400 to-purple-500',
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-900 to-emerald-950 relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/8 rounded-full blur-[120px] pointer-events-none animate-float-delay" />

      <div className="max-w-6xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          {/* AI Badge */}
          <div className="inline-flex items-center gap-2 glass-card-dark !rounded-full px-5 py-2.5 mb-6">
            <div className="relative">
              <Sparkles size={16} className="text-emerald-400" />
              <div className="absolute inset-0 animate-shimmer rounded-full" />
            </div>
            <span className="text-sm font-semibold bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
              Powered by AI
            </span>
          </div>

          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-3 mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Smart <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">Suggestions</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-lg">
            Let our AI craft the perfect Jharkhand itinerary tailored just for you.
          </p>
        </motion.div>

        {/* Suggestion Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {suggestions.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              whileHover={{ y: -8 }}
              className="group"
            >
              <div className="glass-card-dark p-7 h-full relative overflow-hidden transition-all duration-300 group-hover:border-emerald-500/30">
                {/* Gradient border glow on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[1.5rem] pointer-events-none"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.1), transparent, rgba(14,165,233,0.1))',
                  }}
                />

                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                  {item.title}
                </h3>
                <p className="text-emerald-400 text-sm mb-3">{item.subtitle}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-full text-lg font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all duration-300 hover:shadow-[0_0_40px_rgba(16,185,129,0.3)] hover:scale-105"
          >
            <Sparkles size={20} />
            Get Your AI Trip Plan
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

// ═══════════════════════════════════════════════════════════════
// FOOTER — Enhanced with glassmorphism and animations
// ═══════════════════════════════════════════════════════════════

const FacebookIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
  </svg>
);

const TwitterIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
  </svg>
);

const YoutubeIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z" clipRule="evenodd" />
  </svg>
);

const Footer = () => {
  const quickLinks = ['Home', 'Destinations', 'Experiences', 'Travel Guide', 'Book Now'];
  const aboutLinks = ['About Jharkhand', 'Tourism Board', 'Careers', 'Press', 'Partners'];

  return (
    <footer id="contact" className="bg-gradient-to-b from-emerald-900 to-gray-900 text-white relative overflow-hidden">
      {/* Decorative glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px">
        <div className="section-divider w-full h-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-1"
          >
            <div className="flex items-center space-x-2 mb-6">
              <Trees className="w-8 h-8 text-emerald-400" />
              <span className="text-xl font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                Jharkhand Explorer
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Your gateway to exploring the rich cultural heritage and natural beauty of Jharkhand.
            </p>
            <div className="flex space-x-3">
              {[
                { icon: <FacebookIcon />, label: 'Facebook' },
                { icon: <TwitterIcon />, label: 'Twitter' },
                { icon: <InstagramIcon />, label: 'Instagram' },
                { icon: <YoutubeIcon />, label: 'YouTube' },
              ].map((social, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label={social.label}
                  className="w-10 h-10 glass-card-dark !rounded-full flex items-center justify-center hover:bg-emerald-600 hover:scale-110 transition-all duration-300"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 text-sm hover:translate-x-1 inline-block"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* About */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'var(--font-heading)' }}>About</h4>
            <ul className="space-y-3">
              {aboutLinks.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 text-sm hover:translate-x-1 inline-block"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Newsletter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="font-semibold text-lg mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Newsletter</h4>
            <p className="text-gray-400 text-sm mb-4">
              Subscribe to get travel tips and exclusive offers.
            </p>
            <div className="flex flex-col space-y-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-3 glass-card-dark !rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
              />
              <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2">
                <Mail size={18} />
                Subscribe
              </button>
            </div>

            {/* Contact Info */}
            <div className="mt-6 space-y-2">
              <a
                href="tel:+911234567890"
                className="flex items-center gap-2 text-gray-400 hover:text-emerald-400 text-sm transition-colors duration-200"
              >
                <Phone size={14} />
                +91 123 456 7890
              </a>
              <a
                href="mailto:info@jharkhandexplorer.com"
                className="flex items-center gap-2 text-gray-400 hover:text-emerald-400 text-sm transition-colors duration-200"
              >
                <Mail size={14} />
                info@jharkhandexplorer.com
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2024 Jharkhand Explorer. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a href="#" className="text-gray-500 hover:text-emerald-400 text-sm transition-colors duration-200">
              Privacy Policy
            </a>
            <a href="#" className="text-gray-500 hover:text-emerald-400 text-sm transition-colors duration-200">
              Terms of Service
            </a>
            <a href="#" className="text-gray-500 hover:text-emerald-400 text-sm transition-colors duration-200">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN LANDING PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════
const Landing = () => {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Sticky Navigation */}
      <Navbar />

      {/* Hero Section — Cinematic fullscreen video */}
      <Hero />

      {/* Featured Destinations — 3D tilt cards */}
      <FeaturedDestinations />

      {/* Eco & Cultural Experiences — Counters + micro-interactions */}
      <EcoCulturalExperiences />

      {/* Cinematic Video Transition */}
      <VideoTransition />

      {/* Events & Activities — 3D Carousel */}
      <EventsActivities />

      {/* Testimonials — Glassmorphic auto-slider */}
      <Testimonials />

      {/* AI Smart Suggestions — Premium AI vibe */}
      <AISmartSuggestions />

      {/* Footer — Enhanced */}
      <Footer />
    </div>
  );
};

export default Landing;
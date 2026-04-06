import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { GiSoccerBall } from 'react-icons/gi';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const toggleLang = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4">
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full max-w-3xl rounded-2xl border transition-all duration-300 ${
          scrolled
            ? 'bg-black/80 backdrop-blur-2xl border-white/10 shadow-2xl shadow-black/50'
            : 'bg-black/40 backdrop-blur-xl border-white/8'
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <GiSoccerBall size={15} className="text-primary" />
            </div>
            <span className="text-gradient">AL-Jouma</span>
          </Link>

          {/* Desktop center links */}
          <div className="hidden md:flex items-center gap-1">
            {[
              { to: '/', label: t('home') },
              { to: '/book', label: t('bookNow') },
              ...(user ? [{ to: '/my-bookings', label: t('myBookings') }] : []),
            ].map(link => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-1.5 rounded-xl text-sm transition ${
                  isActive(link.to)
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            <button onClick={toggleLang}
              className="text-xs px-3 py-1.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition">
              {i18n.language === 'en' ? 'عربي' : 'EN'}
            </button>
            {!user ? (
              <>
                <Link to="/login"
                  className="text-sm text-gray-400 hover:text-white px-3 py-1.5 rounded-xl hover:bg-white/5 transition">
                  {t('login')}
                </Link>
                <Link to="/signup"
                  className="text-sm bg-primary text-white px-4 py-1.5 rounded-xl hover:bg-green-700 transition font-medium">
                  {t('signup')}
                </Link>
              </>
            ) : (
              <button onClick={handleLogout}
                className="text-sm text-gray-400 hover:text-white px-3 py-1.5 rounded-xl hover:bg-white/5 transition">
                {t('logout')}
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-gray-400 hover:text-white transition p-1" onClick={() => setOpen(!open)}>
            <motion.div animate={open ? 'open' : 'closed'} className="flex flex-col gap-1.5 w-5">
              <motion.span variants={{ open: { rotate: 45, y: 7 }, closed: { rotate: 0, y: 0 } }}
                className="block h-0.5 w-full bg-current rounded" />
              <motion.span variants={{ open: { opacity: 0 }, closed: { opacity: 1 } }}
                className="block h-0.5 w-full bg-current rounded" />
              <motion.span variants={{ open: { rotate: -45, y: -7 }, closed: { rotate: 0, y: 0 } }}
                className="block h-0.5 w-full bg-current rounded" />
            </motion.div>
          </button>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-white/10 md:hidden"
            >
              <div className="px-4 py-3 flex flex-col gap-1">
                {[
                  { to: '/', label: t('home') },
                  { to: '/book', label: t('bookNow') },
                  ...(user ? [{ to: '/my-bookings', label: t('myBookings') }] : []),
                ].map(link => (
                  <Link key={link.to} to={link.to}
                    className={`px-3 py-2.5 rounded-xl text-sm transition ${
                      isActive(link.to) ? 'bg-white/10 text-white' : 'text-gray-400'
                    }`}>
                    {link.label}
                  </Link>
                ))}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10 mt-1">
                  <button onClick={toggleLang}
                    className="text-xs text-gray-500 px-3 py-2 rounded-xl hover:bg-white/5">
                    {i18n.language === 'en' ? 'عربي' : 'EN'}
                  </button>
                  {!user ? (
                    <>
                      <Link to="/login" className="text-sm text-gray-400 px-3 py-2 rounded-xl">{t('login')}</Link>
                      <Link to="/signup" className="text-sm bg-primary text-white px-4 py-2 rounded-xl font-medium">{t('signup')}</Link>
                    </>
                  ) : (
                    <button onClick={handleLogout} className="text-sm text-gray-400 px-3 py-2">{t('logout')}</button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}

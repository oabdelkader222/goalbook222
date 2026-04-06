import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { GiSoccerBall, GiSoccerField } from 'react-icons/gi';
import { MdLocationOn, MdAccessTime } from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';
import heroPitch from '../assets/hero-pitch.jpg';
import Footer from '../components/Footer';

const WHATSAPP = '+96176113022';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Home() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  return (
    <div className="min-h-screen">

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

        {/* Background image + gradient */}
        <div className="absolute inset-0">
          <img src={heroPitch} alt="Football pitch" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0a0a0a]" />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto pt-20">
          <motion.div initial="hidden" animate="visible" className="space-y-6">

            {/* Location badge */}
            <motion.div custom={0} variants={fadeUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium">
              <MdLocationOn size={16} /> {t('location')}
            </motion.div>

            {/* Spinning ball */}
            <motion.div custom={1} variants={fadeUp} className="flex justify-center">
              <GiSoccerBall
                size={64}
                className="text-primary drop-shadow-lg animate-spin"
                style={{ animationDuration: '10s' }}
              />
            </motion.div>

            {/* Title */}
            <motion.h1 custom={2} variants={fadeUp}
              className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              {isAr ? (
                <>
                  <span className="text-white">احجز </span><span className="text-gradient">ملعبك</span>
                </>
              ) : (
                <>
                  <span className="text-white">Book Your </span><span className="text-gradient">Pitch</span>
                </>
              )}
            </motion.h1>

            {/* Subtitle */}
            <motion.p custom={3} variants={fadeUp}
              className="text-lg md:text-xl text-gray-400 max-w-xl mx-auto">
              {isAr ? 'ملعب الجومة — بزبينا' : 'AL-Jouma · Bazbina'}
            </motion.p>

            <motion.div custom={4} variants={fadeUp}
              className="flex items-center justify-center gap-2 text-gray-500 text-sm">
              <MdAccessTime size={16} className="text-primary" />
              <span>{t('openHours')}</span>
            </motion.div>

            {/* CTA */}
            <motion.div custom={5} variants={fadeUp}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/book"
                className="inline-flex items-center justify-center gap-2 bg-primary text-white text-lg font-semibold px-10 py-4 rounded-2xl hover:bg-green-700 transition shadow-xl shadow-green-900/30">
                <GiSoccerField size={22} /> {t('bookNow')}
              </Link>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366]/10 border border-[#25D366]/40 text-[#25D366] text-lg font-semibold px-8 py-4 rounded-2xl hover:bg-[#25D366]/20 transition">
                <FaWhatsapp size={22} /> WhatsApp
              </a>
            </motion.div>

          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}>
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center pt-2">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Pricing */}
      <section className="max-w-3xl mx-auto px-4 py-24">
        <motion.h2
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-white font-bold text-3xl text-center mb-10">
          {t('pricing')}
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { labelKey: 'oneHour', price: '$10', popular: false },
            { labelKey: 'oneHalfHour', price: '$16', popular: true },
          ].map((opt, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`bg-card border rounded-2xl p-8 text-center relative overflow-hidden hover:border-primary/50 transition
                ${opt.popular ? 'border-primary/40' : 'border-border'}`}>
              {opt.popular && (
                <div className="absolute top-3 right-3 bg-primary text-white text-xs px-2 py-1 rounded-full">
                  {t('popular')}
                </div>
              )}
              <GiSoccerField size={40} className="text-primary mx-auto mb-4" />
              <p className="text-gray-400 mb-2">{t(opt.labelKey)}</p>
              <p className="text-4xl font-bold text-white">{opt.price}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

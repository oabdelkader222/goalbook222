import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiSoccerBall } from 'react-icons/gi';
import { FaWhatsapp } from 'react-icons/fa';
import { MdLocationOn, MdAccessTime } from 'react-icons/md';

const WHATSAPP = '+96176113022';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-white/5 mt-20">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
                <GiSoccerBall size={16} className="text-primary" />
              </div>
              <span className="text-gradient font-bold text-lg">AL-Jouma</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
              <MdLocationOn size={15} className="text-primary shrink-0" />
              <span>{t('locationFull')}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <MdAccessTime size={15} className="text-primary shrink-0" />
              <span>{t('openHours')}</span>
            </div>
          </div>

          {/* Links */}
          <div>
            <p className="text-white font-semibold text-sm mb-4">{t('quickLinks')}</p>
            <div className="flex flex-col gap-2">
              {[
                { to: '/', label: t('home') },
                { to: '/book', label: t('bookNow') },
                { to: '/login', label: t('login') },
                { to: '/signup', label: t('signup') },
              ].map(l => (
                <Link key={l.to} to={l.to}
                  className="text-gray-500 hover:text-white text-sm transition w-fit">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="text-white font-semibold text-sm mb-4">{t('contactUs')}</p>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] px-5 py-3 rounded-2xl hover:bg-[#25D366]/20 transition font-medium text-sm">
              <FaWhatsapp size={20} />
              {t('whatsappUs')}
            </a>
            <p className="text-gray-600 text-xs mt-3">{WHATSAPP}</p>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-gray-600 text-xs">
          <p>{t('allRightsReserved', { year: new Date().getFullYear() })}</p>
          <p>{t('locationFull')}</p>
        </div>
      </div>
    </footer>
  );
}

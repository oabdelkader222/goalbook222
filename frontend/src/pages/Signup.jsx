import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { GiSoccerBall } from 'react-icons/gi';

export default function Signup() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError(t('nameRequired'));
    if (!form.phone.trim()) return setError(t('phoneRequired'));
    setLoading(true);
    try {
      await register(form);
      navigate('/fields');
    } catch (err) {
      setError(err.response?.data?.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <GiSoccerBall size={48} className="text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-white">{t('createAccount')}</h1>
        </div>
        <div className="bg-card border border-border rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('name')} <span className="text-primary">*</span></label>
              <input
                type="text"
                required
                placeholder={t('namePlaceholder')}
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('phone')} <span className="text-primary">*</span></label>
              <input
                type="tel"
                required
                placeholder={t('phonePlaceholder')}
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('email')}</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('password')}</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50">
              {loading ? t('loading') : t('signup')}
            </button>
          </form>
          <p className="text-center text-gray-500 text-sm mt-6">
            {t('alreadyHaveAccount')} <Link to="/login" className="text-primary hover:underline">{t('login')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

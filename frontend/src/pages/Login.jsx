import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { GiSoccerBall } from 'react-icons/gi';

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'owner' ? '/owner/dashboard' : '/fields');
    } catch (err) {
      setError(err.response?.data?.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <GiSoccerBall size={48} className="text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-white">{t('welcomeBack')}</h1>
        </div>
        <div className="bg-card border border-border rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('email')}</label>
              <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">{t('password')}</label>
              <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50">
              {loading ? t('loading') : t('login')}
            </button>
          </form>
          <p className="text-center text-gray-500 text-sm mt-6">
            {t('dontHaveAccount')} <Link to="/signup" className="text-primary hover:underline">{t('signup')}</Link>
          </p>
          <div className="mt-4 text-center">
            <Link to="/admin"
              className="inline-block text-sm text-gray-500 border border-border rounded-xl px-4 py-2 hover:border-primary hover:text-primary transition">
              Owner Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

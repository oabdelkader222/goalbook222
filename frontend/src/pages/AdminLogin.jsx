import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/login', { password }, { withCredentials: true });
      navigate('/admin/dashboard');
    } catch {
      setError('Wrong password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-8">
        <h1 className="text-xl font-bold text-white mb-6 text-center">Admin Access</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)} autoFocus />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit"
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition">
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}

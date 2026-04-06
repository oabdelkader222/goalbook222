import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { MdCheck, MdClose, MdLogout, MdHistory } from 'react-icons/md';
import { MdRepeat } from 'react-icons/md';
import { to12h } from '../utils/time';

const isPast = (b) => {
  const now = new Date();
  const end = new Date(`${b.date}T${b.endTime}`);
  return end < now;
};

const getDays = (n = 21) => Array.from({ length: n }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d.toISOString().split('T')[0];
});

const today = () => new Date().toISOString().split('T')[0];

const paymentBadge = {
  pending: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/40',
  confirmed: 'bg-green-900/40 text-green-400 border-green-800/40',
};

const actionLabel = {
  booked: '📅 Booked',
  cancelled: '❌ Cancelled',
  recurring_booked: '🔁 Recurring',
};

export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const locale = isAr ? 'ar-LB' : 'en-US';

  const [bookings, setBookings] = useState([]);
  const [activity, setActivity] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today());
  const [tab, setTab] = useState('day');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const days = getDays(21);

  useEffect(() => {
    Promise.all([
      axios.get('/api/admin/bookings', { withCredentials: true }),
      axios.get('/api/admin/activity', { withCredentials: true }),
    ]).then(([b, a]) => {
      setBookings(b.data);
      setActivity(a.data);
    }).catch(() => navigate('/admin'))
      .finally(() => setLoading(false));
  }, []);

  const confirmPayment = async (id) => {
    await axios.put(`/api/admin/bookings/${id}/confirm`, {}, { withCredentials: true });
    setBookings(prev => prev.map(b => b._id === id ? { ...b, paymentStatus: 'confirmed' } : b));
  };

  const cancelBooking = async (id) => {
    await axios.put(`/api/admin/bookings/${id}/cancel`, {}, { withCredentials: true });
    setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
  };

  const logout = async () => {
    await axios.post('/api/admin/logout', {}, { withCredentials: true });
    navigate('/admin');
  };

  // Categorize
  const upcoming = bookings.filter(b => b.status !== 'cancelled' && !isPast(b));
  const past = bookings.filter(b => b.status !== 'cancelled' && isPast(b));
  const cancelled = bookings.filter(b => b.status === 'cancelled');
  const pendingPayment = upcoming.filter(b => b.paymentStatus === 'pending');
  const dayBookings = bookings.filter(b => b.date === selectedDate && b.status !== 'cancelled');

  const BookingCard = ({ b, showActions = true }) => (
    <div className={`bg-card border rounded-2xl p-4 ${b.status === 'cancelled' ? 'opacity-60 border-border' : 'border-border'}`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-white font-semibold">{b.customerName || b.customer?.name}</p>
            {b.recurringGroupId && (
              <span className="text-primary text-xs flex items-center gap-0.5"><MdRepeat size={12} /> Recurring</span>
            )}
          </div>
          <p className="text-primary text-sm font-medium">{b.customerPhone || b.customer?.phone}</p>
          <p className="text-gray-500 text-xs">{b.customer?.email}</p>
          <p className="text-gray-300 text-sm mt-1">
            {b.date} · {to12h(b.startTime)} → {to12h(b.endTime)}
          </p>
          <p className="text-primary font-bold">
            ${b.totalPrice}
            <span className="text-gray-600 text-xs font-normal ml-2">
              {b.paymentMethod === 'cash' ? '💵 Cash' : '💚 Whish'}
            </span>
          </p>
        </div>
        {showActions && b.status !== 'cancelled' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded-lg border ${paymentBadge[b.paymentStatus]}`}>
              {b.paymentStatus === 'pending' ? '⏳ Pending' : '✅ Paid'}
            </span>
            {b.paymentStatus === 'pending' && !isPast(b) && (
              <button onClick={() => confirmPayment(b._id)}
                className="flex items-center gap-1 bg-primary text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700 transition">
                <MdCheck size={16} /> Confirm
              </button>
            )}
            {!isPast(b) && (
              <button onClick={() => cancelBooking(b._id)}
                className="flex items-center gap-1 text-red-400 text-sm border border-red-900/40 px-3 py-2 rounded-lg hover:bg-red-900/10 transition">
                <MdClose size={16} /> Cancel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const Section = ({ title, items, color = 'text-white', showActions = true, emptyMsg }) => (
    <div className="mb-8">
      <h3 className={`font-semibold text-lg mb-3 ${color}`}>
        {title} <span className="text-gray-600 font-normal text-sm">({items.length})</span>
      </h3>
      {items.length === 0 ? (
        <p className="text-gray-600 text-sm py-4 text-center border border-border rounded-xl">{emptyMsg || 'None'}</p>
      ) : (
        <div className="space-y-3">
          {items.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
            .map(b => <BookingCard key={b._id} b={b} showActions={showActions} />)}
        </div>
      )}
    </div>
  );

  if (loading) return <div className="text-center py-20 text-gray-500">{t('loading')}</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">AL-Jouma</h1>
          <p className="text-gray-500 text-sm">{t('adminSubtitle')}</p>
        </div>
        <button onClick={logout}
          className="flex items-center gap-2 text-gray-400 hover:text-white border border-border px-4 py-2 rounded-xl transition text-sm">
          <MdLogout /> Logout
        </button>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-3 mb-8">
        {[
          { label: 'Upcoming', value: upcoming.length, color: 'text-white' },
          { label: 'Awaiting Payment', value: pendingPayment.length, color: pendingPayment.length > 0 ? 'text-yellow-400' : 'text-white', highlight: pendingPayment.length > 0 },
          { label: 'Cancelled', value: cancelled.length, color: 'text-red-400' },
        ].map((s, i) => (
          <div key={i} className={`flex items-center gap-2 px-4 py-2 rounded-xl border bg-card ${s.highlight ? 'border-yellow-700/50' : 'border-border'}`}>
            <span className={`text-xl font-bold ${s.color}`}>{s.value}</span>
            <span className="text-gray-500 text-sm">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { key: 'day', label: '📅 Day View' },
          { key: 'upcoming', label: '⚽ Upcoming' },
          { key: 'past', label: '🕐 Past' },
          { key: 'cancelled', label: '❌ Cancelled' },
          { key: 'activity', label: '📋 Activity' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm transition ${tab === t.key
              ? 'bg-primary text-white'
              : 'bg-card border border-border text-gray-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Day View */}
      {tab === 'day' && (
        <div>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6" style={{ scrollbarWidth: 'none' }}>
            {days.map((day, i) => {
              const d = new Date(day + 'T00:00:00');
              const count = bookings.filter(b => b.date === day && b.status !== 'cancelled').length;
              return (
                <button key={day} onClick={() => setSelectedDate(day)}
                  className={`flex-shrink-0 flex flex-col items-center w-16 py-3 rounded-2xl border transition relative
                    ${selectedDate === day ? 'bg-primary border-primary' : 'bg-card border-border hover:border-gray-500'}`}>
                  <span className="text-xs text-gray-400">{i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className="text-2xl font-bold text-white mt-1">{d.getDate()}</span>
                  <span className="text-xs text-gray-400">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
                  {count > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <h3 className="text-white font-semibold mb-4">
            {selectedDate === today() ? "Today's" : selectedDate} bookings
            <span className="text-gray-500 font-normal text-sm ml-2">({dayBookings.length})</span>
          </h3>
          {dayBookings.length === 0 ? (
            <p className="text-gray-600 text-center py-12 border border-border rounded-2xl">No bookings for this day</p>
          ) : (
            <div className="space-y-3">
              {[...dayBookings].sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map(b => <BookingCard key={b._id} b={b} />)}
            </div>
          )}
        </div>
      )}

      {/* Upcoming */}
      {tab === 'upcoming' && (
        <>
          <Section title="⏳ Awaiting Payment" items={pendingPayment} color="text-yellow-400"
            emptyMsg="No pending payments" />
          <Section title="✅ Confirmed" items={upcoming.filter(b => b.paymentStatus === 'confirmed')}
            color="text-green-400" emptyMsg="No confirmed bookings yet" />
        </>
      )}

      {/* Past */}
      {tab === 'past' && (
        <Section title="🕐 Past Games" items={past} color="text-gray-400" showActions={false}
          emptyMsg="No past games yet" />
      )}

      {/* Cancelled */}
      {tab === 'cancelled' && (
        <Section title="❌ Cancelled by Users" items={cancelled} color="text-red-400" showActions={false}
          emptyMsg="No cancelled bookings" />
      )}

      {/* Activity */}
      {tab === 'activity' && (
        <div className="space-y-2">
          {activity.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No activity yet.</p>
          ) : activity.map(log => (
            <div key={log._id} className="bg-card border border-border rounded-xl px-5 py-3 flex items-center justify-between">
              <div>
                <span className="text-white text-sm font-medium">{actionLabel[log.action] || log.action}</span>
                <span className="text-gray-500 text-sm ml-2">by {log.user?.name || 'Unknown'}</span>
                {log.user?.phone && <span className="text-gray-600 text-xs ml-2">({log.user.phone})</span>}
                {log.details && <p className="text-gray-500 text-xs mt-0.5">{log.details}</p>}
              </div>
              <span className="text-gray-600 text-xs whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

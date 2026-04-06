import { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { GiSoccerBall } from 'react-icons/gi';
import { MdRepeat, MdClose } from 'react-icons/md';
import { to12h } from '../utils/time';
import Footer from '../components/Footer';

const paymentColor = { pending: 'text-yellow-400', confirmed: 'text-green-400' };
const statusColor = { upcoming: 'text-blue-400', completed: 'text-gray-500', cancelled: 'text-red-400' };

export default function MyBookings() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/bookings/mine', { withCredentials: true })
      .then(res => setBookings(res.data))
      .finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    await axios.put(`/api/bookings/${id}/cancel`, {}, { withCredentials: true });
    setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
  };

  const cancelRecurring = async (groupId) => {
    if (!confirm(t('cancelRecurringConfirm'))) return;
    await axios.put(`/api/bookings/recurring/${groupId}/cancel`, {}, { withCredentials: true });
    setBookings(prev => prev.map(b =>
      b.recurringGroupId === groupId && b.status === 'upcoming' ? { ...b, status: 'cancelled' } : b
    ));
  };

  if (loading) return <div className="text-center py-20 text-gray-500">{t('loading')}</div>;

  // Group recurring bookings together
  const groups = {};
  const singles = [];
  bookings.forEach(b => {
    if (b.recurringGroupId) {
      if (!groups[b.recurringGroupId]) groups[b.recurringGroupId] = [];
      groups[b.recurringGroupId].push(b);
    } else {
      singles.push(b);
    }
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-white mb-8">{t('myBookings')}</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <GiSoccerBall size={60} className="mx-auto mb-4 opacity-20" />
          <p>{t('noBookings')}</p>
        </div>
      ) : (
        <div className="space-y-4">

          {/* Recurring groups */}
          {Object.entries(groups).map(([groupId, items]) => {
            const upcoming = items.filter(b => b.status === 'upcoming');
            const first = items[0];
            return (
              <div key={groupId} className="bg-card border border-primary/20 rounded-2xl overflow-hidden">
                {/* Group header */}
                <div className="flex items-center justify-between px-5 py-3 bg-primary/5 border-b border-primary/20">
                  <div className="flex items-center gap-2 text-primary">
                    <MdRepeat size={18} />
                    <span className="text-sm font-semibold">{t('recurringSessions', { count: items.length })}</span>
                  </div>
                  {upcoming.length > 0 && (
                    <button onClick={() => cancelRecurring(groupId)}
                      className="text-red-400 text-xs border border-red-900/40 px-3 py-1 rounded-lg hover:bg-red-900/10 transition flex items-center gap-1">
                      <MdClose size={14} /> {t('cancelAllUpcoming')}
                    </button>
                  )}
                </div>
                {/* Sessions list */}
                <div className="divide-y divide-border">
                  {items.map(b => (
                    <div key={b._id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-white text-sm font-medium">{b.date}</p>
                        <p className="text-gray-400 text-xs">{to12h(b.startTime, t)} → {to12h(b.endTime, t)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {b.status !== 'cancelled' && (
                          <span className={`text-xs ${paymentColor[b.paymentStatus]}`}>{t(b.paymentStatus)}</span>
                        )}
                        <span className={`text-xs ${statusColor[b.status]}`}>{t(b.status)}</span>
                        {b.status === 'upcoming' && (
                          <button onClick={() => cancel(b._id)}
                            className="text-red-400 hover:text-red-300 transition">
                            <MdClose size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Total */}
                <div className="px-5 py-3 border-t border-border flex justify-between text-sm">
                  <span className="text-gray-500">{t('totalSessions', { count: items.length })}</span>
                  <span className="text-primary font-bold">${first.totalPrice * items.length}</span>
                </div>
              </div>
            );
          })}

          {/* Single bookings */}
          {singles.map(b => (
            <div key={b._id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <p className="text-white font-semibold text-lg">{t('appName')}</p>
                  <p className="text-gray-400 text-sm">{b.date} · {to12h(b.startTime, t)} → {to12h(b.endTime, t)}</p>
                  <p className="text-primary font-bold mt-1">${b.totalPrice}</p>
                </div>
                <div className="flex flex-col items-start md:items-end gap-2">
                  <span className={`text-sm font-medium ${statusColor[b.status]}`}>{t(b.status)}</span>
                  {b.status !== 'cancelled' && (
                    <span className={`text-sm ${paymentColor[b.paymentStatus]}`}>{t(b.paymentStatus)}</span>
                  )}
                  {b.status === 'upcoming' && b.paymentStatus === 'pending' && b.paymentMethod !== 'cash' && (
                    <div className="text-xs bg-dark border border-border rounded-lg px-3 py-2 text-gray-400">
                      {t('whishInstructions', { amount: b.totalPrice, number: b.whishNumber })}
                    </div>
                  )}
                  {b.status === 'upcoming' && (
                    <button onClick={() => cancel(b._id)}
                      className="text-red-400 hover:text-red-300 text-sm border border-red-900/40 px-3 py-1 rounded-lg transition">
                      {t('cancelBooking')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Footer />
    </div>
  );
}

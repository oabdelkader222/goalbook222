import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { MdChevronLeft, MdChevronRight, MdClose, MdRepeat } from 'react-icons/md';
import { to12h, addTime } from '../utils/time';
import FootballCelebration from '../components/FootballCelebration';
import Footer from '../components/Footer';

const SLOTS = [
  '10:00','10:30','11:00','11:30','12:00','12:30',
  '13:00','13:30','14:00','14:30','15:00','15:30',
  '16:00','16:30','17:00','17:30','18:00','18:30',
  '19:00','19:30','20:00','20:30','21:00','21:30',
  '22:00','22:30','23:00',
];


const getDays = (count = 21) => {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });
};

const formatDay = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return {
    dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
  };
};

const WEEKDAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WEEKDAYS_AR = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

export default function Book() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const { user } = useAuth();
  const navigate = useNavigate();
  const daysRef = useRef(null);

  const days = getDays(21);
  const [selectedDate, setSelectedDate] = useState(days[0]);
  const [duration, setDuration] = useState(1.5);
  const [startTime, setStartTime] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [step, setStep] = useState('select'); // select | recurring | payment | done
  const [booking, setBooking] = useState(null);
  const [recurringResult, setRecurringResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Recurring state
  const [recurring, setRecurring] = useState(false);
  const [weeks, setWeeks] = useState(4);
  const [paymentMethod, setPaymentMethod] = useState('whish');
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    setStartTime('');
    axios.get(`/api/bookings/slots?date=${selectedDate}`)
      .then(res => setBookedSlots(res.data));
  }, [selectedDate]);

  useEffect(() => { setStartTime(''); }, [duration]);

  const isSlotTaken = (slot) => {
    const end = addTime(slot, duration);
    return bookedSlots.some(b => slot < b.endTime && end > b.startTime);
  };

  const scrollDays = (dir) => daysRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });

  const handleBook = async () => {
    if (!user) return navigate('/login');
    setError('');
    setLoading(true);
    try {
      if (recurring) {
        const res = await axios.post('/api/bookings/recurring', {
          startDate: selectedDate, startTime, duration, weeks,
        }, { withCredentials: true });
        setRecurringResult(res.data);
        setStep('done');
      } else {
        const res = await axios.post('/api/bookings', {
          date: selectedDate, startTime, duration, paymentMethod,
        }, { withCredentials: true });
        setBooking(res.data);
        setStep('payment');
      }
    } catch (err) {
      setError(err.response?.data?.message || t('slotTaken'));
    } finally {
      setLoading(false);
    }
  };

  const price = duration === 1 ? 10 : 16;
  const dayIndex = new Date(selectedDate + 'T00:00:00').getDay();
  const selectedWeekday = isAr ? WEEKDAYS_AR[dayIndex] : WEEKDAYS_EN[dayIndex];

  if (step === 'payment' && booking) return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="bg-card border border-border rounded-3xl p-8">
        {paymentMethod === 'whish' ? (
          <>
            <div className="text-5xl mb-4">💚</div>
            <h2 className="text-white font-bold text-2xl mb-2">{t('payViaWhish')}</h2>
            <p className="text-gray-400 mb-6">{t('whishInstructions', { amount: booking.totalPrice, number: booking.whishNumber })}</p>
            <div className="bg-dark border border-primary/30 rounded-2xl p-6 mb-6">
              <p className="text-gray-500 text-sm mb-1">{t('whishNumber')}</p>
              <p className="text-primary text-4xl font-bold tracking-widest">{booking.whishNumber}</p>
              <p className="text-white text-3xl font-bold mt-3">${booking.totalPrice}</p>
            </div>
            <button onClick={() => { setStep('done'); setCelebrate(true); }}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition mb-3">
              {t('iHavePaid')}
            </button>
          </>
        ) : (
          <>
            <div className="text-5xl mb-4">💵</div>
            <h2 className="text-white font-bold text-2xl mb-2">{t('payAtField')}</h2>
            <p className="text-gray-400 mb-6">{t('cashDesc')} — <span className="text-primary font-bold">${booking.totalPrice}</span></p>
            <div className="bg-dark border border-border rounded-2xl p-5 mb-6 text-left">
              <p className="text-gray-500 text-sm">{t('bookingSummary')}</p>
              <p className="text-white font-semibold mt-1">{booking.date}</p>
              <p className="text-gray-400">{to12h(booking.startTime, t)} → {to12h(booking.endTime, t)}</p>
            </div>
            <button onClick={() => { setStep('done'); setCelebrate(true); }}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition mb-3">
              {t('gotIt')}
            </button>
          </>
        )}
        <button onClick={async () => {
            // cancel the booking and go back
            await axios.put(`/api/bookings/${booking._id}/cancel`, {}, { withCredentials: true });
            setBooking(null);
            setStep('select');
          }}
          className="w-full text-gray-500 hover:text-white text-sm py-2 transition">
          {t('goBack')}
        </button>
      </div>
    </div>
  );

  if (step === 'done') return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <FootballCelebration show={celebrate} />
      <div className="bg-card border border-primary/30 rounded-3xl p-10">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-white font-bold text-2xl mb-3">{t('bookingDone')}</h2>
        {recurringResult ? (
          <div className="text-gray-400 mb-8 space-y-1">
            <p className="text-green-400 font-semibold">{t('sessionsBooked', { count: recurringResult.created.length, day: selectedWeekday })}</p>
            {recurringResult.conflicts.length > 0 && (
              <p className="text-yellow-500 text-sm">{t('skippedDates', { count: recurringResult.conflicts.length })}: {recurringResult.conflicts.join(', ')}</p>
            )}
            <p className="text-gray-500 text-sm mt-2">Total: ${recurringResult.created.length * price}</p>
          </div>
        ) : (
          <p className="text-gray-400 mb-8">{t('bookingDoneDesc')}</p>
        )}
        <button onClick={() => navigate('/my-bookings')}
          className="bg-primary text-white px-10 py-3 rounded-xl font-semibold hover:bg-green-700 transition">
          {t('myBookings')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 pb-56">
      <h1 className="text-3xl font-bold text-white mb-8">{t('bookNow')}</h1>

      {/* Duration */}
      <div className="mb-8">
        <p className="text-gray-400 text-sm mb-3">{t('selectDuration')}</p>
        <div className="grid grid-cols-2 gap-3">
          {[{ val: 1, labelKey: 'oneHour', price: '$10' }, { val: 1.5, labelKey: 'oneHalfHour', price: '$16' }].map(opt => (
            <button key={opt.val} onClick={() => setDuration(opt.val)}
              className={`py-4 px-5 rounded-2xl border text-left transition ${duration === opt.val
                ? 'bg-primary/10 border-primary text-white'
                : 'border-border text-gray-400 hover:border-gray-600'}`}>
              <p className="font-semibold">{t(opt.labelKey)}</p>
              <p className={`text-2xl font-bold mt-1 ${duration === opt.val ? 'text-primary' : 'text-gray-500'}`}>{opt.price}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Day selector */}
      <div className="mb-8">
        <p className="text-gray-400 text-sm mb-3">{t('selectDate')}</p>
        <div className="relative">
          <button onClick={() => scrollDays(-1)}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-dark border border-border rounded-full p-1 text-gray-400 hover:text-white -ml-4">
            <MdChevronLeft size={20} />
          </button>
          <div ref={daysRef} className="flex gap-3 overflow-x-auto px-2 py-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {days.map((day, i) => {
              const { dayName, dayNum, month } = formatDay(day);
              const isSelected = selectedDate === day;
              return (
                <button key={day} onClick={() => setSelectedDate(day)}
                  className={`flex-shrink-0 flex flex-col items-center w-16 py-3 rounded-2xl border transition
                    ${isSelected ? 'bg-primary border-primary text-white' : 'bg-card border-border text-gray-400 hover:border-gray-500'}`}>
                  <span className="text-xs font-medium">{i === 0 ? t('today') : dayName}</span>
                  <span className="text-2xl font-bold mt-1 text-white">{dayNum}</span>
                  <span className="text-xs mt-0.5">{month}</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => scrollDays(1)}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-dark border border-border rounded-full p-1 text-gray-400 hover:text-white -mr-4">
            <MdChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Time slots */}
      <div className="mb-6">
        <p className="text-gray-400 text-sm mb-3">{t('selectStartTime')}</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {SLOTS.map(slot => {
            const taken = isSlotTaken(slot);
            const selected = startTime === slot;
            return (
              <button key={slot} disabled={taken}
                onClick={() => setStartTime(selected ? '' : slot)}
                className={`py-3 rounded-2xl text-sm font-semibold transition flex flex-col items-center relative
                  ${taken
                    ? 'bg-red-950/30 border border-red-900/30 text-red-800 cursor-not-allowed'
                    : selected
                    ? 'bg-primary border border-primary text-white shadow-lg shadow-green-900/30'
                    : 'bg-card border border-border text-gray-300 hover:border-primary/50 hover:text-white'}`}>
                {selected && (
                  <span className="absolute top-1 right-1 text-green-200 opacity-70"><MdClose size={12} /></span>
                )}
                <span>{to12h(slot, t)}</span>
                {selected && <span className="text-xs mt-0.5 text-green-200">→ {to12h(addTime(slot, duration))}</span>}
                {taken && <span className="text-xs mt-0.5 text-red-800">{t('taken')}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recurring toggle — only shown after slot is selected */}
      {startTime && (
        <div className="mb-4">
          <button onClick={() => setRecurring(!recurring)}
            className={`flex items-center gap-3 w-full p-4 rounded-2xl border transition ${recurring ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}>
            <MdRepeat size={22} className={recurring ? 'text-primary' : 'text-gray-500'} />
            <div className="text-left">
              <p className={`font-semibold text-sm ${recurring ? 'text-white' : 'text-gray-400'}`}>{t('repeatEvery', { day: selectedWeekday })}</p>
              <p className="text-xs text-gray-500">{t('repeatDesc')}</p>
            </div>
            <div className={`ml-auto w-10 h-5 rounded-full transition ${recurring ? 'bg-primary' : 'bg-gray-700'} flex items-center`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${recurring ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
          </button>

          {recurring && (
            <div className="mt-3 bg-card border border-border rounded-2xl p-4">
              <p className="text-gray-400 text-sm mb-3">{t('howManyWeeks')}</p>
              <div className="flex gap-2 flex-wrap">
                {[2, 4, 6, 8, 12].map(w => (
                  <button key={w} onClick={() => setWeeks(w)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${weeks === w ? 'bg-primary text-white' : 'bg-dark border border-border text-gray-400 hover:text-white'}`}>
                    {w} {t('weeks')}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Total: {weeks} sessions · ${price * weeks} · Every {selectedWeekday} {to12h(startTime, t)}–{to12h(addTime(startTime, duration))}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Sticky confirm bar */}
      {startTime && (
        <div className="fixed bottom-4 left-0 right-0 px-4 max-w-2xl mx-auto">
          <div className="bg-card border border-primary/40 rounded-2xl p-4 shadow-2xl shadow-black/60 space-y-3">

            {/* Payment method toggle — inside bar so user can't miss it */}
            {!recurring && (
              <div>
                <p className="text-gray-500 text-xs mb-2">{t('paymentMethod')}</p>
                <div className="flex gap-2">
                  {[
                    { val: 'whish', icon: '💚', label: 'Whish' },
                    { val: 'cash', icon: '💵', labelKey: 'cashLabel' },
                  ].map(opt => (
                    <button key={opt.val} onClick={() => setPaymentMethod(opt.val)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl border text-sm font-semibold transition
                        ${paymentMethod === opt.val
                          ? 'bg-primary/20 border-primary text-white'
                          : 'border-border text-gray-500 hover:border-gray-500 hover:text-white'}`}>
                      <span>{opt.icon}</span>
                      <span>{opt.val === 'whish' ? 'Whish' : t(opt.labelKey)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Booking info + confirm button */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-semibold">{to12h(startTime, t)} → {to12h(addTime(startTime, duration))}</p>
                <p className="text-gray-500 text-sm">{selectedDate}{recurring ? ` · ${weeks}×` : ''}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-primary text-2xl font-bold">${recurring ? price * weeks : price}</p>
                <button onClick={handleBook} disabled={loading}
                  className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50">
                  {loading ? '...' : recurring ? t('bookAll') : t('confirmBooking')}
                </button>
              </div>
            </div>

          </div>
          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
        </div>
      )}
      <Footer />
    </div>
  );
}

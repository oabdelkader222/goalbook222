const router = require('express').Router();
const { v4: uuidv4 } = require('crypto').randomUUID ? require('crypto') : { v4: () => Math.random().toString(36).slice(2) };
const crypto = require('crypto');
const Booking = require('../models/Booking');
const ActivityLog = require('../models/ActivityLog');
const { protect } = require('../middleware/auth');

const PRICES = { 1: 10, 1.5: 16 };

const addTime = (time, hours) => {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + hours * 60;
  const rh = Math.floor(total / 60) % 24;
  const rm = total % 60;
  return `${String(rh).padStart(2, '0')}:${String(rm).padStart(2, '0')}`;
};

const getNextWeekday = (weekday, fromDate, weekOffset) => {
  const date = new Date(fromDate);
  date.setDate(date.getDate() + weekOffset * 7);
  return date.toISOString().split('T')[0];
};

const hasConflict = async (date, startTime, endTime, excludeId = null) => {
  const query = {
    date,
    status: { $ne: 'cancelled' },
    $or: [{ startTime: { $lt: endTime }, endTime: { $gt: startTime } }],
  };
  if (excludeId) query._id = { $ne: excludeId };
  return await Booking.findOne(query);
};

// Get booked slots for a date (public)
router.get('/slots', async (req, res) => {
  const { date } = req.query;
  try {
    const bookings = await Booking.find({ date, status: { $ne: 'cancelled' } })
      .select('startTime endTime');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create single booking
router.post('/', protect, async (req, res) => {
  const { date, startTime, duration, paymentMethod } = req.body;
  const dur = parseFloat(duration);
  if (![1, 1.5].includes(dur))
    return res.status(400).json({ message: 'Duration must be 1 or 1.5 hours' });

  const endTime = addTime(startTime, dur);
  const totalPrice = PRICES[dur];

  try {
    if (await hasConflict(date, startTime, endTime))
      return res.status(400).json({ message: 'This slot is already booked' });

    const booking = await Booking.create({
      customer: req.user._id, date, startTime, endTime,
      duration: dur, totalPrice, whishNumber: process.env.FIELD_WHISH,
      customerName: req.user.name, customerPhone: req.user.phone,
      paymentMethod: paymentMethod || 'whish',
    });

    await ActivityLog.create({
      user: req.user._id, action: 'booked', bookingId: booking._id,
      details: `${date} · ${startTime}–${endTime}`,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create recurring bookings
router.post('/recurring', protect, async (req, res) => {
  const { startDate, startTime, duration, weeks } = req.body;
  const dur = parseFloat(duration);
  const weeksCount = parseInt(weeks);

  if (![1, 1.5].includes(dur))
    return res.status(400).json({ message: 'Invalid duration' });
  if (weeksCount < 1 || weeksCount > 12)
    return res.status(400).json({ message: 'Weeks must be between 1 and 12' });

  const endTime = addTime(startTime, dur);
  const totalPrice = PRICES[dur];
  const groupId = crypto.randomBytes(8).toString('hex');
  const created = [];
  const conflicts = [];

  for (let i = 0; i < weeksCount; i++) {
    const date = getNextWeekday(null, startDate, i);
    if (await hasConflict(date, startTime, endTime)) {
      conflicts.push(date);
    } else {
      const booking = await Booking.create({
        customer: req.user._id, date, startTime, endTime,
        duration: dur, totalPrice, whishNumber: process.env.FIELD_WHISH,
        customerName: req.user.name,
        customerPhone: req.user.phone,
        recurringGroupId: groupId,
      });
      created.push(booking);
    }
  }

  await ActivityLog.create({
    user: req.user._id, action: 'recurring_booked',
    details: `${weeksCount} weeks · ${startTime}–${endTime} · ${created.length} booked, ${conflicts.length} skipped`,
  });

  res.status(201).json({ created, conflicts, groupId });
});

// My bookings
router.get('/mine', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id }).sort({ date: -1, startTime: 1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel single booking
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    booking.status = 'cancelled';
    await booking.save();

    await ActivityLog.create({
      user: req.user._id, action: 'cancelled', bookingId: booking._id,
      details: `${booking.date} · ${booking.startTime}–${booking.endTime}`,
    });

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel all in recurring group
router.put('/recurring/:groupId/cancel', protect, async (req, res) => {
  try {
    await Booking.updateMany(
      { recurringGroupId: req.params.groupId, customer: req.user._id, status: 'upcoming' },
      { status: 'cancelled' }
    );
    await ActivityLog.create({
      user: req.user._id, action: 'cancelled',
      details: `Cancelled recurring group ${req.params.groupId}`,
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

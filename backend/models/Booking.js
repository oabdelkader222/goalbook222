const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  duration: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  customerName: { type: String },
  customerPhone: { type: String },
  whishNumber: { type: String },
  paymentMethod: { type: String, enum: ['whish', 'cash'], default: 'whish' },
  paymentStatus: { type: String, enum: ['pending', 'confirmed'], default: 'pending' },
  status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
  recurringGroupId: { type: String, default: null }, // links recurring bookings together
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);

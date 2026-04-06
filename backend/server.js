require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));

// Field info endpoint (public)
app.get('/api/field', (req, res) => {
  res.json({
    name: process.env.FIELD_NAME,
    location: process.env.FIELD_LOCATION,
    whish: process.env.FIELD_WHISH,
    open: process.env.FIELD_OPEN,
    close: process.env.FIELD_CLOSE,
    pricing: [
      { duration: 1, label: '1 hour', price: 10 },
      { duration: 1.5, label: '1.5 hours', price: 16 },
    ]
  });
});

app.get('/', (req, res) => res.send('GoalBook API running'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
  })
  .catch(err => console.error('MongoDB error:', err));

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(morgan('dev'));
app.use(express.json());

// In-memory database
const users = [];
const signals = [
  { id: 1, pair: 'BTC/USDT', type: 'LONG', entryPrice: 43250, exitPrice: 44100, pnl: 1.96, status: 'CLOSED', date: '2024-03-10' },
  { id: 2, pair: 'ETH/USDT', type: 'SHORT', entryPrice: 2650, exitPrice: 2580, pnl: 2.64, status: 'CLOSED', date: '2024-03-10' },
  { id: 3, pair: 'SOL/USDT', type: 'LONG', entryPrice: 98.50, exitPrice: 103.20, pnl: 4.77, status: 'CLOSED', date: '2024-03-09' },
];

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString() });
});

// Register
app.post('/api/auth/register', (req, res) => {
  const { email, password, firstName, lastName, plan } = req.body;
  const user = { 
    id: Date.now(), 
    email, 
    firstName, 
    lastName, 
    plan, 
    trialEnd: new Date(Date.now() + 15*24*60*60*1000), 
    isPaid: false 
  };
  users.push(user);
  res.json({ success: true, user: { ...user, password: undefined } });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'User not found' });
  res.json({ success: true, token: 'mock-token-' + user.id, user });
});

// Get current user
app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token' });
  res.json({ success: true, user: users[0] || null });
});

// Payment - Ziina
app.post('/api/payment/subscribe', (req, res) => {
  const { plan, isTest = true } = req.body;
  const prices = { starter: 180, pro: 365 };
  const amount = prices[plan] || 180;
  
  // Ziina test URL
  res.json({ 
    success: true, 
    paymentIntentId: 'pi_' + Date.now(),
    redirectUrl: `https://pay.ziina.com/test?amount=${amount}&plan=${plan}&test=true`,
    amount,
    currency: 'AED'
  });
});

// Get signals
app.get('/api/signal/history', (req, res) => {
  res.json({ success: true, signals });
});

app.get('/api/signal/active', (req, res) => {
  res.json({ success: true, signals: signals.filter(s => s.status === 'ACTIVE') });
});

// Admin - Get users
app.get('/api/admin/users', (req, res) => {
  res.json({ success: true, users, total: users.length });
});

// Admin - Get stats
app.get('/api/admin/stats', (req, res) => {
  res.json({ 
    success: true, 
    data: {
      totalUsers: users.length,
      trialUsers: users.filter(u => !u.isPaid).length,
      paidUsers: users.filter(u => u.isPaid).length
    }
  });
});

app.listen(PORT, () => console.log(`WinJustWin API running on port ${PORT}`));

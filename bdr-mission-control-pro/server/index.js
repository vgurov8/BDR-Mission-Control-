require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { getPool } = require('../lib/db');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Verify DB connection on startup
getPool().query('SELECT 1').then(() => {
  console.log('Connected to Supabase/PostgreSQL');
}).catch(err => {
  console.error('DB connection failed:', err.message);
});

app.use('/api/aes',             require('./routes/aes'));
app.use('/api/accounts',        require('./routes/accounts'));
app.use('/api/stakeholders',    require('./routes/stakeholders'));
app.use('/api/external-update', require('./routes/external'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), db: 'supabase/postgresql' });
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`BDR Mission Control API → http://localhost:${PORT}`);
});

const express = require('express');
const router = express.Router();
const { getDb, withTransaction } = require('../db');

// GET /api/accounts?ae_id=&page=&limit=&status=&search=
router.get('/', (req, res) => {
  const db = getDb();
  const { ae_id, page = 1, limit = 50, status, search } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions = [];
  const params = {};

  if (ae_id) { conditions.push('ae_id = @ae_id'); params.ae_id = ae_id; }
  if (status) { conditions.push('status = @status'); params.status = status; }
  if (search) { conditions.push('name LIKE @search'); params.search = `%${search}%`; }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) as cnt FROM accounts ${where}`).get(params).cnt;
  const accounts = db.prepare(`
    SELECT * FROM accounts ${where}
    ORDER BY
      CASE WHEN priority = 'HIGH' THEN 1 WHEN priority = 'MEDIUM' THEN 2 ELSE 3 END,
      CASE WHEN next_step_date < date('now') AND next_step_date IS NOT NULL THEN 0 ELSE 1 END,
      next_step_date ASC
    LIMIT @limit OFFSET @offset
  `).all({ ...params, limit: parseInt(limit), offset });

  res.json({ accounts, total, page: parseInt(page), limit: parseInt(limit) });
});

// GET /api/accounts/:id — single account with stakeholders
router.get('/:id', (req, res) => {
  const db = getDb();
  const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.params.id);
  if (!account) return res.status(404).json({ error: 'Account not found' });

  const stakeholders = db.prepare(`
    SELECT * FROM stakeholders WHERE account_id = ?
    ORDER BY hierarchy_level ASC, name ASC
  `).all(req.params.id);

  res.json({ ...account, stakeholders });
});

// POST /api/accounts — create account
router.post('/', (req, res) => {
  const db = getDb();
  const { ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes } = req.body;
  if (!ae_id || !name) return res.status(400).json({ error: 'ae_id and name required' });

  const insert = db.prepare(`
    INSERT INTO accounts (ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes)
    VALUES (@ae_id, @name, @macro_goal, @priority, @status, @next_step, @next_step_date, @notes)
  `);
  const result = insert.run({ ae_id, name, macro_goal, priority: priority || 'MEDIUM', status: status || 'ACTIVE', next_step, next_step_date, notes });
  const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(account);
});

// PATCH /api/accounts/:id — partial update with timestamp
router.patch('/:id', (req, res) => {
  const db = getDb();
  const allowed = ['name','macro_goal','priority','status','next_step','next_step_date','notes'];
  const updates = Object.entries(req.body)
    .filter(([k]) => allowed.includes(k))
    .map(([k]) => `${k} = @${k}`)
    .join(', ');

  if (!updates) return res.status(400).json({ error: 'No valid fields to update' });

  const stmt = db.prepare(`UPDATE accounts SET ${updates}, updated_at = datetime('now') WHERE id = @id`);
  stmt.run({ ...req.body, id: req.params.id });
  const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.params.id);
  res.json(account);
});

// DELETE /api/accounts/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM accounts WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// GET /api/stakeholders?account_id=
router.get('/', (req, res) => {
  const db = getDb();
  const { account_id } = req.query;
  if (!account_id) return res.status(400).json({ error: 'account_id required' });

  const stakeholders = db.prepare(`
    SELECT * FROM stakeholders WHERE account_id = ?
    ORDER BY hierarchy_level ASC, name ASC
  `).all(account_id);
  res.json(stakeholders);
});

// GET /api/stakeholders/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const sh = db.prepare('SELECT * FROM stakeholders WHERE id = ?').get(req.params.id);
  if (!sh) return res.status(404).json({ error: 'Stakeholder not found' });
  res.json(sh);
});

// POST /api/stakeholders
router.post('/', (req, res) => {
  const db = getDb();
  const { account_id, name, title, hierarchy_level, status, email, linkedin_url, notes } = req.body;
  if (!account_id || !name) return res.status(400).json({ error: 'account_id and name required' });

  const result = db.prepare(`
    INSERT INTO stakeholders (account_id, name, title, hierarchy_level, status, email, linkedin_url, notes)
    VALUES (@account_id, @name, @title, @hierarchy_level, @status, @email, @linkedin_url, @notes)
  `).run({ account_id, name, title, hierarchy_level: hierarchy_level || 3, status: status || 'UNKNOWN', email, linkedin_url, notes });

  const sh = db.prepare('SELECT * FROM stakeholders WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(sh);
});

// PATCH /api/stakeholders/:id
router.patch('/:id', (req, res) => {
  const db = getDb();
  const allowed = ['name','title','hierarchy_level','status','email','linkedin_url','notes'];
  const updates = Object.entries(req.body)
    .filter(([k]) => allowed.includes(k))
    .map(([k]) => `${k} = @${k}`)
    .join(', ');

  if (!updates) return res.status(400).json({ error: 'No valid fields to update' });

  db.prepare(`UPDATE stakeholders SET ${updates}, updated_at = datetime('now') WHERE id = @id`)
    .run({ ...req.body, id: req.params.id });

  const sh = db.prepare('SELECT * FROM stakeholders WHERE id = ?').get(req.params.id);
  res.json(sh);
});

// DELETE /api/stakeholders/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM stakeholders WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// GET /api/aes — all AEs with account summary stats
router.get('/', (req, res) => {
  const db = getDb();
  const aes = db.prepare(`
    SELECT
      a.id, a.name, a.avatar_initials, a.color_accent,
      COUNT(acc.id) AS total_accounts,
      SUM(CASE WHEN acc.status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_accounts,
      SUM(CASE WHEN acc.status = 'CLOSED_WON' THEN 1 ELSE 0 END) AS won_accounts,
      SUM(CASE WHEN acc.status = 'STALLED' THEN 1 ELSE 0 END) AS stalled_accounts,
      SUM(CASE WHEN acc.next_step_date < date('now') AND acc.next_step_date IS NOT NULL AND acc.status NOT IN ('CLOSED_WON','CLOSED_LOST') THEN 1 ELSE 0 END) AS overdue_count
    FROM aes a
    LEFT JOIN accounts acc ON acc.ae_id = a.id
    GROUP BY a.id
    ORDER BY a.name
  `).all();
  res.json(aes);
});

// GET /api/aes/:id — single AE detail
router.get('/:id', (req, res) => {
  const db = getDb();
  const ae = db.prepare('SELECT * FROM aes WHERE id = ?').get(req.params.id);
  if (!ae) return res.status(404).json({ error: 'AE not found' });
  res.json(ae);
});

// PATCH /api/aes/:id — update AE fields
router.patch('/:id', (req, res) => {
  const db = getDb();
  const { name, color_accent } = req.body;
  const update = db.prepare(`
    UPDATE aes SET name = COALESCE(@name, name), color_accent = COALESCE(@color_accent, color_accent)
    WHERE id = @id
  `);
  update.run({ id: req.params.id, name, color_accent });
  const ae = db.prepare('SELECT * FROM aes WHERE id = ?').get(req.params.id);
  res.json(ae);
});

module.exports = router;

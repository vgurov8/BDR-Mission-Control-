const express = require('express');
const router = express.Router();
const { getPool } = require('../../lib/db');

router.get('/', async (req, res) => {
  try {
    const { rows } = await getPool().query(`
      SELECT
        a.id, a.name, a.avatar_initials, a.color_accent,
        COUNT(acc.id)::int                                                                            AS total_accounts,
        SUM(CASE WHEN acc.status = 'ACTIVE'     THEN 1 ELSE 0 END)::int                             AS active_accounts,
        SUM(CASE WHEN acc.status = 'CLOSED_WON' THEN 1 ELSE 0 END)::int                             AS won_accounts,
        SUM(CASE WHEN acc.status = 'STALLED'    THEN 1 ELSE 0 END)::int                             AS stalled_accounts,
        SUM(CASE WHEN acc.next_step_date < CURRENT_DATE
                  AND acc.next_step_date IS NOT NULL
                  AND acc.status NOT IN ('CLOSED_WON','CLOSED_LOST') THEN 1 ELSE 0 END)::int        AS overdue_count
      FROM aes a
      LEFT JOIN accounts acc ON acc.ae_id = a.id
      GROUP BY a.id ORDER BY a.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await getPool().query('SELECT * FROM aes WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'AE not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id', async (req, res) => {
  const { name, color_accent } = req.body;
  try {
    await getPool().query(
      'UPDATE aes SET name = COALESCE($1, name), color_accent = COALESCE($2, color_accent) WHERE id = $3',
      [name || null, color_accent || null, req.params.id]
    );
    const { rows } = await getPool().query('SELECT * FROM aes WHERE id = $1', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

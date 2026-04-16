const express = require('express');
const router = express.Router();
const { getPool } = require('../../lib/db');

router.get('/', async (req, res) => {
  const { ae_id, page = 1, limit = 25, status, search } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const conditions = [], params = [];

  if (ae_id)  { params.push(ae_id);         conditions.push(`ae_id = $${params.length}`); }
  if (status) { params.push(status);         conditions.push(`status = $${params.length}`); }
  if (search) { params.push(`%${search}%`);  conditions.push(`name ILIKE $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  try {
    const countRes = await getPool().query(`SELECT COUNT(*)::int AS cnt FROM accounts ${where}`, params);
    params.push(parseInt(limit)); params.push(offset);
    const { rows } = await getPool().query(`
      SELECT * FROM accounts ${where}
      ORDER BY
        CASE WHEN priority='HIGH' THEN 1 WHEN priority='MEDIUM' THEN 2 ELSE 3 END,
        CASE WHEN next_step_date < CURRENT_DATE AND next_step_date IS NOT NULL THEN 0 ELSE 1 END,
        next_step_date ASC NULLS LAST
      LIMIT $${params.length-1} OFFSET $${params.length}
    `, params);
    res.json({ accounts: rows, total: countRes.rows[0].cnt, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const accRes = await getPool().query('SELECT * FROM accounts WHERE id = $1', [req.params.id]);
    if (!accRes.rows[0]) return res.status(404).json({ error: 'Account not found' });
    const shRes = await getPool().query(
      'SELECT * FROM stakeholders WHERE account_id = $1 ORDER BY hierarchy_level, name', [req.params.id]
    );
    res.json({ ...accRes.rows[0], stakeholders: shRes.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes } = req.body;
  if (!ae_id || !name) return res.status(400).json({ error: 'ae_id and name required' });
  try {
    const { rows } = await getPool().query(
      `INSERT INTO accounts (ae_id,name,macro_goal,priority,status,next_step,next_step_date,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [ae_id, name, macro_goal, priority||'MEDIUM', status||'ACTIVE', next_step, next_step_date||null, notes]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id', async (req, res) => {
  const allowed = ['name','macro_goal','priority','status','next_step','next_step_date','notes'];
  const fields = Object.keys(req.body).filter(k => allowed.includes(k));
  if (!fields.length) return res.status(400).json({ error: 'No valid fields' });
  const set = fields.map((f, i) => `${f} = $${i+1}`).join(', ');
  const vals = [...fields.map(f => req.body[f] ?? null), req.params.id];
  try {
    const { rows } = await getPool().query(
      `UPDATE accounts SET ${set}, updated_at=NOW() WHERE id=$${vals.length} RETURNING *`, vals
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await getPool().query('DELETE FROM accounts WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

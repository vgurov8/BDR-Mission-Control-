const express = require('express');
const router = express.Router();
const { getPool } = require('../../lib/db');

router.get('/', async (req, res) => {
  const { account_id } = req.query;
  if (!account_id) return res.status(400).json({ error: 'account_id required' });
  try {
    const { rows } = await getPool().query(
      'SELECT * FROM stakeholders WHERE account_id=$1 ORDER BY hierarchy_level, name', [account_id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await getPool().query('SELECT * FROM stakeholders WHERE id=$1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Stakeholder not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { account_id, name, title, hierarchy_level, status, email, linkedin_url, notes } = req.body;
  if (!account_id || !name) return res.status(400).json({ error: 'account_id and name required' });
  try {
    const { rows } = await getPool().query(
      `INSERT INTO stakeholders (account_id,name,title,hierarchy_level,status,email,linkedin_url,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [account_id, name, title, hierarchy_level||3, status||'UNKNOWN', email||null, linkedin_url||null, notes]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id', async (req, res) => {
  const allowed = ['name','title','hierarchy_level','status','email','linkedin_url','notes'];
  const fields = Object.keys(req.body).filter(k => allowed.includes(k));
  if (!fields.length) return res.status(400).json({ error: 'No valid fields' });
  const set = fields.map((f, i) => `${f} = $${i+1}`).join(', ');
  const vals = [...fields.map(f => req.body[f] ?? null), req.params.id];
  try {
    const { rows } = await getPool().query(
      `UPDATE stakeholders SET ${set}, updated_at=NOW() WHERE id=$${vals.length} RETURNING *`, vals
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await getPool().query('DELETE FROM stakeholders WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

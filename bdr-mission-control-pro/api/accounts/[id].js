const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();
  const { id } = req.query;

  try {
    if (req.method === 'GET') {
      const accRes = await pool.query('SELECT * FROM accounts WHERE id = $1', [id]);
      if (!accRes.rows[0]) return res.status(404).json({ error: 'Account not found' });

      const shRes = await pool.query(
        'SELECT * FROM stakeholders WHERE account_id = $1 ORDER BY hierarchy_level ASC, name ASC',
        [id]
      );
      res.json({ ...accRes.rows[0], stakeholders: shRes.rows });

    } else if (req.method === 'PATCH') {
      const allowed = ['name','macro_goal','priority','status','next_step','next_step_date','notes'];
      const fields = Object.keys(req.body).filter(k => allowed.includes(k));
      if (!fields.length) return res.status(400).json({ error: 'No valid fields' });

      const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = [...fields.map(f => req.body[f] ?? null), id];

      const { rows } = await pool.query(
        `UPDATE accounts SET ${setClause}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
        values
      );
      res.json(rows[0]);

    } else if (req.method === 'DELETE') {
      await pool.query('DELETE FROM accounts WHERE id = $1', [id]);
      res.json({ success: true });

    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

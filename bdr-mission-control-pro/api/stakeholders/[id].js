const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();
  const { id } = req.query;

  try {
    if (req.method === 'GET') {
      const { rows } = await pool.query('SELECT * FROM stakeholders WHERE id = $1', [id]);
      if (!rows[0]) return res.status(404).json({ error: 'Stakeholder not found' });
      res.json(rows[0]);

    } else if (req.method === 'PATCH') {
      const allowed = ['name','title','hierarchy_level','status','email','linkedin_url','notes'];
      const fields = Object.keys(req.body).filter(k => allowed.includes(k));
      if (!fields.length) return res.status(400).json({ error: 'No valid fields' });

      const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = [...fields.map(f => req.body[f] ?? null), id];

      const { rows } = await pool.query(
        `UPDATE stakeholders SET ${setClause}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
        values
      );
      res.json(rows[0]);

    } else if (req.method === 'DELETE') {
      await pool.query('DELETE FROM stakeholders WHERE id = $1', [id]);
      res.json({ success: true });

    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

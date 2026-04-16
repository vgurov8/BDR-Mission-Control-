const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();

  try {
    if (req.method === 'GET') {
      const { ae_id, page = 1, limit = 25, status, search } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);
      const conditions = [];
      const params = [];

      if (ae_id)  { params.push(ae_id);           conditions.push(`ae_id = $${params.length}`); }
      if (status) { params.push(status);           conditions.push(`status = $${params.length}`); }
      if (search) { params.push(`%${search}%`);   conditions.push(`name ILIKE $${params.length}`); }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      const countRes = await pool.query(`SELECT COUNT(*)::int AS cnt FROM accounts ${where}`, params);
      const total = countRes.rows[0].cnt;

      params.push(parseInt(limit));
      params.push(offset);

      const { rows } = await pool.query(`
        SELECT * FROM accounts ${where}
        ORDER BY
          CASE WHEN priority = 'HIGH' THEN 1 WHEN priority = 'MEDIUM' THEN 2 ELSE 3 END,
          CASE WHEN next_step_date < CURRENT_DATE AND next_step_date IS NOT NULL THEN 0 ELSE 1 END,
          next_step_date ASC NULLS LAST
        LIMIT $${params.length - 1} OFFSET $${params.length}
      `, params);

      res.json({ accounts: rows, total, page: parseInt(page), limit: parseInt(limit) });

    } else if (req.method === 'POST') {
      const { ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes } = req.body;
      if (!ae_id || !name) return res.status(400).json({ error: 'ae_id and name required' });

      const { rows } = await pool.query(`
        INSERT INTO accounts (ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
      `, [ae_id, name, macro_goal, priority || 'MEDIUM', status || 'ACTIVE', next_step, next_step_date || null, notes]);

      res.status(201).json(rows[0]);

    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

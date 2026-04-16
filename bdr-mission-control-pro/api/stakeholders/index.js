const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();

  try {
    if (req.method === 'GET') {
      const { account_id } = req.query;
      if (!account_id) return res.status(400).json({ error: 'account_id required' });

      const { rows } = await pool.query(
        'SELECT * FROM stakeholders WHERE account_id = $1 ORDER BY hierarchy_level ASC, name ASC',
        [account_id]
      );
      res.json(rows);

    } else if (req.method === 'POST') {
      const { account_id, name, title, hierarchy_level, status, email, linkedin_url, notes } = req.body;
      if (!account_id || !name) return res.status(400).json({ error: 'account_id and name required' });

      const { rows } = await pool.query(`
        INSERT INTO stakeholders (account_id, name, title, hierarchy_level, status, email, linkedin_url, notes)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
      `, [account_id, name, title, hierarchy_level || 3, status || 'UNKNOWN', email || null, linkedin_url || null, notes]);

      res.status(201).json(rows[0]);

    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

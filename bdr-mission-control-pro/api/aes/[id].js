const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();
  const { id } = req.query;

  try {
    if (req.method === 'GET') {
      const { rows } = await pool.query('SELECT * FROM aes WHERE id = $1', [id]);
      if (!rows[0]) return res.status(404).json({ error: 'AE not found' });
      res.json(rows[0]);

    } else if (req.method === 'PATCH') {
      const { name, color_accent } = req.body;
      await pool.query(
        'UPDATE aes SET name = COALESCE($1, name), color_accent = COALESCE($2, color_accent) WHERE id = $3',
        [name || null, color_accent || null, id]
      );
      const { rows } = await pool.query('SELECT * FROM aes WHERE id = $1', [id]);
      res.json(rows[0]);

    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

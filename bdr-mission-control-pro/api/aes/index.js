const { getPool } = require('../../lib/db');

module.exports = async (req, res) => {
  const pool = getPool();

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { rows } = await pool.query(`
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
      GROUP BY a.id
      ORDER BY a.name
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

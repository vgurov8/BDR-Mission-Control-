const { getPool } = require('../lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const key = req.headers['x-api-key'];
  if (!process.env.API_KEY || key !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }

  const pool = getPool();
  const { action, payload } = req.body;
  if (!action || !payload) return res.status(400).json({ error: 'action and payload required' });

  try {
    let result;

    if (action === 'update_account') {
      const { id, ...fields } = payload;
      const allowed = ['name','macro_goal','priority','status','next_step','next_step_date','notes'];
      const valid = Object.keys(fields).filter(k => allowed.includes(k));
      if (!valid.length) throw new Error('No valid fields in payload');
      const set = valid.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const vals = [...valid.map(f => fields[f]), id];
      const { rows } = await pool.query(
        `UPDATE accounts SET ${set}, updated_at = NOW() WHERE id = $${vals.length} RETURNING *`, vals
      );
      result = rows[0];

    } else if (action === 'update_stakeholder') {
      const { id, ...fields } = payload;
      const allowed = ['name','title','hierarchy_level','status','email','notes'];
      const valid = Object.keys(fields).filter(k => allowed.includes(k));
      if (!valid.length) throw new Error('No valid fields in payload');
      const set = valid.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const vals = [...valid.map(f => fields[f]), id];
      const { rows } = await pool.query(
        `UPDATE stakeholders SET ${set}, updated_at = NOW() WHERE id = $${vals.length} RETURNING *`, vals
      );
      result = rows[0];

    } else if (action === 'add_account') {
      const { ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes } = payload;
      if (!ae_id || !name) throw new Error('ae_id and name required');
      const { rows } = await pool.query(
        `INSERT INTO accounts (ae_id,name,macro_goal,priority,status,next_step,next_step_date,notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [ae_id, name, macro_goal, priority || 'MEDIUM', status || 'ACTIVE', next_step, next_step_date || null, notes]
      );
      result = rows[0];

    } else if (action === 'add_stakeholder') {
      const { account_id, name, title, hierarchy_level, status, notes } = payload;
      if (!account_id || !name) throw new Error('account_id and name required');
      const { rows } = await pool.query(
        `INSERT INTO stakeholders (account_id,name,title,hierarchy_level,status,notes)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [account_id, name, title, hierarchy_level || 3, status || 'UNKNOWN', notes]
      );
      result = rows[0];

    } else {
      throw new Error(`Unknown action: ${action}`);
    }

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

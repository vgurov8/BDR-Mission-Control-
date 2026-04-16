const express = require('express');
const router = express.Router();
const { getDb, withTransaction } = require('../db');

// API Key middleware
function requireApiKey(req, res, next) {
  const key = req.headers['x-api-key'] || req.query.api_key;
  const validKey = process.env.API_KEY;

  if (!validKey) {
    return res.status(503).json({ error: 'API_KEY not configured on server' });
  }
  if (!key || key !== validKey) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }
  next();
}

/**
 * POST /api/external-update
 * Clawbot / external agent integration endpoint.
 *
 * Body shape:
 * {
 *   action: "update_account" | "update_stakeholder" | "add_account" | "add_stakeholder",
 *   payload: { ... }
 * }
 */
router.post('/', requireApiKey, (req, res) => {
  const db = getDb();
  const { action, payload } = req.body;

  if (!action || !payload) {
    return res.status(400).json({ error: 'action and payload required' });
  }

  const doUpdate = db.transaction(() => {
    switch (action) {
      case 'update_account': {
        const { id, ...fields } = payload;
        if (!id) throw new Error('payload.id required for update_account');
        const allowed = ['name','macro_goal','priority','status','next_step','next_step_date','notes'];
        const updates = Object.keys(fields)
          .filter(k => allowed.includes(k))
          .map(k => `${k} = @${k}`)
          .join(', ');
        if (!updates) throw new Error('No valid fields in payload');
        db.prepare(`UPDATE accounts SET ${updates}, updated_at = datetime('now') WHERE id = @id`)
          .run({ ...fields, id });
        return db.prepare('SELECT * FROM accounts WHERE id = ?').get(id);
      }

      case 'update_stakeholder': {
        const { id, ...fields } = payload;
        if (!id) throw new Error('payload.id required for update_stakeholder');
        const allowed = ['name','title','hierarchy_level','status','email','notes'];
        const updates = Object.keys(fields)
          .filter(k => allowed.includes(k))
          .map(k => `${k} = @${k}`)
          .join(', ');
        if (!updates) throw new Error('No valid fields in payload');
        db.prepare(`UPDATE stakeholders SET ${updates}, updated_at = datetime('now') WHERE id = @id`)
          .run({ ...fields, id });
        return db.prepare('SELECT * FROM stakeholders WHERE id = ?').get(id);
      }

      case 'add_account': {
        const { ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes } = payload;
        if (!ae_id || !name) throw new Error('ae_id and name required');
        const result = db.prepare(`
          INSERT INTO accounts (ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes)
          VALUES (@ae_id, @name, @macro_goal, @priority, @status, @next_step, @next_step_date, @notes)
        `).run({ ae_id, name, macro_goal, priority: priority || 'MEDIUM', status: status || 'ACTIVE', next_step, next_step_date, notes });
        return db.prepare('SELECT * FROM accounts WHERE id = ?').get(result.lastInsertRowid);
      }

      case 'add_stakeholder': {
        const { account_id, name, title, hierarchy_level, status, notes } = payload;
        if (!account_id || !name) throw new Error('account_id and name required');
        const result = db.prepare(`
          INSERT INTO stakeholders (account_id, name, title, hierarchy_level, status, notes)
          VALUES (@account_id, @name, @title, @hierarchy_level, @status, @notes)
        `).run({ account_id, name, title, hierarchy_level: hierarchy_level || 3, status: status || 'UNKNOWN', notes });
        return db.prepare('SELECT * FROM stakeholders WHERE id = ?').get(result.lastInsertRowid);
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  });

  try {
    const result = doUpdate();
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

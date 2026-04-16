/**
 * POST /api/migrate
 * One-time data migration: creates schema and seeds all 720 accounts.
 * Protected by API_KEY. Idempotent — safe to call multiple times.
 */
const { getPool } = require('../lib/db');

// ─── Seed Data ────────────────────────────────────────────────────────────────

const AES = [
  { name: 'Anna Dutton',       avatar_initials: 'AD', color_accent: '#44ffcc' },
  { name: 'Becca Rees',        avatar_initials: 'BR', color_accent: '#00ff88' },
  { name: 'Dominic Mcdonald',  avatar_initials: 'DM', color_accent: '#00ccff' },
  { name: 'Freddie Underwood', avatar_initials: 'FU', color_accent: '#ff88ff' },
  { name: 'Ross Lynch',        avatar_initials: 'RL', color_accent: '#ffcc00' },
  { name: 'Roshani Thomas',    avatar_initials: 'RT', color_accent: '#ff6644' },
];

const ROSS_NAMED = [
  { name: 'Aspen Pumps',         macro_goal: 'Land initial contract for pump monitoring IoT solution',        priority: 'HIGH',   status: 'ACTIVE',   next_step: 'Send follow-up proposal to CTO',       next_step_date: '2026-04-18', notes: 'Interested in predictive maintenance. Decision expected Q2.' },
  { name: 'Ardent Energy',       macro_goal: 'Position as preferred data partner for energy forecasting',     priority: 'HIGH',   status: 'ACTIVE',   next_step: 'Demo with VP of Digital',               next_step_date: '2026-04-20', notes: 'Energy transition budget confirmed £2.4M. Strong internal champion in Paul Reeves.' },
  { name: 'Sterling Logistics',  macro_goal: 'Replace legacy TMS with integrated analytics platform',         priority: 'HIGH',   status: 'ACTIVE',   next_step: 'ROI workshop with Finance',             next_step_date: '2026-04-15', notes: 'OVERDUE - finance sign-off pending. Urgency: high, contract window closes May.' },
  { name: 'Meridian Healthcare', macro_goal: 'Pilot AI-assisted scheduling in 3 NHS trust sites',            priority: 'MEDIUM', status: 'NURTURE',  next_step: 'Quarterly check-in call',               next_step_date: '2026-05-01', notes: 'Budget frozen until June. Warm relationship with Sarah Collins (Ops Director).' },
  { name: 'Corvus Systems',      macro_goal: 'Close £180k ARR deal for cybersecurity analytics',             priority: 'HIGH',   status: 'ACTIVE',   next_step: 'Legal review of MSA',                   next_step_date: '2026-04-22', notes: 'In procurement. Legal delay is the only blocker. Champion: Alec Hunt (CISO).' },
  { name: 'BlueWave Marine',     macro_goal: 'Expand vessel tracking POC into full fleet contract',           priority: 'MEDIUM', status: 'ACTIVE',   next_step: 'Present POC results to board',          next_step_date: '2026-04-25', notes: 'POC went well. Board presentation scheduled.' },
  { name: 'Titan Composites',    macro_goal: 'Digital twin implementation for manufacturing line',            priority: 'LOW',    status: 'NURTURE',  next_step: 'Send case study pack',                  next_step_date: '2026-05-10', notes: 'Early stage. Not budget-approved yet.' },
  { name: 'Halcyon Biotech',     macro_goal: 'Genomics data platform — Phase 2 expansion',                   priority: 'MEDIUM', status: 'ACTIVE',   next_step: 'Technical scoping call',                next_step_date: '2026-04-19', notes: 'Phase 1 live. Phase 2 scope includes 4 new lab integrations.' },
  { name: 'Westfield Capital',   macro_goal: 'Quant analytics tooling for portfolio management',              priority: 'HIGH',   status: 'STALLED',  next_step: 'Re-engage after leadership change',     next_step_date: '2026-04-30', notes: 'New CTO started Feb. Re-engagement in progress.' },
  { name: 'Noctua Robotics',     macro_goal: 'Vision AI integration for warehouse automation',               priority: 'MEDIUM', status: 'ACTIVE',   next_step: 'Second demo — advanced features',       next_step_date: '2026-04-23', notes: 'Very engaged team. Competitor risk: Palantir also pitching.' },
];

const DOM_NAMED = [
  { name: 'Xaar PLC',           macro_goal: 'Enterprise inkjet technology platform integration',   priority: 'HIGH',   status: 'ACTIVE',  next_step: 'Executive sponsor alignment call', next_step_date: '2026-04-21', notes: 'Complex multi-stakeholder deal. Board visibility confirmed.' },
  { name: 'Cambridge Wireless', macro_goal: 'IoT connectivity solutions for smart campus',         priority: 'HIGH',   status: 'ACTIVE',  next_step: 'Proof of concept scoping',         next_step_date: '2026-04-24', notes: '' },
  { name: 'Luminary Labs',      macro_goal: 'R&D data platform modernisation',                     priority: 'MEDIUM', status: 'NURTURE', next_step: 'Quarterly business review',        next_step_date: '2026-05-05', notes: '' },
];

const XAAR_STAKEHOLDERS = [
  { name: 'David Sherwood',  title: 'Chief Executive Officer',        hierarchy_level: 1, status: 'NEUTRAL',  notes: 'Aware of initiative. Board-level sign-off required for >£500k.' },
  { name: 'Karen Fitzroy',   title: 'Chief Financial Officer',        hierarchy_level: 1, status: 'BLOCKER',  notes: 'Budget scrutineer. Needs clear ROI within 18 months. Key concern: TCO vs current stack.' },
  { name: 'Marcus Trent',    title: 'Chief Technology Officer',       hierarchy_level: 1, status: 'CHAMPION', notes: 'Internal driver. Championing the platform modernisation roadmap. Monthly sponsor call in place.' },
  { name: 'Sophie Wren',     title: 'VP Engineering',                 hierarchy_level: 2, status: 'CHAMPION', notes: 'Leads the technical evaluation team. High engagement — attended all demos.' },
  { name: 'Amir Khalil',     title: 'VP Operations',                  hierarchy_level: 2, status: 'NEUTRAL',  notes: 'Concerned about implementation disruption. Needs change-management comfort.' },
  { name: 'Rachel Ng',       title: 'Head of Digital Transformation', hierarchy_level: 2, status: 'CHAMPION', notes: 'Key internal evangelist. Co-authored the business case document.' },
  { name: 'Tom Barker',      title: 'Senior Solutions Architect',     hierarchy_level: 3, status: 'CHAMPION', notes: 'Day-to-day technical contact. Evaluating API compatibility and migration path.' },
  { name: 'Priya Sharma',    title: 'Data Engineering Lead',          hierarchy_level: 3, status: 'NEUTRAL',  notes: 'Owns the current data pipeline. Cautious about migration scope.' },
  { name: 'James Okafor',    title: 'IT Security Manager',            hierarchy_level: 3, status: 'NEUTRAL',  notes: 'Security review pending. Needs ISO 27001 and GDPR compliance docs.' },
  { name: 'Lucy Carmichael', title: 'Procurement Manager',            hierarchy_level: 3, status: 'UNKNOWN',  notes: 'Recently assigned to this deal. Not yet engaged directly.' },
  { name: 'Ben Walsh',       title: 'Software Engineer (Evaluator)',  hierarchy_level: 4, status: 'CHAMPION', notes: 'Ran the integration POC. Enthusiastic about the platform capabilities.' },
  { name: 'Faye Morton',     title: 'Business Analyst',               hierarchy_level: 4, status: 'NEUTRAL',  notes: 'Documenting requirements for the RFP response.' },
];

const FILLER_NAMES = [
  'Apex Renewables','Stratum Digital','Horizon Rail','Keystone Financial','Crest Pharma',
  'Luminary Consulting','Vortex Defence','Eclipse Retail','Zenith Automotive','Pinnacle Agriculture',
  'Coastal Data','Summit Insurance','Nordic Process','Amber Construction','Solaris Networks',
  'Vertex Engineering','Paradigm Telecom','Cascade Foods','Elara Software','Momentum Sports',
  'Ironclad Security','Lumex Materials','Orion Publishing','Apex Textiles','Clearwater Utilities',
  'Delta Aviation','Epoch Analytics','Falcon Legal','Granite Education','Harbour Property',
  'Ivory Fashion','Jade Wellness','Kestrel HR','Lark Media','Marlin Banking',
  'Nimbus Cloud','Olive Social','Pebble Gaming','Quartz Mining','Raven Architecture',
  'Sapphire Travel','Topaz Events','Ultima Shipping','Verdant Forestry','Wolfram Research',
  'Xenon Aerospace','Yarrow Biomedical','Zephyr Audio','Atlas Ventures','Beacon Analytics',
  'Crimson Capital','Dune Technology','Ember Software','Frost Digital','Gale Systems',
  'Helix Partners','Iris Consulting','Jasper Manufacturing','Knox Distribution','Lunar Media',
  'Mesa Financial','Nova Research','Onyx Logistics','Prism Automotive','Quill Publishing',
  'Ridge Construction','Slate Healthcare','Terra Energy','Umbra Security','Vector Intelligence',
  'Wave Communications','Xero Holdings','Yellow Brick AI','Zinc Dynamics','Amber Digital',
  'Blaze Solutions','Circuit Analytics','Dusk Media','Ember Fintech','Flux Engineering',
  'Glyph Creative','Haze Networks','Ion Ventures','Jolt Robotics','Knot Supply',
  'Lumen Biotech','Mist Analytics','Nebula Cloud','Orbit Digital','Pulse Retail',
  'Quantum Mining','Rift Security','Shard Technology','Tide Maritime','Ursa Defence',
  'Veil Pharma','Warp Logistics','Xray Materials','Yield Agriculture','Zero Carbon',
  'Ace Renewables','Bolt Engineering','Core Analytics','Dust Media','Eave Construction',
  'Flux Automotive','Grid Energy','Halo Healthcare','Inch Financial','Jive Entertainment',
  'Keel Maritime','Lace Fashion','Alpha Tech','Beta Solutions','Gamma Systems',
  'Delta Corp','Epsilon Data','Zeta Analytics','Eta Networks','Theta Digital',
  'Iota Ventures','Kappa AI','Lambda Labs','Mu Consulting','Nu Biotech',
  'Xi Engineering','Omicron Health','Pi Finance','Rho Logistics','Sigma Retail',
];

const STATUSES  = ['ACTIVE','ACTIVE','NURTURE','STALLED','ACTIVE'];
const PRIORITIES = ['HIGH','MEDIUM','LOW','MEDIUM','HIGH'];

function makeFiller(i) {
  const name = FILLER_NAMES[i % FILLER_NAMES.length] +
    (i >= FILLER_NAMES.length ? ` (${Math.floor(i / FILLER_NAMES.length) + 1})` : '');
  return {
    name,
    macro_goal: 'Drive pipeline velocity and secure initial contract',
    priority:   PRIORITIES[i % PRIORITIES.length],
    status:     STATUSES[i % STATUSES.length],
    next_step:  'Follow-up outreach scheduled',
    next_step_date: null,
    notes: '',
  };
}

// ─── Handler ──────────────────────────────────────────────────────────────────

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const key = req.headers['x-api-key'];
  if (!process.env.API_KEY || key !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }

  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Idempotency check
    const existing = await client.query('SELECT COUNT(*)::int AS cnt FROM aes');
    if (existing.rows[0].cnt > 0) {
      await client.query('ROLLBACK');
      return res.json({ skipped: true, message: 'Database already seeded' });
    }

    // Insert AEs
    const aeIds = {};
    for (const ae of AES) {
      const { rows } = await client.query(
        'INSERT INTO aes (name, avatar_initials, color_accent) VALUES ($1,$2,$3) RETURNING id',
        [ae.name, ae.avatar_initials, ae.color_accent]
      );
      aeIds[ae.name] = rows[0].id;
    }

    // Helper: insert one account, return id
    async function insertAccount(aeId, acc) {
      const { rows } = await client.query(
        `INSERT INTO accounts (ae_id,name,macro_goal,priority,status,next_step,next_step_date,notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
        [aeId, acc.name, acc.macro_goal, acc.priority, acc.status,
         acc.next_step, acc.next_step_date || null, acc.notes]
      );
      return rows[0].id;
    }

    // ── Ross Lynch (10 named + 110 filler = 120) ──
    for (const acc of ROSS_NAMED) {
      await insertAccount(aeIds['Ross Lynch'], acc);
    }
    for (let i = 0; i < 110; i++) {
      await insertAccount(aeIds['Ross Lynch'], makeFiller(i));
    }

    // ── Dominic Mcdonald (3 named + 117 filler = 120, Xaar gets stakeholders) ──
    const xaarId = await insertAccount(aeIds['Dominic Mcdonald'], DOM_NAMED[0]); // Xaar PLC first
    for (const sh of XAAR_STAKEHOLDERS) {
      await client.query(
        `INSERT INTO stakeholders (account_id,name,title,hierarchy_level,status,notes)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [xaarId, sh.name, sh.title, sh.hierarchy_level, sh.status, sh.notes]
      );
    }
    for (let i = 1; i < DOM_NAMED.length; i++) {
      await insertAccount(aeIds['Dominic Mcdonald'], DOM_NAMED[i]);
    }
    for (let i = 0; i < 117; i++) {
      await insertAccount(aeIds['Dominic Mcdonald'], makeFiller(i));
    }

    // ── Other 4 AEs (120 filler each) ──
    for (const aeName of ['Anna Dutton','Becca Rees','Freddie Underwood','Roshani Thomas']) {
      for (let i = 0; i < 120; i++) {
        await insertAccount(aeIds[aeName], makeFiller(i));
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Migration complete',
      aes: AES.length,
      accounts: 720,
      stakeholders: XAAR_STAKEHOLDERS.length,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

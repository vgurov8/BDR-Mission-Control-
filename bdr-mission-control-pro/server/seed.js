const { getDb, withTransaction } = require('./db');

const AES = [
  { name: 'Becca Rees',       avatar_initials: 'BR', color_accent: '#00ff88' },
  { name: 'Dominic Mcdonald', avatar_initials: 'DM', color_accent: '#00ccff' },
  { name: 'Freddie Underwood',avatar_initials: 'FU', color_accent: '#ff88ff' },
  { name: 'Ross Lynch',       avatar_initials: 'RL', color_accent: '#ffcc00' },
  { name: 'Roshani Thomas',   avatar_initials: 'RT', color_accent: '#ff6644' },
  { name: 'Anna Dutton',      avatar_initials: 'AD', color_accent: '#44ffcc' },
];

// Ross Lynch - "Ross Plan" accounts
const ROSS_ACCOUNTS = [
  { name: 'Aspen Pumps',        macro_goal: 'Land initial contract for pump monitoring IoT solution', priority: 'HIGH',   status: 'ACTIVE',      next_step: 'Send follow-up proposal to CTO', next_step_date: '2026-04-18', notes: 'Interested in predictive maintenance. Decision expected Q2.' },
  { name: 'Ardent Energy',      macro_goal: 'Position as preferred data partner for energy forecasting', priority: 'HIGH',   status: 'ACTIVE',      next_step: 'Demo with VP of Digital', next_step_date: '2026-04-20', notes: 'Energy transition budget confirmed £2.4M. Strong internal champion in Paul Reeves.' },
  { name: 'Sterling Logistics', macro_goal: 'Replace legacy TMS with integrated analytics platform', priority: 'HIGH',   status: 'ACTIVE',      next_step: 'ROI workshop with Finance', next_step_date: '2026-04-15', notes: 'OVERDUE - finance sign-off pending. Urgency: high, contract window closes May.' },
  { name: 'Meridian Healthcare',macro_goal: 'Pilot AI-assisted scheduling in 3 NHS trust sites', priority: 'MEDIUM', status: 'NURTURE',     next_step: 'Quarterly check-in call', next_step_date: '2026-05-01', notes: 'Budget frozen until June. Warm relationship with Sarah Collins (Ops Director).' },
  { name: 'Corvus Systems',     macro_goal: 'Close £180k ARR deal for cybersecurity analytics', priority: 'HIGH',   status: 'ACTIVE',      next_step: 'Legal review of MSA', next_step_date: '2026-04-22', notes: 'In procurement. Legal delay is the only blocker. Champion: Alec Hunt (CISO).' },
  { name: 'BlueWave Marine',    macro_goal: 'Expand vessel tracking POC into full fleet contract', priority: 'MEDIUM', status: 'ACTIVE',      next_step: 'Present POC results to board', next_step_date: '2026-04-25', notes: 'POC went well. Board presentation scheduled.' },
  { name: 'Titan Composites',   macro_goal: 'Digital twin implementation for manufacturing line', priority: 'LOW',    status: 'NURTURE',     next_step: 'Send case study pack', next_step_date: '2026-05-10', notes: 'Early stage. Not budget-approved yet.' },
  { name: 'Halcyon Biotech',    macro_goal: 'Genomics data platform — Phase 2 expansion', priority: 'MEDIUM', status: 'ACTIVE',      next_step: 'Technical scoping call', next_step_date: '2026-04-19', notes: 'Phase 1 live. Phase 2 scope includes 4 new lab integrations.' },
  { name: 'Westfield Capital',  macro_goal: 'Quant analytics tooling for portfolio management', priority: 'HIGH',   status: 'STALLED',     next_step: 'Re-engage after leadership change', next_step_date: '2026-04-30', notes: 'New CTO started Feb. Re-engagement in progress.' },
  { name: 'Noctua Robotics',    macro_goal: 'Vision AI integration for warehouse automation', priority: 'MEDIUM', status: 'ACTIVE',      next_step: 'Second demo — advanced features', next_step_date: '2026-04-23', notes: 'Very engaged team. Competitor risk: Palantir also pitching.' },
];

// Generate filler accounts for Ross (to make 120 total)
function generateRossFillerAccounts() {
  const fillerNames = [
    'Apex Renewables','Stratum Digital','Horizon Rail','Keystone Financial',
    'Crest Pharma','Luminary Consulting','Vortex Defence','Eclipse Retail',
    'Zenith Automotive','Pinnacle Agriculture','Coastal Data','Summit Insurance',
    'Nordic Process','Amber Construction','Solaris Networks','Vertex Engineering',
    'Paradigm Telecom','Cascade Foods','Elara Software','Momentum Sports',
    'Ironclad Security','Lumex Materials','Orion Publishing','Apex Textiles',
    'Clearwater Utilities','Delta Aviation','Epoch Analytics','Falcon Legal',
    'Granite Education','Harbour Property','Ivory Fashion','Jade Wellness',
    'Kestrel HR','Lark Media','Marlin Banking','Nimbus Cloud',
    'Olive Social','Pebble Gaming','Quartz Mining','Raven Architecture',
    'Sapphire Travel','Topaz Events','Ultima Shipping','Verdant Forestry',
    'Wolfram Research','Xenon Aerospace','Yarrow Biomedical','Zephyr Audio',
    'Atlas Ventures','Beacon Analytics','Crimson Capital','Dune Technology',
    'Ember Software','Frost Digital','Gale Systems','Helix Partners',
    'Iris Consulting','Jasper Manufacturing','Knox Distribution','Lunar Media',
    'Mesa Financial','Nova Research','Onyx Logistics','Prism Automotive',
    'Quill Publishing','Ridge Construction','Slate Healthcare','Terra Energy',
    'Umbra Security','Vector Intelligence','Wave Communications','Xero Holdings',
    'Yellow Brick AI','Zinc Dynamics','Amber Digital','Blaze Solutions',
    'Circuit Analytics','Dusk Media','Ember Fintech','Flux Engineering',
    'Glyph Creative','Haze Networks','Ion Ventures','Jolt Robotics',
    'Knot Supply','Lumen Biotech','Mist Analytics','Nebula Cloud',
    'Orbit Digital','Pulse Retail','Quantum Mining','Rift Security',
    'Shard Technology','Tide Maritime','Ursa Defence','Veil Pharma',
    'Warp Logistics','Xray Materials','Yield Agriculture','Zero Carbon',
    'Ace Renewables','Bolt Engineering','Core Analytics','Dust Media',
    'Eave Construction','Flux Automotive','Grid Energy','Halo Healthcare',
    'Inch Financial','Jive Entertainment','Keel Maritime','Lace Fashion',
  ];

  const statuses = ['ACTIVE','ACTIVE','NURTURE','STALLED','ACTIVE'];
  const priorities = ['HIGH','MEDIUM','LOW','MEDIUM','HIGH'];

  return fillerNames.slice(0, 110).map((name, i) => ({
    name,
    macro_goal: `Establish strategic partnership and grow ARR`,
    priority: priorities[i % priorities.length],
    status: statuses[i % statuses.length],
    next_step: 'Follow-up outreach scheduled',
    next_step_date: null,
    notes: '',
  }));
}

// Dominic - key accounts including Xaar PLC
const DOMINIC_ACCOUNTS = [
  { name: 'Xaar PLC',           macro_goal: 'Enterprise inkjet technology platform integration', priority: 'HIGH', status: 'ACTIVE', next_step: 'Executive sponsor alignment call', next_step_date: '2026-04-21', notes: 'Complex multi-stakeholder deal. Board visibility confirmed.' },
  { name: 'Cambridge Wireless',  macro_goal: 'IoT connectivity solutions for smart campus', priority: 'HIGH', status: 'ACTIVE', next_step: 'Proof of concept scoping', next_step_date: '2026-04-24', notes: '' },
  { name: 'Luminary Labs',       macro_goal: 'R&D data platform modernisation', priority: 'MEDIUM', status: 'NURTURE', next_step: 'Quarterly business review', next_step_date: '2026-05-05', notes: '' },
];

// Xaar PLC Stakeholder Hierarchy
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

// Generate filler accounts for each non-Ross/Dominic AE (to approach 120 each)
function generateFillerAccounts(count) {
  const companies = [
    'Alpha Tech','Beta Solutions','Gamma Systems','Delta Corp','Epsilon Data',
    'Zeta Analytics','Eta Networks','Theta Digital','Iota Ventures','Kappa AI',
    'Lambda Labs','Mu Consulting','Nu Biotech','Xi Engineering','Omicron Health',
    'Pi Finance','Rho Logistics','Sigma Retail','Tau Robotics','Upsilon Energy',
    'Phi Media','Chi Security','Psi Pharma','Omega Cloud','Stellar Dynamics',
    'Aurora Systems','Nova Corp','Cosmos Data','Helix Digital','Quantum Edge',
    'Fusion Technologies','Matrix Consulting','Spectrum Analytics','Nexus Solutions',
    'Vertex Partners','Apex Digital','Summit Tech','Horizon Systems','Zenith Corp',
    'Pinnacle Data','Meridian AI','Solstice Networks','Equinox Solutions','Vanguard Tech',
  ];
  return Array.from({ length: count }, (_, i) => ({
    name: `${companies[i % companies.length]} ${i > companies.length ? `(${Math.floor(i / companies.length) + 1})` : ''}`.trim(),
    macro_goal: 'Drive pipeline velocity and secure initial contract',
    priority: ['HIGH','MEDIUM','LOW'][i % 3],
    status: ['ACTIVE','NURTURE','ACTIVE','STALLED'][i % 4],
    next_step: 'Scheduled touchpoint',
    next_step_date: null,
    notes: '',
  }));
}

function seed() {
  const db = getDb();

  const seedAll = db.transaction(() => {
    // Check if already seeded
    const existing = db.prepare('SELECT COUNT(*) as cnt FROM aes').get();
    if (existing.cnt > 0) {
      console.log('Database already seeded. Skipping.');
      return;
    }

    console.log('Seeding AEs...');
    const insertAe = db.prepare(`
      INSERT INTO aes (name, avatar_initials, color_accent)
      VALUES (@name, @avatar_initials, @color_accent)
    `);

    const aeIds = {};
    for (const ae of AES) {
      const result = insertAe.run(ae);
      aeIds[ae.name] = result.lastInsertRowid;
    }

    const insertAccount = db.prepare(`
      INSERT INTO accounts (ae_id, name, macro_goal, priority, status, next_step, next_step_date, notes)
      VALUES (@ae_id, @name, @macro_goal, @priority, @status, @next_step, @next_step_date, @notes)
    `);

    const insertStakeholder = db.prepare(`
      INSERT INTO stakeholders (account_id, name, title, hierarchy_level, status, notes)
      VALUES (@account_id, @name, @title, @hierarchy_level, @status, @notes)
    `);

    // Seed Ross Lynch accounts
    console.log('Seeding Ross Lynch accounts...');
    const rossId = aeIds['Ross Lynch'];
    const rossFillers = generateRossFillerAccounts();
    const allRossAccounts = [...ROSS_ACCOUNTS, ...rossFillers];
    for (const acc of allRossAccounts) {
      insertAccount.run({ ae_id: rossId, ...acc });
    }

    // Seed Dominic accounts + Xaar stakeholders
    console.log('Seeding Dominic Mcdonald accounts...');
    const domId = aeIds['Dominic Mcdonald'];
    const domFillers = generateFillerAccounts(117);
    const allDomAccounts = [...DOMINIC_ACCOUNTS, ...domFillers];
    for (const acc of allDomAccounts) {
      const result = insertAccount.run({ ae_id: domId, ...acc });
      if (acc.name === 'Xaar PLC') {
        console.log('Seeding Xaar PLC stakeholder hierarchy...');
        for (const sh of XAAR_STAKEHOLDERS) {
          insertStakeholder.run({ account_id: result.lastInsertRowid, ...sh });
        }
      }
    }

    // Seed other AEs with filler accounts
    const otherAes = ['Becca Rees', 'Freddie Underwood', 'Roshani Thomas', 'Anna Dutton'];
    for (const aeName of otherAes) {
      console.log(`Seeding ${aeName} accounts...`);
      const aeId = aeIds[aeName];
      const fillers = generateFillerAccounts(120);
      for (const acc of fillers) {
        insertAccount.run({ ae_id: aeId, ...acc });
      }
    }

    console.log('Seed complete!');
  });

  seedAll();
}

seed();

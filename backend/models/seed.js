function seedDatabase(db) {
  const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get();
  if (projectCount.count > 0) return;

  const insertProject = db.prepare(`
    INSERT INTO projects (name, status, percentComplete, budgetHours, actualHours, deadline, ragStatus, penaltyExposure, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projects = [
    ['Bridge Beam Assembly – Auckland Motorway', 'active', 78, 1200, 936, '2026-05-30', 'GREEN', 0, '2026-01-15'],
    ['Rail Carriage Refurbishment – Wellington Depot', 'active', 45, 2400, 1200, '2026-06-15', 'AMBER', 48000, '2026-02-01'],
    ['Mining Conveyor Frame – Waihi Gold Mine', 'active', 30, 800, 560, '2026-05-16', 'RED', 72000, '2026-02-10'],
    ['Steel Structure – Commercial Tower CBD', 'active', 95, 600, 572, '2026-05-09', 'GREEN', 0, '2026-01-20'],
    ['Offshore Platform Bracket Set – Taranaki', 'active', 20, 3200, 700, '2026-06-01', 'RED', 128000, '2026-02-28'],
    ['Pressure Vessel – Marsden Point Refinery', 'active', 60, 1600, 1020, '2026-06-30', 'AMBER', 35000, '2026-03-01'],
    ['Wind Tower Base Fabrication – Hawkes Bay', 'active', 85, 900, 775, '2026-05-25', 'GREEN', 0, '2026-01-28'],
    ['Water Treatment Plant Pipework – Christchurch', 'active', 70, 1100, 800, '2026-07-15', 'GREEN', 0, '2026-03-10'],
    ['Mining Haul Truck Body – Southland', 'active', 50, 2000, 1050, '2026-06-20', 'AMBER', 56000, '2026-02-15'],
    ['Crane Boom – Port of Tauranga', 'active', 15, 2800, 450, '2026-05-22', 'RED', 112000, '2026-03-05'],
    ['Food Processing Line Frame – Waikato Dairy', 'active', 90, 700, 638, '2026-05-12', 'GREEN', 0, '2026-01-10'],
    ['Seismic Retrofit Frames – Wellington Hospital', 'active', 40, 1500, 650, '2026-07-01', 'AMBER', 24000, '2026-03-20'],
  ];

  const insertMany = db.transaction(() => {
    for (const p of projects) insertProject.run(...p);
  });
  insertMany();

  const insertStation = db.prepare(`
    INSERT INTO stations (name, week, availableHours, requiredHours, gapHours)
    VALUES (?, ?, ?, ?, ?)
  `);

  const weeks = ['2026-W19', '2026-W20', '2026-W21', '2026-W22'];
  const stationData = [
    { name: 'Welding Bay 1', hours: [[160, 185], [160, 172], [160, 148], [160, 160]] },
    { name: 'Welding Bay 2', hours: [[120, 95], [120, 108], [120, 130], [120, 115]] },
    { name: 'Assembly Floor', hours: [[200, 210], [200, 195], [200, 220], [200, 185]] },
    { name: 'CNC Shop', hours: [[160, 140], [160, 155], [160, 165], [160, 150]] },
    { name: 'Painting & Coating', hours: [[80, 90], [80, 75], [80, 85], [80, 95]] },
    { name: 'Quality Control', hours: [[120, 105], [120, 118], [120, 110], [120, 125]] },
  ];

  const insertStations = db.transaction(() => {
    for (const station of stationData) {
      weeks.forEach((week, i) => {
        const [avail, req] = station.hours[i];
        insertStation.run(station.name, week, avail, req, avail - req);
      });
    }
  });
  insertStations();

  const insertPipeline = db.prepare(`
    INSERT INTO pipelines (source, destination, status, lastSyncAt, recordCount, errorMessage)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const pipelines = [
    ['AGDA', 'Production Planning', 'healthy', '2026-05-04T07:45:00Z', 1284, null],
    ['Visma Net', 'Production Planning', 'healthy', '2026-05-04T06:30:00Z', 847, null],
    ['NextProject', 'Production Planning', 'warning', '2026-05-03T22:15:00Z', 312, 'Sync delay: API response time elevated (4.2s)'],
    ['MES', 'Production Planning', 'error', '2026-05-03T14:00:00Z', 0, 'Connection timeout: MES endpoint unreachable'],
  ];

  const insertPipelines = db.transaction(() => {
    for (const p of pipelines) insertPipeline.run(...p);
  });
  insertPipelines();

  const insertKpi = db.prepare(`
    INSERT INTO kpis (name, value, unit, trend, updatedAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  const kpis = [
    ['Revenue Pipeline', 4200000, 'NZD', 'up', '2026-05-04T08:00:00Z'],
    ['Capacity Utilization', 87, '%', 'up', '2026-05-04T08:00:00Z'],
    ['Projects At Risk', 3, 'count', 'down', '2026-05-04T08:00:00Z'],
    ['Cash Flow Forecast', 890000, 'NZD', 'stable', '2026-05-04T08:00:00Z'],
    ['On-Time Delivery Rate', 72, '%', 'down', '2026-05-04T08:00:00Z'],
  ];

  const insertKpis = db.transaction(() => {
    for (const k of kpis) insertKpi.run(...k);
  });
  insertKpis();
}

module.exports = { seedDatabase };

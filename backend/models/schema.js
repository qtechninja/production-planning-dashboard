function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      percentComplete REAL NOT NULL DEFAULT 0,
      budgetHours REAL NOT NULL,
      actualHours REAL NOT NULL DEFAULT 0,
      deadline TEXT NOT NULL,
      ragStatus TEXT NOT NULL DEFAULT 'GREEN',
      penaltyExposure REAL NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS stations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      week TEXT NOT NULL,
      availableHours REAL NOT NULL,
      requiredHours REAL NOT NULL,
      gapHours REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pipelines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      destination TEXT NOT NULL DEFAULT 'Production Planning',
      status TEXT NOT NULL DEFAULT 'healthy',
      lastSyncAt TEXT,
      recordCount INTEGER DEFAULT 0,
      errorMessage TEXT
    );

    CREATE TABLE IF NOT EXISTS kpis (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      trend TEXT NOT NULL DEFAULT 'stable',
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { initSchema };

function getAll(db) {
  return db.prepare('SELECT * FROM pipelines ORDER BY source ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM pipelines WHERE id = ?').get(id);
}

function updateSync(db, id, { status, recordCount, errorMessage }) {
  const stmt = db.prepare(`
    UPDATE pipelines
    SET status = @status,
        lastSyncAt = @lastSyncAt,
        recordCount = @recordCount,
        errorMessage = @errorMessage
    WHERE id = @id
  `);
  stmt.run({
    id,
    status,
    lastSyncAt: new Date().toISOString(),
    recordCount: recordCount ?? 0,
    errorMessage: errorMessage ?? null,
  });
  return getById(db, id);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO pipelines (source, destination, status, lastSyncAt, recordCount, errorMessage)
    VALUES (@source, @destination, @status, @lastSyncAt, @recordCount, @errorMessage)
  `);
  const result = stmt.run({
    source: data.source,
    destination: data.destination || 'Production Planning',
    status: data.status || 'healthy',
    lastSyncAt: data.lastSyncAt || null,
    recordCount: data.recordCount || 0,
    errorMessage: data.errorMessage || null,
  });
  return getById(db, result.lastInsertRowid);
}

function remove(db, id) {
  db.prepare('DELETE FROM pipelines WHERE id = ?').run(id);
}

module.exports = { getAll, getById, updateSync, create, remove };

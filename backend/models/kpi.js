function getAll(db) {
  return db.prepare('SELECT * FROM kpis ORDER BY id ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM kpis WHERE id = ?').get(id);
}

function update(db, id, data) {
  const stmt = db.prepare(`
    UPDATE kpis
    SET name = @name, value = @value, unit = @unit, trend = @trend,
        updatedAt = @updatedAt
    WHERE id = @id
  `);
  stmt.run({ ...data, updatedAt: new Date().toISOString(), id });
  return getById(db, id);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO kpis (name, value, unit, trend, updatedAt)
    VALUES (@name, @value, @unit, @trend, @updatedAt)
  `);
  const result = stmt.run({ ...data, updatedAt: new Date().toISOString() });
  return getById(db, result.lastInsertRowid);
}

function remove(db, id) {
  db.prepare('DELETE FROM kpis WHERE id = ?').run(id);
}

module.exports = { getAll, getById, update, create, remove };

function getAll(db) {
  return db.prepare('SELECT * FROM stations ORDER BY week ASC, name ASC').all();
}

function getByWeek(db, week) {
  return db.prepare('SELECT * FROM stations WHERE week = ? ORDER BY name ASC').all(week);
}

function getWeeks(db) {
  return db.prepare('SELECT DISTINCT week FROM stations ORDER BY week ASC').all().map(r => r.week);
}

function getById(db, id) {
  return db.prepare('SELECT * FROM stations WHERE id = ?').get(id);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO stations (name, week, availableHours, requiredHours, gapHours)
    VALUES (@name, @week, @availableHours, @requiredHours, @gapHours)
  `);
  const result = stmt.run({
    ...data,
    gapHours: data.availableHours - data.requiredHours,
  });
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const stmt = db.prepare(`
    UPDATE stations
    SET name = @name, week = @week, availableHours = @availableHours,
        requiredHours = @requiredHours, gapHours = @gapHours
    WHERE id = @id
  `);
  stmt.run({ ...data, gapHours: data.availableHours - data.requiredHours, id });
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM stations WHERE id = ?').run(id);
}

module.exports = { getAll, getByWeek, getWeeks, getById, create, update, remove };

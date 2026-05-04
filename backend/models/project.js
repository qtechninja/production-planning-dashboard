function getAll(db) {
  return db.prepare('SELECT * FROM projects ORDER BY deadline ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO projects (name, status, percentComplete, budgetHours, actualHours, deadline, ragStatus, penaltyExposure)
    VALUES (@name, @status, @percentComplete, @budgetHours, @actualHours, @deadline, @ragStatus, @penaltyExposure)
  `);
  const result = stmt.run(data);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const stmt = db.prepare(`
    UPDATE projects
    SET name = @name,
        status = @status,
        percentComplete = @percentComplete,
        budgetHours = @budgetHours,
        actualHours = @actualHours,
        deadline = @deadline,
        ragStatus = @ragStatus,
        penaltyExposure = @penaltyExposure
    WHERE id = @id
  `);
  stmt.run({ ...data, id });
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove };

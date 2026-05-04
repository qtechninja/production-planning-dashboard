const express = require('express');
const router = express.Router();
const Station = require('../models/station');

router.get('/', (req, res) => {
  try {
    const { week } = req.query;
    const db = req.app.locals.db;
    const weeks = Station.getWeeks(db);
    const stations = week ? Station.getByWeek(db, week) : Station.getAll(db);
    res.json({ data: stations, weeks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch capacity data' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const station = Station.getById(req.app.locals.db, req.params.id);
    if (!station) return res.status(404).json({ error: 'Station not found' });
    res.json({ data: station });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch station' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, week, availableHours, requiredHours } = req.body;
    if (!name || !week || availableHours == null || requiredHours == null) {
      return res.status(400).json({ error: 'name, week, availableHours, and requiredHours are required' });
    }
    const station = Station.create(req.app.locals.db, { name, week, availableHours, requiredHours });
    res.status(201).json({ data: station });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create station entry' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = Station.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Station not found' });
    const { name, week, availableHours, requiredHours } = req.body;
    if (!name || !week || availableHours == null || requiredHours == null) {
      return res.status(400).json({ error: 'name, week, availableHours, and requiredHours are required' });
    }
    const station = Station.update(req.app.locals.db, req.params.id, { name, week, availableHours, requiredHours });
    res.json({ data: station });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update station entry' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = Station.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Station not found' });
    Station.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete station entry' });
  }
});

module.exports = router;

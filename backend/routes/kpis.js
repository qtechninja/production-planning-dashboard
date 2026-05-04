const express = require('express');
const router = express.Router();
const Kpi = require('../models/kpi');

router.get('/', (req, res) => {
  try {
    const kpis = Kpi.getAll(req.app.locals.db);
    res.json({ data: kpis });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch KPIs' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const kpi = Kpi.getById(req.app.locals.db, req.params.id);
    if (!kpi) return res.status(404).json({ error: 'KPI not found' });
    res.json({ data: kpi });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch KPI' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = Kpi.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'KPI not found' });
    const { name, value, unit, trend } = req.body;
    if (!name || value == null || !unit) {
      return res.status(400).json({ error: 'name, value, and unit are required' });
    }
    const kpi = Kpi.update(req.app.locals.db, req.params.id, {
      name,
      value,
      unit,
      trend: trend || existing.trend,
    });
    res.json({ data: kpi });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update KPI' });
  }
});

module.exports = router;

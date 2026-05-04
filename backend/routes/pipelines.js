const express = require('express');
const router = express.Router();
const Pipeline = require('../models/pipeline');

router.get('/', (req, res) => {
  try {
    const pipelines = Pipeline.getAll(req.app.locals.db);
    res.json({ data: pipelines });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch pipelines' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const pipeline = Pipeline.getById(req.app.locals.db, req.params.id);
    if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });
    res.json({ data: pipeline });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch pipeline' });
  }
});

router.post('/:id/sync', (req, res) => {
  try {
    const db = req.app.locals.db;
    const pipeline = Pipeline.getById(db, req.params.id);
    if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });

    // Simulate sync: 90% chance of success
    const success = Math.random() > 0.1;
    const recordCount = success ? Math.floor(Math.random() * 500) + 100 : 0;
    const updated = Pipeline.updateSync(db, req.params.id, {
      status: success ? 'healthy' : 'error',
      recordCount,
      errorMessage: success ? null : 'Sync failed: upstream timeout',
    });

    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to sync pipeline' });
  }
});

router.post('/', (req, res) => {
  try {
    const { source, destination, status } = req.body;
    if (!source) return res.status(400).json({ error: 'source is required' });
    const pipeline = Pipeline.create(req.app.locals.db, { source, destination, status });
    res.status(201).json({ data: pipeline });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create pipeline' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = Pipeline.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Pipeline not found' });
    Pipeline.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete pipeline' });
  }
});

module.exports = router;

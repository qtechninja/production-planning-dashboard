const express = require('express');
const router = express.Router();
const Project = require('../models/project');

router.get('/', (req, res) => {
  try {
    const projects = Project.getAll(req.app.locals.db);
    res.json({ data: projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const project = Project.getById(req.app.locals.db, req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, status, percentComplete, budgetHours, actualHours, deadline, ragStatus, penaltyExposure } = req.body;
    if (!name || !deadline || budgetHours == null) {
      return res.status(400).json({ error: 'name, deadline, and budgetHours are required' });
    }
    const project = Project.create(req.app.locals.db, {
      name,
      status: status || 'active',
      percentComplete: percentComplete ?? 0,
      budgetHours,
      actualHours: actualHours ?? 0,
      deadline,
      ragStatus: ragStatus || 'GREEN',
      penaltyExposure: penaltyExposure ?? 0,
    });
    res.status(201).json({ data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = Project.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Project not found' });

    const { name, status, percentComplete, budgetHours, actualHours, deadline, ragStatus, penaltyExposure } = req.body;
    if (!name || !deadline || budgetHours == null) {
      return res.status(400).json({ error: 'name, deadline, and budgetHours are required' });
    }
    const project = Project.update(req.app.locals.db, req.params.id, {
      name,
      status: status || existing.status,
      percentComplete: percentComplete ?? existing.percentComplete,
      budgetHours,
      actualHours: actualHours ?? existing.actualHours,
      deadline,
      ragStatus: ragStatus || existing.ragStatus,
      penaltyExposure: penaltyExposure ?? existing.penaltyExposure,
    });
    res.json({ data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = Project.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Project not found' });
    Project.remove(req.app.locals.db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

module.exports = router;

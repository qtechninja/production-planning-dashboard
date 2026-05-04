const express = require('express');
const router = express.Router();
const Project = require('../models/project');

function computeRisk(project) {
  const now = new Date();
  const deadline = new Date(project.deadline);
  const daysUntilDeadline = (deadline - now) / (1000 * 60 * 60 * 24);
  const daysOverdue = Math.max(0, -daysUntilDeadline);
  const weeksAtRisk = Math.ceil(daysOverdue / 7);

  const ragBase = { RED: 0.78, AMBER: 0.45, GREEN: 0.12 };
  const base = ragBase[project.ragStatus] ?? 0.12;
  const completionGap = Math.max(0, (100 - project.percentComplete) / 100);
  const urgencyFactor = daysUntilDeadline < 14 ? 0.1 : 0;
  const delayProbability = Math.min(0.97, base + completionGap * 0.05 + urgencyFactor);

  let delayBand;
  if (delayProbability < 0.34) delayBand = 'Low';
  else if (delayProbability < 0.67) delayBand = 'Medium';
  else delayBand = 'High';

  let exposureBand;
  if (project.penaltyExposure < 50000) exposureBand = 'Low';
  else if (project.penaltyExposure < 200000) exposureBand = 'Medium';
  else exposureBand = 'High';

  const riskMatrix = {
    'Low-Low': 'green', 'Low-Medium': 'green', 'Low-High': 'amber',
    'Medium-Low': 'amber', 'Medium-Medium': 'amber', 'Medium-High': 'red',
    'High-Low': 'amber', 'High-Medium': 'red', 'High-High': 'red',
  };
  const overallRisk = riskMatrix[`${delayBand}-${exposureBand}`] || 'amber';

  return {
    ...project,
    delayProbability: Math.round(delayProbability * 100) / 100,
    delayBand,
    exposureBand,
    weeksAtRisk,
    daysUntilDeadline: Math.round(daysUntilDeadline),
    overallRisk,
  };
}

router.get('/', (req, res) => {
  try {
    const projects = Project.getAll(req.app.locals.db);
    const riskData = projects.map(computeRisk);
    res.json({ data: riskData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch risk data' });
  }
});

module.exports = router;

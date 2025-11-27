const express = require('express');
const router = new express.Router();

const logsController = require('../controllers/logs.controller');
const LogActionsController = require('../controllers/log-actions.controller');
const logActionsController = require('../controllers/log-actions.controller');
router.get('/', logsController.getLogs);
router.get('/actions', logActionsController.getLogActions)

module.exports = router;
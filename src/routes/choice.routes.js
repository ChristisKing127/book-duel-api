const { Router } = require('express');
const controller = require('../controllers/choice.controller');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.post('/:questionId/choices', requireUser(), controller.createChoices);

module.exports = router;

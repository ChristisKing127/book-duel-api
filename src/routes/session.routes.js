const { Router } = require('express');
const controller = require('../controllers/session.controller');
const rules = require('../validators/session.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.post('/', requireUser(), rules.sessionCreateRules, validate, controller.create);
router.post('/join', requireUser(), rules.sessionJoinRules, validate, controller.join);
router.post('/:id/start', requireUser(), controller.start);
router.get('/:id/rounds/current', requireUser(), controller.currentRound);
router.post('/:id/rounds/:roundId/answers', requireUser(), rules.answerRules, validate, controller.answer);
router.post('/:id/next-round', requireUser(), controller.nextRound);
router.patch('/:id/end', requireUser(), controller.end);

module.exports = router;

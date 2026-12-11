const { Router } = require('express');
const controller = require('../controllers/question.controller');
const rules = require('../validators/question.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.get('/:id', controller.getOne);
router.patch('/:id', requireUser(), rules.questionRules, validate, controller.update);
router.delete('/:id', requireUser(), controller.remove);

module.exports = router;

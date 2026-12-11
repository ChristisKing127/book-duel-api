const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const questionController = require('../controllers/question.controller');
const rules = require('../validators/question-set.validator');
const questionRules = require('../validators/question.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', requireUser(), rules.questionSetRules, validate, controller.create);
router.patch('/:id', requireUser(), rules.questionSetRules, validate, controller.update);
router.delete('/:id', requireUser(), controller.remove);
router.post('/:id/cover', requireUser(), uploadCover, controller.uploadCover);
router.post('/:setId/questions', requireUser(), questionRules.questionRules, validate, questionController.create);

module.exports = router;

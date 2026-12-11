const { body } = require('express-validator');

const sessionCreateRules = [
  body('question_set_id')
    .exists().withMessage('question_set_id is required.')
    .bail()
    .isInt({ min: 1 }).withMessage('question_set_id must be a positive whole number.')
    .toInt(),
];

const sessionJoinRules = [
  body('join_code')
    .exists().withMessage('join_code is required.')
    .bail()
    .isString().withMessage('join_code must be text.')
    .bail()
    .trim()
    .matches(/^[1-9][0-9]{5}$/).withMessage('join_code must be a six digit code.'),
  body('nickname')
    .exists().withMessage('nickname is required.')
    .bail()
    .isString().withMessage('nickname must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 20 }).withMessage('nickname must be 2 to 20 characters long.'),
];

const answerRules = [
  body('choice_id')
    .optional()
    .isInt({ min: 1 }).withMessage('choice_id must be a positive whole number.')
    .toInt(),
];

module.exports = { sessionCreateRules, sessionJoinRules, answerRules };

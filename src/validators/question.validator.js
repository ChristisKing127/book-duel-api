const { body } = require('express-validator');

const questionRules = [
  body('text')
    .exists().withMessage('text is required.')
    .bail()
    .isString().withMessage('text must be text.')
    .bail()
    .trim()
    .isLength({ min: 1 }).withMessage('text must not be empty.'),
  body('type')
    .exists().withMessage('type is required.')
    .bail()
    .isIn(['multiple_choice', 'true_false']).withMessage("type must be 'multiple_choice' or 'true_false'."),
  body('time_limit_sec')
    .optional()
    .isInt({ min: 5, max: 60 }).withMessage('time_limit_sec must be between 5 and 60.')
    .toInt(),
  body('position')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('position must be between 1 and 50.')
    .toInt(),
];

module.exports = { questionRules };

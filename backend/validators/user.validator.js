import { body, validationResult } from 'express-validator';

export const validatePreferences = [
  body('smsOptedIn').isBoolean().withMessage('مقدار دریافت پیامک تبلیغاتی نامعتبر است.'),
  body('emailOptedIn').isBoolean().withMessage('مقدار دریافت ایمیل تبلیغاتی نامعتبر است.'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'اطلاعات ارسالی نامعتبر است.', details: errors.array() } });
      return;
    }
    next();
  },
];

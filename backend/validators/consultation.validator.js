import { body, validationResult } from 'express-validator';

const IRAN_MOBILE_REGEX = /^09\d{9}$/;

function handleValidation(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'اطلاعات ارسالی نامعتبر است.',
        details: errors.array(),
      },
    });
    return;
  }

  next();
}

export const validateConsultationRequest = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('نام باید بین ۲ تا ۱۰۰ کاراکتر باشد.'),

  body('mobile')
    .trim()
    .matches(IRAN_MOBILE_REGEX)
    .withMessage('شماره موبایل معتبر نیست.'),

  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('ایمیل معتبر نیست.')
    .normalizeEmail(),

  body('subject')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 }),

  body('message')
    .trim()
    .isLength({ min: 5, max: 2000 })
    .withMessage('پیام باید بین ۵ تا ۲۰۰۰ کاراکتر باشد.'),

  body('productId')
    .optional({ values: 'falsy' })
    .isUUID()
    .withMessage('محصول انتخاب‌شده معتبر نیست.'),

  handleValidation,
];

export const validateConsultationOtp = [
  body('mobile')
    .trim()
    .matches(IRAN_MOBILE_REGEX)
    .withMessage('شماره موبایل معتبر نیست.'),

  body('code')
    .trim()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('کد تأیید باید ۶ رقمی باشد.'),

  handleValidation,
];

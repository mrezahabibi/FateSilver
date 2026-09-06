import { body, validationResult } from 'express-validator';

const IRAN_MOBILE_REGEX = /^09\d{9}$/;
// At least 8 chars, one letter, one number — reasonable without being punitive.
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'اطلاعات ارسالی نامعتبر است.', details: errors.array() } });
    return;
  }
  next();
}

export const validateRegister = [
  body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('نام معتبر نیست.'),
  body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('نام خانوادگی معتبر نیست.'),
  body('email').trim().isEmail().withMessage('ایمیل معتبر نیست.').normalizeEmail(),
  body('mobile').trim().matches(IRAN_MOBILE_REGEX).withMessage('شماره موبایل معتبر نیست.'),
  body('password').matches(PASSWORD_REGEX).withMessage('رمز عبور باید حداقل ۸ کاراکتر و شامل حرف و عدد باشد.'),
  body('passwordConfirmation').custom((value, { req }) => value === req.body.password).withMessage('تکرار رمز عبور مطابقت ندارد.'),
  handleValidation,
];

export const validateLogin = [
  body('email').trim().isEmail().withMessage('ایمیل معتبر نیست.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('رمز عبور الزامی است.'),
  handleValidation,
];

export const validateOtpRequest = [
  body('mobile').trim().matches(IRAN_MOBILE_REGEX).withMessage('شماره موبایل معتبر نیست.'),
  body('purpose').optional().isIn(['login', 'register', 'verify_mobile']),
  handleValidation,
];

export const validateOtpVerify = [
  body('mobile').trim().matches(IRAN_MOBILE_REGEX).withMessage('شماره موبایل معتبر نیست.'),
  body('code').trim().isLength({ min: 4, max: 8 }).withMessage('کد وارد شده معتبر نیست.'),
  handleValidation,
];

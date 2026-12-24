import bcrypt from 'bcryptjs';

export function normalizeSecurityAnswer(answer, questionKey) {
  let normalized = String(answer || '').trim();

  if (questionKey === 'mom_date_of_birth') {
    normalized = normalized
      .replace(/[۰-۹]/g, (digit) =>
        String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
      )
      .replace(/[-.]/g, '/');

    return normalized;
  }

  return normalized.toLowerCase();
}

export async function hashSecurityAnswer(answer, questionKey) {
  const normalized = normalizeSecurityAnswer(answer, questionKey);

  if (!normalized) {
    throw new Error('Security answer cannot be empty.');
  }

  return bcrypt.hash(normalized, 12);
}

export async function verifySecurityAnswer(
  answer,
  answerHash,
  questionKey
) {
  const normalized = normalizeSecurityAnswer(answer, questionKey);

  if (!normalized || !answerHash) {
    return false;
  }

  return bcrypt.compare(normalized, answerHash);
}

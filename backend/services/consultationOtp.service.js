import { randomInt } from "node:crypto";
import { Smsir } from "smsir-js";
import { env } from "../config/env.js";
import { hashToken } from "../utils/auth.js";

const OTP_EXPIRY_MINUTES = 5;
const MAX_ATTEMPTS = 5;

export async function sendConsultationOtp(mobile) {
  if (!env.smsIr.isConfigured) {
    throw new Error("SMS.ir OTP service is not configured");
  }

  const code = String(randomInt(100000, 1000000));
  const smsir = new Smsir(env.smsIr.apiKey);

  const response = await smsir.SendVerifyCode(
    mobile,
    Number(env.smsIr.otpTemplateId),
    [
      {
        Name: "CODE",
        Value: code,
      },
    ]
  );

  console.log(
    `[SMS] Consultation OTP: HTTP ${response.status} RESPONSE: ${JSON.stringify(response.data)}`
  );

  return {
    code,
    codeHash: hashToken(code),
    expiresAt: new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    ),
  };
}

export const consultationOtpConfig = {
  expiryMinutes: OTP_EXPIRY_MINUTES,
  maxAttempts: MAX_ATTEMPTS,
};


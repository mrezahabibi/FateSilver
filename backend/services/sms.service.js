import { randomInt } from "node:crypto";
import { Smsir } from "smsir-js";
import { env } from "../config/env.js";

export async function sendOtpSms(mobile) {
  if (!env.smsIr.isConfigured) {
    throw new Error("SMS.ir OTP service is not configured");
  }

  const code = String(randomInt(100000, 1000000));

  const smsir = new Smsir(env.smsIr.apiKey);

  try {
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
      `[SMS] SMS.ir OTP: HTTP ${response.status} RESPONSE: ${JSON.stringify(response.data)}`
    );

    return {
      success: true,
      code,
      status: response.data?.status ?? null,
    };
  } catch (error) {
    const status = error?.response?.status;
    const data = error?.response?.data;

    console.error(
      `[SMS] SMS.ir OTP failed${status ? `: HTTP ${status}` : ""}`,
      data || error.message
    );

    throw new Error(
      `SMS.ir OTP failed${status ? `: HTTP ${status}` : ""}`
    );
  }
}


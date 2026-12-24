import { Smsir } from "smsir-js";
import { env } from "../config/env.js";

function getSmsClient() {
  if (!env.smsIr.adminApiKey) {
    throw new Error("SMS.ir admin SMS service is not configured");
  }

  return new Smsir(env.smsIr.adminApiKey);
}

export async function sendAdminConsultationSms({ name, mobile }) {
  if (
    !env.smsIr.adminApiKey ||
    !env.smsIr.adminMobile ||
    !env.smsIr.adminTemplateId
  ) {
    throw new Error("SMS.ir admin SMS service is not configured");
  }

  const smsir = getSmsClient();

  const response = await smsir.SendVerifyCode(
    env.smsIr.adminMobile,
    Number(env.smsIr.adminTemplateId),
    [
      {
        Name: "NAME",
        Value: name,
      },
      {
        Name: "PHONE",
        Value: mobile,
      },
    ]
  );

  return {
    success: true,
    status: response.data?.status ?? null,
  };
}

export async function sendAdminLoginOtp({ mobile, code }) {
  if (
    !env.smsIr.adminApiKey ||
    !env.smsIr.adminTemplateId
  ) {
    throw new Error(
      "SMS.ir admin OTP service is not configured"
    );
  }

  if (!mobile || !code) {
    throw new Error(
      "Admin OTP mobile and code are required"
    );
  }

  const smsir = getSmsClient();

  try {
    const response = await smsir.SendVerifyCode(
      mobile,
      Number(env.smsIr.adminTemplateId),
      [
        {
          Name: "CODE",
          Value: String(code),
        },
      ]
    );

    console.log(
      `[SMS] Admin login OTP sent: HTTP ${response.status}`
    );

    return {
      success: true,
      status: response.data?.status ?? null,
    };
  } catch (error) {
    const status = error?.response?.status;

    console.error(
      `[SMS] Admin login OTP failed${status ? `: HTTP ${status}` : ""}`
    );

    throw new Error(
      `SMS.ir admin login OTP failed${status ? `: HTTP ${status}` : ""}`
    );
  }
}

export async function sendAdmin2FARecoveryOtp({
  mobile,
  code,
}) {
  return sendAdminLoginOtp({
    mobile,
    code,
  });
}

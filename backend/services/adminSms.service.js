import { Smsir } from "smsir-js";
import { env } from "../config/env.js";

export async function sendAdminConsultationSms({ name, mobile }) {
  if (
    !env.smsIr.adminApiKey ||
    !env.smsIr.adminMobile ||
    !env.smsIr.adminTemplateId
  ) {
    throw new Error("SMS.ir admin SMS service is not configured");
  }

  const smsir = new Smsir(env.smsIr.adminApiKey);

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

  console.log(
    `[SMS] Admin consultation SMS: HTTP ${response.status} RESPONSE: ${JSON.stringify(response.data)}`
  );

  return response.data;
}

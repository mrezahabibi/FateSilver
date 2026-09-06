import { env } from "../config/env.js";

export async function sendOtpSms(mobile) {
  if (!env.meliPayamak.isConfigured) {
    throw new Error("MeliPayamak OTP service is not configured");
  }

  const response = await fetch(env.meliPayamak.otpUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: mobile,
    }),
  });

  const text = await response.text();

  console.log(`[SMS] MeliPayamak: HTTP ${response.status}`);

  if (!response.ok) {
    console.error("[SMS] ERROR:", text);
    throw new Error(
      `MeliPayamak OTP failed: HTTP ${response.status}`
    );
  }

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON response from MeliPayamak OTP service");
  }

  if (!data.code) {
    throw new Error(
      data.status || "MeliPayamak did not return an OTP code"
    );
  }

  return {
    success: true,
    code: String(data.code),
    status: data.status || null,
  };
}
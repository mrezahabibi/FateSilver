import "dotenv/config";

const otpUrl = process.env.MELIPAYAMAK_OTP_URL;

if (!otpUrl) {
  throw new Error("MELIPAYAMAK_OTP_URL is missing");
}

const statusUrl = otpUrl.replace(
  "/api/send/otp/",
  "/api/receive/status/"
);

const recIds = process.argv
  .slice(2)
  .map(Number)
  .filter(Number.isFinite);

if (!recIds.length) {
  throw new Error(
    "Usage: node test-delivery.js REC_ID [REC_ID...]"
  );
}

const response = await fetch(statusUrl, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ recIds }),
});

const text = await response.text();

console.log("HTTP:", response.status);
console.log("Response:", text);

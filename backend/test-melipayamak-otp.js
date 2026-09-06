import "dotenv/config";

const otpUrl = process.env.MELIPAYAMAK_OTP_URL;
const to = process.argv[2];

if (!otpUrl) {
  throw new Error("MELIPAYAMAK_OTP_URL is missing");
}

if (!to) {
  throw new Error('Usage: node test-melipayamak-otp.js "09xxxxxxxxx"');
}

console.log("Testing MeliPayamak OTP...");
console.log("URL configured:", Boolean(otpUrl));
console.log("Mobile:", to);

const response = await fetch(otpUrl, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    to,
  }),
});

const text = await response.text();

console.log("HTTP:", response.status);
console.log("Response:", text);
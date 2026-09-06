import "dotenv/config";

const username = process.env.MELIPAYAMAK_USERNAME;
const password = process.env.MELIPAYAMAK_PASSWORD;
const from = process.env.MELIPAYAMAK_SENDER_NUMBER;

const to = process.argv[2];
const text = process.argv[3] || "تست پیامک FateSilver";

if (!username || !password || !from) {
  throw new Error(
    "MELIPAYAMAK_USERNAME / MELIPAYAMAK_PASSWORD / MELIPAYAMAK_SENDER_NUMBER missing"
  );
}

if (!to) {
  throw new Error(
    "Usage: node test-simple-sms.js MOBILE \"TEXT\""
  );
}

const params = new URLSearchParams({
  username,
  password,
  to,
  from,
  text,
  isFlash: "false",
});

const response = await fetch(
  "https://rest.payamak-panel.com/api/SendSMS/SendSimpleSMS",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  }
);

console.log("HTTP:", response.status);
console.log("Response:", await response.text());

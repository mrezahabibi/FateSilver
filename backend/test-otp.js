const params = new URLSearchParams({
  username: process.env.MELIPAYAMAK_USERNAME,
  password: process.env.MELIPAYAMAK_API_KEY,
  to: "09389736566",
  from: "شماره-خط-اختصاصی",
  code: "123456",
});

const response = await fetch(
  "https://rest.payamak-panel.com/api/SendSMS/SendOtp",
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

import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;
const serviceId = process.env.TWILIO_SERVICE_ID!;
const fromNumber = process.env.TWILIO_FROM_NUMBER!;
const channel = process.env.TWILIO_CHANNEL!;

const client = twilio(accountSid, authToken);

export async function sendOtp(phone: string, code: string) {
  // return client.messages.create({
  //   body: `Your OTP is ${code}`,
  //   from: fromNumber,
  //   to: phone,
  // });
  return client.verify.v2.services(serviceId)
  .verifications
  .create({to: fromNumber, channel: channel})
  .then(verification => console.log(verification.sid));
}

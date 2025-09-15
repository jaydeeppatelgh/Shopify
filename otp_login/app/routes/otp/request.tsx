import pkg from "@remix-run/node";
const { json } = pkg;
import { sendOtp } from "../../utils/twilio.server";

let otpStore: Record<string, string> = {}; // 🔥 in-memory store (replace with Redis/DB in production)

export async function requestOTP(request: any) {
  const { phone } = await request.json();
  const code = Math.floor(100000 + Math.random() * 900000).toString();

  otpStore[phone] = code;

  await sendOtp(phone, code);

  return json({ success: true });
};

export const loader = requestOTP;
export const action = requestOTP;
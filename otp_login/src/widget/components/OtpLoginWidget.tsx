import { useState, useEffect } from "react";
import PhoneInput from "react-phone-input-2";
import createAndSubmitLoginForm from "./loginForm";
import { OtpInput } from "./OTPInput";
import generatePassword from "../../../app/components/generatePassword";
import db from "../../../app/db.server";

declare global {
  interface Window {
    currentShop?: string;
    widgetconfig: any;
  }
}

export default function OtpLoginWidget({ redirectTo = "/account" }: { redirectTo?: string }) {
  const [phone, setPhone] = useState("");
  const [dialCode, setDialCode] = useState<string>("");
  const [numberWithoutDialCode, setNumberWithoutDialCode] = useState("");
  const [otp, setOtp] = useState("");
  const [otpArray, setOtpArray] = useState<string[]>(["", "", "", ""]);
  const [config, setConfig] = useState<any>([]);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string>(""); // ✅ toast state
  const [error, setError] = useState<{ phone: string; otp: string }>({ phone: "", otp: "" });
  const API_PROXY_BASE = "/apps/otp";
  // Auto-hide toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setConfig(window.widgetconfig);
  }, []);

  const sendOtp = async () => {
    setLoading(true);
    setError({ phone: "", otp: "" });

    try {
      const res = await fetch(`${API_PROXY_BASE}/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setStep("otp");
        setToast("OTP sent to your phone ✅"); // ✅ toast
      } else {
        setToast("❌ Failed to send OTP");
      }
    } catch (err) {
      setLoading(false);
      setToast("⚠️ Network error, try again.");
    }
  };

  const verifyOtp = async (otpCode: string) => {
    setLoading(true);
    setError({ phone: "", otp: "" });

    try {
      const res = await fetch(`${API_PROXY_BASE}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otpCode }),
      });

      const data = await res.json();
      setLoading(false);

      if (data?.customer) {
        setToast("🎉 Login successful!");
        const passGenerate = generatePassword(phone, data?.shopDomain);
        createAndSubmitLoginForm(data?.customer?.email, passGenerate);
      } else {
        setError((prev) => ({ ...prev, otp: "Invalid OTP, try again" }));
      }
    } catch (err) {
      setLoading(false);
      setToast("Invalid OTP, try again.");
    }
  };

  return (
    <div className="relative otp-login-widget__main">
      {/* ✅ Toast message */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg text-[1.4rem] animate-fade-in">
          {toast}
        </div>
      )}

      {/* Main Box */}
      <h2 className="!text-4xl !font-bold text-center text-foreground">{config?.mainHeading ? config.mainHeading : "Mobile OTP Login"}</h2>
      <div className="max-w-[47.8rem] flex flex-col p-6 mx-auto my-8 bg-white rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)]">

        {step === "phone" ? (
          <>
            <h2 className="!text-3xl !font-bold text-center text-foreground">{config?.step1?.heading ? config?.step1?.heading : "Welcome"}</h2>
            <p className="text-center mt-3.5 text-muted-foreground">{config?.step1?.subHeading ? config?.step1?.subHeading : "Enter your mobile number to get started"}</p>
            <div className="text-left">
              <label htmlFor="phone" className="text-[1.4rem] font-medium text-muted-foreground">
                {config?.step1?.mobileLabel ? config?.step1?.mobileLabel : "Mobile Number"}
              </label>
              <PhoneInput
                country={"in"}
                enableSearch={true}
                value={phone}
                isValid={(value: string, country: any) => {
                  const phoneWithoutDialCode = value.startsWith(country?.dialCode)
                  ? value.slice(country?.dialCode.length)
                  : value;
                  setNumberWithoutDialCode(phoneWithoutDialCode);
                  if (value.match(/12345/)) {
                    return 'Invalid value: '+value+', '+country.name;
                  } else if (value.match(/1234/)) {
                    return false;
                  } else {
                    return true;
                  }
                }}
                onChange={(phone: string, country: any) => {
                  setDialCode(country?.dialCode);
                  setPhone(phone);
                  if (phone) setError((prev) => ({ ...prev, phone: "" }));
                }}
                inputClass={`my-4 !pl-[4rem] !py-[1rem] pr-[1rem] !w-full ${
                  error.phone ? "bg-[#ffe5e5] outline-none shadow-[0_0_0_.1rem_red]" : ""
                }`}
              />
              {error.phone && <span className="text-red-500 text-[1.3rem] mb-1">{error.phone}</span>}
            </div>

            <button
              style={{
                color: config?.step1?.buttonTextColor, 
                backgroundColor: `${config?.step1?.buttonBgColor || "transperent"}`,
                border: `${config?.step1?.buttonBorderWidth || 0} solid ${config?.step1?.buttonBorderColor || "#000"}`
              }}
              onClick={() => {
                if (!phone) {
                  setError((prev) => ({ ...prev, phone: "Phone number is required." }));
                  return;
                }
                sendOtp();
              }}
              disabled={loading}
              className="w-full py-2 !mt-4 rounded cursor-pointer button button--primary"
            >
              {loading ? "Sending..." : `${config?.step1?.buttonLabel ? config?.step1?.buttonLabel : "Send Verification Code"}`}
            </button>
          </>
        ) : (
          <>
            <h2 className="!text-3xl !font-bold text-center text-foreground">{config?.step2?.heading ? config.step2.heading : "Enter Verification Code"}</h2>
            <p className="text-center mt-3.5 text-muted-foreground">{ config?.step2?.subHeading ? config.step2.subHeading : "We've sent a 4-digit code to your mobile number"}</p>
            <OtpInput value={otpArray} onChange={setOtpArray} />

            {error.otp && <span className="text-red-500 text-[1.3rem] mb-1">{error.otp}</span>}
            <button 
              onClick={() => {
                if (!phone) {
                  setError((prev) => ({ ...prev, phone: "Phone number is required." }));
                  return;
                }
                sendOtp();
              }}
              disabled={loading}
              className="!text-2xl !mt-4 !mb-0 !bg-transparent !p-0 !border-0 !min-w-0 !min-h-0 before:!border-0 after:!border-0 before:!shadow-none after:!shadow-none !text-blue-400">{config?.step2?.resendLabel ? config.step2.resendLabel : "Didn't receive the code? Resend"}</button>
            <button
              style={{
                color: config?.step2?.verifyButtonTextColor, 
                backgroundColor: config?.step2?.verifyButtonBgColor,
                border: `${config?.step2?.verifyButtonBorderWidth || 0} solid ${config?.step2?.verifyButtonBorderColor || "#000"}`
              }}
              onClick={() => {
                const otp = otpArray.join("");
                if (!otp || otp.length < 4) {
                  setError((prev) => ({ ...prev, otp: "Please enter 4 digit code" }));
                  return;
                }
                setOtp(otp); // store final OTP string
                verifyOtp(otp);
              }}
              disabled={loading}
              className="w-full py-2 !mt-[2.4rem] !mb-0 rounded cursor-pointer button button--primary"
            >
              {loading ? "Verifying..." : `${ config?.step2?.verifyButtonLabel ? config.step2.verifyButtonLabel : "Verify Code"}`}
            </button>
            <p className="mt-[2.4rem] !mb-0 text-center text-muted-foreground">Code sent to {numberWithoutDialCode}</p>
            <button 
              onClick={() => {
                setPhone("");
                setError((prev) => ({...prev, phone: ""}));
                setStep("phone");
              }}
              className="!text-2xl !mt-0 !mb-4 !bg-transparent !p-0 !border-0 !min-w-0 !min-h-0 before:!border-0 after:!border-0 before:!shadow-none after:!shadow-none !text-blue-400">Change number</button>
          </>
        )}
      </div>
    </div>
  );
}

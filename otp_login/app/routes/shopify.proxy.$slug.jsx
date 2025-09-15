import pkg from "@remix-run/node";
const { json } = pkg;
import { verifyOTP } from "./otp/verify";
import { requestOTP } from "./otp/request";
import { widgetSettings } from "./otp/stylesettings";

export const loader = async ({ params, request }) => {
  return handleProxy(params.slug, request);
};

export const action = async ({ params, request }) => {
  return handleProxy(params.slug, request);
};

async function handleProxy(slug, request) {
  // You can extend this switch as per your API routes
  switch (slug) {
    case "verify":
      return verifyOTP(request);
    case "request":
      return requestOTP(request);
    case "widgetsetting":
      return widgetSettings(request);
    default:
      return json({ error: "Not Found" }, { status: 404 });
  }
}
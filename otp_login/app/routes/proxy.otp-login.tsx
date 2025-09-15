import type { LoaderFunction } from "@remix-run/node";
import pkg from "@remix-run/node";
const { json } = pkg;
import { useLoaderData } from "@remix-run/react";
import OtpLoginWidget from "../../src/widget/components/OtpLoginWidget";

export const loader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  return json({
    shop: url.searchParams.get("shop"),
    customerId: url.searchParams.get("logged_in_customer_id"),
    redirectTo: "/account", // 👈 redirect after OTP success
  });
};

export default function ProxyOtpLogin() {
  const { shop, customerId, redirectTo } = useLoaderData<typeof loader>();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-lg w-full">
        <h1 className="text-xl font-bold mb-4">OTP Login for {shop}</h1>
        {customerId && (
          <p className="mb-2 text-sm text-gray-500">
            Already logged in as customer #{customerId}
          </p>
        )}
        <OtpLoginWidget redirectTo={redirectTo} />
      </div>
    </div>
  );
}

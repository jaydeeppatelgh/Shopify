import pkg from "@remix-run/node";
const { json } = pkg;
import twilio from "twilio";
import { authenticate } from "../../shopify.server";
import generatePassword from "../../components/generatePassword"

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const serviceId = process.env.TWILIO_SERVICE_ID;

const client = twilio(accountSid, authToken);

let otpStore = {};

export async function verifyOTP(request) {
  const url = new URL(request.url);
  const shopDomain = url.searchParams.get("shop");
  const { phone, code } = await request.json();
  const { admin, storefront } = await authenticate.public.appProxy(request);
  const gmail = `${phone}@${shopDomain}`;
  const password = await generatePassword(phone, shopDomain);
  await client.verify.v2.services(serviceId)
    .verificationChecks
    .create({to: `+${phone}`, code: code})
    .then(verification_check => {  
      console.log(verification_check);
      otpStore["status"] = verification_check.status;
      otpStore["valid"] = verification_check.valid;
    });
    console.log("otpStore ", otpStore);
  if (!otpStore["valid"] && otpStore["status"] !== "approved") {
    return json({ success: false, error: "Invalid OTP" }, { status: 400 });
  }

  delete otpStore[phone]; // clear after success
  delete otpStore["status"];
  delete otpStore["valid"];
  console.log("Moved forward");
  // check customer by phone
  // Step 2: Query Shopify for customer by phone
  const response = await admin.graphql(
    `#graphql
    query getCustomerByPhone($query: String!) {
      customers(first: 1, query: $query) {
        nodes {
          id
          firstName
          lastName
          email
          phone
        }
      }
    }`,
    {
      variables: {
        query: `phone:+${phone}`, // phone must already include country code (e.g. +91) if needed
      },
    }
  );

  const customerData = await response.json();
  console.log("customerData", customerData);
  const customer = customerData?.data?.customers?.nodes ?? [];
  console.log("Customer", customer);
  // Step 3: If customer does not exist → needs registration
  if (customer.length === 0) {
    try {
      const customerRegisterResponse = await storefront.graphql(
        `#graphql
        mutation customerCreate($input: CustomerCreateInput!) {
          customerCreate(input: $input) {
            customer {
              email
              phone
            }
            customerUserErrors {
              field
              message
              code
            }
          }
        }`,
        {
          variables: {
            input: {
              email: gmail,          // string
              phone: `+${phone}`,    // string with country code
              password: password, // string
            },
          },
        }
      );

      const { data } = await customerRegisterResponse.json();
      const errors = data?.customerCreate?.customerUserErrors;

      if (errors.length > 0) {
        console.error("Customer Create Errors:", errors);
        return {
          success: false,
          errors,
        };
      }

      // Success: customer created
      const customer = data?.customerCreate?.customer;
      return {
        success: true,
        customer,
        shopDomain,
      };
    } catch (error) {
      // Network or unexpected errors
      console.error("Exception while creating customer:", error);
      return {
        success: false,
        error: error.message || "Unknown error occurred",
      };
    }
  }

  return json({ success: true, customer: customer[0], shopDomain });
  };

export const loader = verifyOTP;
export const action = verifyOTP;
import pkg from "@remix-run/node";
import { useLoaderData, useFetcher } from "@remix-run/react";
import { Page, Layout, Card, TextField, Button, ColorPicker, hsbToHex, FormLayout, Banner } from "@shopify/polaris";
import { useState } from "react";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import fs from "fs";
import path from "path";
const { json } = pkg;
// ---------- Loader ----------
export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  let settings = await db.settings.findUnique({
    where: { shop },
  });

  if (!settings) {
    settings = await db.settings.create({
      data: {
        shop,
        config: {
          mainHeading: "Mobile OTP Login",
          step1: {
            heading: "Welcome",
            subHeading: "Enter your mobile number to get started",
            mobileLabel: "Mobile Number",
            buttonLabel: "Send Code",
            buttonTextColor: "#ffffff",
            buttonBgColor: "#2563eb",
            buttonBorderWidth: "1px",
            buttonBorderColor: "#2563eb",
          },
          step2: {
            heading: "Enter Verification Code",
            subHeading: "Check your phone for a 4-digit code",
            resendLabel: "Resend Code",
            verifyButtonLabel: "Verify",
            verifyButtonTextColor: "#ffffff",
            verifyButtonBgColor: "#2563eb",
            verifyButtonBorderWidth: "1px",
            verifyButtonBorderColor: "#2563eb",
          },
        },
      },
    });
  }

  return json(settings.config);
}

// ---------- Action ----------
export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const formData = await request.formData();
  const config = JSON.parse(formData.get("config"));

  await db.settings.upsert({
    where: { shop },
    update: { config },
    create: { shop, config },
  });

  // ✅ 2. Write JSON file into theme extension /assets/
  const assetsDir = path.resolve(
    process.cwd(),
    "extensions/theme-extension/assets"
  );
  const outputPath = path.join(assetsDir, `otp-config-${shop}.js`);
  const fileContents = `window.widgetconfig = ${JSON.stringify(config, null, 2)};`;
  fs.writeFileSync(outputPath, fileContents, "utf-8");

  console.log(`Settings written to ${outputPath}`);

  return json({ success: true });
}

// ---------- Component ----------
export default function Index() {
  const data = useLoaderData();
  const fetcher = useFetcher();

  const [config, setConfig] = useState(data);

  const updateField = (path, value) => {
    setConfig((prev) => {
      const copy = structuredClone(prev);
      let target = copy;
      const keys = path.split(".");
      for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
      target[keys[keys.length - 1]] = value;
      return copy;
    });
  };

  const safeHexToHsb = (val, fallback = "#000000") =>
    hexToHsb(val || fallback);
  
  return (
    <Page title="OTP Login Settings" fullWidth>
      <Layout>
        <Layout.Section>
          {/* ✅ Show success banner if fetcher.data.success */}
          {fetcher.data?.success && (
            <Banner
              title=""
              tone="success"
              onDismiss={() => fetcher.data.success = false} // optional, clears banner
            >
              <p>Settings have been updated successfully.</p>
            </Banner>
          )}
        </Layout.Section>
        {/* ---- Left: Polaris Form ---- */}
        <Layout.Section>
          <Card sectioned>
            <fetcher.Form method="post">
              <input type="hidden" name="config" value={JSON.stringify(config)} />

              <FormLayout>
                <TextField
                  label="Main Heading"
                  value={config.mainHeading}
                  onChange={(v) => updateField("mainHeading", v)}
                />

                <TextField
                  label="Step 1 Heading"
                  value={config.step1.heading}
                  onChange={(v) => updateField("step1.heading", v)}
                />

                <TextField
                  label="Step 1 Subheading"
                  value={config.step1.subHeading}
                  onChange={(v) => updateField("step1.subHeading", v)}
                />

                <TextField
                  label="Mobile Number Label"
                  value={config.step1.mobileLabel}
                  onChange={(v) => updateField("step1.mobileLabel", v)}
                />

                <TextField
                  label="Step 1 Button Label"
                  value={config.step1.buttonLabel}
                  onChange={(v) => updateField("step1.buttonLabel", v)}
                />

                {/* <TextField
                  label="Step 1 Button Text Color"
                  value={config.step1.buttonTextColor}
                  onChange={(v) => updateField("step1.buttonTextColor", v)}
                /> */}
                <div style={{display: 'flex', flexDirection: 'column', gap: '.5rem'}}>
                  <label className="w-full ml-6">
                    Step 1 Button Text Color
                  </label>
                  <input
                    type="color"
                    value={config.step1.buttonTextColor}
                    onChange={e => {
                      updateField("step1.buttonTextColor", e.target.value);
                    }}
                  />
                </div>

                <TextField
                  label="Step 1 Button Background Color"
                  value={config.step1.buttonBgColor}
                  onChange={(v) => updateField("step1.buttonBgColor", v)}
                />
                
                <TextField
                  label="Step 1 Button Border Width"
                  value={config.step1.buttonBorderWidth}
                  onChange={(v) => updateField("step1.buttonBorderWidth", v)}
                />

                <TextField
                  label="Step 1 Button Border Color"
                  value={config.step1.buttonBorderColor}
                  onChange={(v) => updateField("step1.buttonBorderColor", v)}
                />

                <TextField
                  label="Step 2 Heading"
                  value={config.step2.heading}
                  onChange={(v) => updateField("step2.heading", v)}
                />

                <TextField
                  label="Step 2 Subheading"
                  value={config.step2.subHeading}
                  onChange={(v) => updateField("step2.subHeading", v)}
                />

                <TextField
                  label="Step 2 Resend Label"
                  value={config.step2.resendLabel}
                  onChange={(v) => updateField("step2.resendLabel", v)}
                />

                <TextField
                  label="Step 2 Verify Button Label"
                  value={config.step2.verifyButtonLabel}
                  onChange={(v) => updateField("step2.verifyButtonLabel", v)}
                />

                <TextField
                  label="Step 2 Button Text Color"
                  value={config.step2.verifyButtonTextColor}
                  onChange={(v) => updateField("step2.verifyButtonTextColor", v)}
                />

                <TextField
                  label="Step 2 Button Background Color"
                  value={config.step2.verifyButtonBgColor}
                  onChange={(v) => updateField("step2.verifyButtonBgColor", v)}
                />

                <TextField
                  label="Step 2 Button Border Width"
                  value={config.step2.verifyButtonBorderWidth}
                  onChange={(v) => updateField("step2.verifyButtonBorderWidth", v)}
                />

                <TextField
                  label="Step 2 Button Border Color"
                  value={config.step2.verifyButtonBorderColor}
                  onChange={(v) => updateField("step2.verifyButtonBorderColor", v)}
                />

                <Button submit variant="primary" size="large">
                  Save Settings
                </Button>
              </FormLayout>
            </fetcher.Form>
          </Card>
        </Layout.Section>

        {/* ---- Right: Preview ---- */}
        <Layout.Section variant="oneThird">
          <Card sectioned>
            <div
              className="otp-preview"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "500px",
                backgroundColor: "#f9fafb",
                padding: "20px",
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: "380px",
                  background: "#fff",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  padding: "24px",
                  textAlign: "center",
                  fontFamily: "Inter, system-ui, sans-serif",
                }}
              >
                {/* Main Heading */}
                <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "16px" }}>
                  {config.mainHeading}
                </h2>

                {/* Step 1 */}
                <div style={{ marginBottom: "32px" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: "500", marginBottom: "4px" }}>
                    {config.step1.heading}
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "16px" }}>
                    {config.step1.subHeading}
                  </p>

                  <label
                    style={{ display: "block", textAlign: "left", fontSize: "14px", marginBottom: "6px" }}
                  >
                    {config.step1.mobileLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                      marginBottom: "16px",
                      fontSize: "14px",
                    }}
                  />

                  <button
                    style={{
                      width: "100%",
                      color: config.step1.buttonTextColor,
                      backgroundColor: config.step1.buttonBgColor,
                      border: `${config.step1.buttonBorderWidth} solid ${config.step1.buttonBorderColor}`,
                      padding: "12px",
                      borderRadius: "8px",
                      fontSize: "15px",
                      fontWeight: "500",
                      cursor: "pointer",
                    }}
                  >
                    {config.step1.buttonLabel}
                  </button>
                </div>

                {/* Divider */}
                <div style={{ borderTop: "1px solid #e5e7eb", margin: "16px 0" }} />

                {/* Step 2 */}
                <div>
                  <h3 style={{ fontSize: "16px", fontWeight: "500", marginBottom: "4px" }}>
                    {config.step2.heading}
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "16px" }}>
                    {config.step2.subHeading}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      justifyContent: "center",
                      marginBottom: "16px",
                    }}
                  >
                    {Array.from({ length: 4 }).map((_, i) => (
                      <input
                        key={i}
                        type="text"
                        maxLength={1}
                        style={{
                          width: "48px",
                          height: "48px",
                          textAlign: "center",
                          fontSize: "18px",
                          borderRadius: "8px",
                          border: "1px solid #d1d5db",
                        }}
                      />
                    ))}
                  </div>

                  <p
                    style={{
                      fontSize: "13px",
                      marginBottom: "12px",
                      color: "#2563eb",
                      cursor: "pointer",
                    }}
                  >
                    {config.step2.resendLabel}
                  </p>

                  <button
                    style={{
                      width: "100%",
                      color: config.step2.verifyButtonTextColor,
                      backgroundColor: config.step2.verifyButtonBgColor,
                      border: `${config.step2.verifyButtonBorderWidth} solid ${config.step2.verifyButtonBorderColor}`,
                      padding: "12px",
                      borderRadius: "8px",
                      fontSize: "15px",
                      fontWeight: "500",
                      cursor: "pointer",
                    }}
                  >
                    {config.step2.verifyButtonLabel}
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

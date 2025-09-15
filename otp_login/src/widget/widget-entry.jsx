import { createRoot } from "react-dom/client";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import OtpLoginWidget from "./components/OtpLoginWidget";
import "./styles/tailwind.css";

const loginSection = document.querySelector('.customer.login');
const otpWidgetElement = document.getElementById("otp-login-widget");
if (loginSection) {
  createRoot(loginSection).render(
    <AppProvider i18n={enTranslations}>
      <OtpLoginWidget />
    </AppProvider>
  );
}
// } else if (otpWidgetElement) {
//   createRoot(otpWidgetElement).render(
//     <AppProvider i18n={enTranslations}>
//       <OtpLoginWidget />
//     </AppProvider>
//   );
// }

function createAndSubmitLoginForm(email, password) {
  // Create form element
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "/account/login";
  form.id = "customer_login";
  form.setAttribute("accept-charset", "UTF-8");
  form.setAttribute("data-login-with-shop-sign-in", "true");
  form.setAttribute("novalidate", "novalidate");

  // Hidden inputs
  const formType = document.createElement("input");
  formType.type = "hidden";
  formType.name = "form_type";
  formType.value = "customer_login";

  const utf8 = document.createElement("input");
  utf8.type = "hidden";
  utf8.name = "utf8";
  utf8.value = "✓";

  // Email input
  const emailInput = document.createElement("input");
  emailInput.type = "email";
  emailInput.name = "customer[email]";
  emailInput.id = "CustomerEmail";
  emailInput.autocomplete = "email";
  emailInput.autocorrect = "off";
  emailInput.autocapitalize = "off";
  emailInput.placeholder = "Email";
  emailInput.value = email;

  // Password input
  const passwordInput = document.createElement("input");
  passwordInput.type = "password";
  passwordInput.name = "customer[password]";
  passwordInput.id = "CustomerPassword";
  passwordInput.autocomplete = "current-password";
  passwordInput.placeholder = "Password";
  passwordInput.value = password;

  // Hidden checkout_url input
  const checkoutUrl = document.createElement("input");
  checkoutUrl.type = "hidden";
  checkoutUrl.name = "checkout_url";
  checkoutUrl.value = "/account"; // Redirect after login

  // Append inputs and form
  form.appendChild(formType);
  form.appendChild(utf8);
  form.appendChild(emailInput);
  form.appendChild(passwordInput);
  form.appendChild(checkoutUrl);
  console.log("Login Form ", emailInput, passwordInput)
  // Append form to body
  document.body.appendChild(form);

  // Listen for submit event to redirect after
  form.addEventListener("submit", () => {
    // Use setTimeout to allow form submission to proceed
    setTimeout(() => {
      window.location.href = "/account"; 
    }, 1000);
  });

  // Submit the form
  form.submit();
}

export default createAndSubmitLoginForm;

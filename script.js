// Form validation with JavaScript.
//
// The plan, worked out before writing any code:
//   1. One validator function per field. It is given the form and returns an
//      error message, or "" when the field is fine. No page code inside.
//   2. One function, showField, that runs a field's validator and puts the
//      answer on the page: the message, the red or green border, aria-invalid.
//   3. Events decide WHEN showField runs. Not while a field is still being
//      typed in for the first time, because an error before you have finished
//      is rude. After a field has been left once, it is checked on every key.

// What a postal code must look like in each country, and an example to show.
const POSTAL_RULES = {
  ZA: { pattern: /^\d{4}$/, hint: "4 digits, like 8001" },
  NA: { pattern: /^\d{5}$/, hint: "5 digits, like 10001" },
  BW: { pattern: null, hint: "" }, // Botswana does not use postal codes
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, hint: "like SW1A 1AA" },
  US: { pattern: /^\d{5}(-\d{4})?$/, hint: "5 digits, like 90210" },
};

// A third answer a validator may give, beside a message and "": the field
// cannot be judged yet. It is shown neither red nor green.
const WAITING = Symbol("waiting");

const validators = {
  email(form) {
    const input = form.elements.email;
    // The Constraint Validation API: the browser has already worked out
    // what is wrong and reports it on input.validity.
    if (input.validity.valueMissing) return "Enter your email address.";
    if (input.validity.typeMismatch) return "That does not look like an email address. It needs an @ and a domain.";
    if (!/\.[a-z]{2,}$/i.test(input.value.trim())) return "The part after the @ needs an ending like .co.za or .com.";
    return "";
  },

  country(form) {
    return form.elements.country.value === "" ? "Choose your country." : "";
  },

  postal(form) {
    const rule = POSTAL_RULES[form.elements.country.value];
    const value = form.elements.postal.value.trim();
    // No country chosen yet, so there is no rule to check the code against.
    // Calling it right would be a guess, and so would calling it wrong.
    if (!rule) return value === "" ? "Enter your postal code." : WAITING;
    if (rule.pattern === null) return ""; // nothing to check for this country
    if (value === "") return "Enter your postal code.";
    if (!rule.pattern.test(value)) return `A postal code there is ${rule.hint}.`;
    return "";
  },

  password(form) {
    const { value } = form.elements.password;
    if (value === "") return "Choose a password.";
    if (value.length < 8) return `Use at least 8 characters. You have ${value.length}.`;
    if (!/[a-z]/i.test(value) || !/\d/.test(value)) return "Use at least one letter and one number.";
    return "";
  },

  confirm(form) {
    const { value } = form.elements.confirm;
    if (value === "") return "Type the password again.";
    if (value !== form.elements.password.value) return "The two passwords do not match.";
    return "";
  },
};

// A change to one field can make another one right or wrong.
const DEPENDENTS = { country: ["postal"], password: ["confirm"] };

const form = document.querySelector("#signup");
const formMessage = document.querySelector("#form-message");
const touched = new Set(); // names of the fields the user has left at least once

function showField(name) {
  const input = form.elements[name];
  const answer = validators[name](form);
  const waiting = answer === WAITING;
  const message = waiting ? "" : answer;
  const errorLine = document.querySelector(`#${name}-error`);

  // setCustomValidity tells the browser the field is invalid (any text) or
  // valid (""). That is what makes :user-invalid and :user-valid match in CSS.
  input.setCustomValidity(message);
  input.setAttribute("aria-invalid", String(message !== ""));
  input.classList.toggle("invalid", message !== "");
  input.classList.toggle("valid", message === "" && !waiting);
  input.classList.toggle("waiting", waiting);
  errorLine.textContent = waiting ? "This is checked once you choose a country." : message;
  errorLine.classList.toggle("hint", waiting);
  return message === "";
}

function check(name) {
  if (touched.has(name)) showField(name);
  for (const dependent of DEPENDENTS[name] ?? []) {
    if (touched.has(dependent)) showField(dependent);
  }
}

// Leaving a field validates it. focusout is used because blur does not bubble.
form.addEventListener("focusout", (event) => {
  const { name } = event.target;
  if (!(name in validators)) return;
  touched.add(name);
  check(name);
});

// Typing validates live, but only in fields that have been left once.
form.addEventListener("input", (event) => {
  const { name } = event.target;
  if (!(name in validators)) return;
  formMessage.textContent = "";
  formMessage.className = "form-message";
  check(name);
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // nothing is sent anywhere

  const names = Object.keys(validators);
  names.forEach((name) => touched.add(name));
  const invalid = names.filter((name) => !showField(name));

  if (invalid.length > 0) {
    formMessage.textContent = invalid.length === 1
      ? "One field still needs fixing."
      : `${invalid.length} fields still need fixing.`;
    formMessage.className = "form-message problem";
    form.elements[invalid[0]].focus(); // take the user to the first problem
    return;
  }

  formMessage.textContent = "High five! ✋ Everything checks out.";
  formMessage.className = "form-message success";
});

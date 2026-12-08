# js-form-validation

Practice for the "Form Validation with JavaScript" lesson of [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-form-validation-with-javascript). A form with Email, Country, Postal code, Password and Confirm password, validated entirely in JavaScript.

**Live:** https://gtdae.github.io/js-form-validation/

## How it works

- The form has `novalidate`, so the browser shows none of its own error bubbles.
- **One validator function per field** in `script.js`. Each returns an error message, or an empty string when the field is fine.
- **`showField`** runs a validator and puts the result on the page: the message under the field, a red or green border, and `aria-invalid`. It also calls `setCustomValidity`, which is what makes the CSS `:user-invalid` and `:user-valid` pseudo-classes match.
- **When it runs.** A field is first checked when you leave it. From then on it is checked on every keystroke, so a mistake clears the moment it is fixed.
- **Fields that depend on each other.** The postal code rule changes with the country, and the confirmation is checked again when the password changes.
- **A field that cannot be judged yet.** A postal code typed before a country is chosen is shown neither red nor green, with a note that it is checked once a country is chosen. At first it went green, which looked like approval of a code nobody had checked. Fixed on review, 8 December 2026.
- **Submitting** checks everything. With problems left it says how many and moves focus to the first one. With none it gives a high five. Nothing is sent anywhere.

Postal code formats: South Africa 4 digits, Namibia 5 digits, United Kingdom like SW1A 1AA, United States 5 digits with an optional +4. Botswana has no postal codes, so the field may be left empty there. These are simple shape checks, not a lookup of real codes.

## Checked

33 jsdom checks: no error before a field is left, live updates after, every postal rule, the password rules, the dependent fields, and all three submit outcomes. Screenshot from headless Chrome looked at.

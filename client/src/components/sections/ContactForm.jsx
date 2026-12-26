import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck } from "lucide-react";

import { useConsent } from "@/context/ConsentContext";
import { SERVICES } from "@/data/content";
import { EMAIL_KEY } from "@/lib/consent";
import { local } from "@/lib/storage";
import { apiRequest } from "@/utils/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BUDGETS = ["Under ₹10,000", "₹10,000 to ₹25,000", "₹25,000 to ₹50,000", "Above ₹50,000", "Not sure yet"];

const validate = (values) => {
  const errors = {};
  if (values.name.trim().length < 2) {
    errors.name = "Enter your name.";
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (values.message.trim().length < 8) {
    errors.message = "Tell us a little more (at least 8 characters).";
  }
  if (!values.agree) {
    errors.agree = "Please confirm so that we can reply to you.";
  }
  return errors;
};

function Field({ label, error, optional, children }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional ? <span className="ml-1 font-normal text-muted">(optional)</span> : null}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": error ? errorId : undefined })}
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function ContactForm({ plan, price, autoFocus = false }) {
  const { consent } = useConsent();
  const [values, setValues] = useState(() => ({
    name: "",
    email: consent?.preferences ? local.get(EMAIL_KEY) || "" : "",
    phone: "",
    service: "",
    budget: "",
    message: plan ? `I am interested in the ${plan} plan. Please share the next steps.` : "",
    agree: false,
    website: "",
  }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState("");
  const [sent, setSent] = useState(false);

  const onChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) {
      const firstInvalid = event.currentTarget.elements.namedItem(Object.keys(found)[0]);
      firstInvalid?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/contacts", {
        method: "POST",
        body: {
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          message: values.message.trim(),
          plan: plan || values.service,
          price: price || values.budget,
          source: `${window.location.origin}${window.location.pathname}`,
          website: values.website,
        },
      });
      if (consent?.preferences) {
        local.set(EMAIL_KEY, values.email.trim());
      }
      setSent(true);
    } catch (error) {
      setFailure(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="py-10 text-center">
        <CircleCheck className="mx-auto h-10 w-10 text-success" aria-hidden />
        <p className="heading-md mt-4">Thank you, your message has been sent.</p>
        <p className="mt-2 text-muted">We normally reply within one business day.</p>
      </div>
    );
  }

  const input = (name, extra) => (props) => (
    <input {...props} {...extra} name={name} value={values[name]} onChange={onChange} className="field" />
  );
  const select = (name, placeholder, options) => (props) => (
    <select {...props} name={name} value={values[name]} onChange={onChange} className="field">
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          {input("name", { type: "text", autoComplete: "name", maxLength: 80, required: true, autoFocus })}
        </Field>
        <Field label="Email" error={errors.email}>
          {input("email", { type: "email", autoComplete: "email", maxLength: 120, required: true })}
        </Field>
      </div>
      <div className={plan ? "" : "grid gap-5 sm:grid-cols-3"}>
        <Field label="Phone" optional>
          {input("phone", { type: "tel", autoComplete: "tel", maxLength: 30 })}
        </Field>
        {plan ? null : (
          <>
            <Field label="Service" optional>
              {select("service", "Select", SERVICES.map((service) => service.title))}
            </Field>
            <Field label="Budget" optional>
              {select("budget", "Select", BUDGETS)}
            </Field>
          </>
        )}
      </div>
      <Field label="Project brief" error={errors.message}>
        {(props) => (
          <textarea
            {...props}
            name="message"
            rows={5}
            maxLength={2000}
            required
            value={values.message}
            onChange={onChange}
            placeholder="What are you building, and what does success look like?"
            className="field resize-y"
          />
        )}
      </Field>

      {/* Hidden from people and assistive technology; only automated form fillers complete it. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
        </label>
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm leading-6 text-muted">
          <input
            type="checkbox"
            name="agree"
            checked={values.agree}
            onChange={onChange}
            aria-invalid={Boolean(errors.agree)}
            className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--accent))]"
          />
          <span>
            I agree that Sellestial Devs may use these details to respond to my enquiry, as described in the{" "}
            <Link to="/privacy" target="_blank" className="link">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.agree ? <p className="mt-1.5 text-sm text-danger">{errors.agree}</p> : null}
      </div>

      {failure ? (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {failure}
        </p>
      ) : null}

      <button type="submit" disabled={submitting} className="btn btn-primary sm:justify-self-start">
        {submitting ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

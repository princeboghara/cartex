"use client";

import { useId, useRef, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useAccessibleFormSync } from "@/lib/form-a11y";
import { normalizePhoneDigits } from "@/lib/validation";

export function ContactForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormSync(formRef);

  const [values, setValues] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const updateField = (key: keyof typeof values, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSubmitError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (values.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errs.email = "Enter an email address in the format name@company.com.";
    }
    const phoneDigits = normalizePhoneDigits(values.phone);
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errs.phone = "Enter a valid 10 to 15 digit phone number.";
    }
    if (values.subject.trim().length < 3) {
      errs.subject = "Please enter a brief subject for your inquiry.";
    }
    if (values.message.trim().length < 10) {
      errs.message = "Please enter at least 10 characters explaining your transport requirement.";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      const firstKey = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
        inquiry?: { referenceNo: string };
      };

      if (!res.ok || !data.inquiry) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(data.error || "Unable to submit inquiry right now.");
        setSubmitting(false);
        return;
      }

      setSubmittedRef(data.inquiry.referenceNo);
    } catch {
      setSubmitError("Network error submitting inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0F2942] text-[#C87D28]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-heading mt-4 text-2xl font-bold text-[#0F2942]">
          Inquiry Submitted Successfully
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#0F2942]/80">
          Thank you for contacting CARTEX – National Transport. Your inquiry has been logged under
          reference <strong className="text-[#0F2942]">{submittedRef}</strong> and routed to our
          corporate dispatch desk.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setValues({
              name: "",
              company: "",
              email: "",
              phone: "",
              subject: "",
              message: "",
            });
          }}
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F2942]/90"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-heading text-2xl font-bold text-[#0F2942]">
          Send a Corporate Inquiry
        </h2>
        <p className="mt-1 text-sm text-[#0F2942]/75">
          Share your logistics requirements, contract lanes, or support questions below.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="cartex-field-group">
          <label
            htmlFor={`${uid}-name`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
          >
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Your Full Name"
            data-error={`${uid}-name-err`}
            data-server-invalid={fieldErrors.name ? "true" : undefined}
            className="cartex-field-control"
          />
          <div
            id={`${uid}-name-err`}
            className="cartex-error-msg"
            data-visible={fieldErrors.name ? "true" : undefined}
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.name || "Please enter your full name."}</span>
          </div>
        </div>

        <div className="cartex-field-group">
          <label
            htmlFor={`${uid}-company`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
          >
            Company Name (Optional)
          </label>
          <input
            id={`${uid}-company`}
            name="company"
            type="text"
            autoComplete="organization"
            value={values.company}
            onChange={(e) => updateField("company", e.target.value)}
            placeholder="Organization Name"
            className="cartex-field-control"
          />
        </div>

        <div className="cartex-field-group">
          <label
            htmlFor={`${uid}-email`}
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
          >
            Email Address <span aria-hidden="true">*</span>
          </label>
          <span id={`${uid}-email-hint`} className="mb-1.5 block text-xs text-[#0F2942]/65">
            Format: name@company.com
          </span>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="name@company.com"
            aria-describedby={`${uid}-email-hint`}
            data-error={`${uid}-email-err`}
            data-server-invalid={fieldErrors.email ? "true" : undefined}
            className="cartex-field-control"
          />
          <div
            id={`${uid}-email-err`}
            className="cartex-error-msg"
            data-visible={fieldErrors.email ? "true" : undefined}
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {fieldErrors.email || "Enter an email address in the format name@company.com."}
            </span>
          </div>
        </div>

        <div className="cartex-field-group">
          <label
            htmlFor={`${uid}-phone`}
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
          >
            Contact Number <span aria-hidden="true">*</span>
          </label>
          <span id={`${uid}-phone-hint`} className="mb-1.5 block text-xs text-[#0F2942]/65">
            10 to 15 digit mobile or office line
          </span>
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+91 98XXXXXXXX"
            aria-describedby={`${uid}-phone-hint`}
            data-error={`${uid}-phone-err`}
            data-server-invalid={fieldErrors.phone ? "true" : undefined}
            className="cartex-field-control"
          />
          <div
            id={`${uid}-phone-err`}
            className="cartex-error-msg"
            data-visible={fieldErrors.phone ? "true" : undefined}
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.phone || "Please enter a valid contact number."}</span>
          </div>
        </div>
      </div>

      <div className="cartex-field-group">
        <label
          htmlFor={`${uid}-subject`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
        >
          Subject <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${uid}-subject`}
          name="subject"
          type="text"
          required
          value={values.subject}
          onChange={(e) => updateField("subject", e.target.value)}
          placeholder="e.g., Monthly FTL Corridor Inquiry / Shipment Support"
          data-error={`${uid}-subject-err`}
          data-server-invalid={fieldErrors.subject ? "true" : undefined}
          className="cartex-field-control"
        />
        <div
          id={`${uid}-subject-err`}
          className="cartex-error-msg"
          data-visible={fieldErrors.subject ? "true" : undefined}
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{fieldErrors.subject || "Please enter a subject."}</span>
        </div>
      </div>

      <div className="cartex-field-group">
        <label
          htmlFor={`${uid}-message`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
        >
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={4}
          required
          value={values.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="Tell us about your shipment lanes, cargo profile, or support inquiry..."
          data-error={`${uid}-message-err`}
          data-server-invalid={fieldErrors.message ? "true" : undefined}
          className="cartex-field-control"
        />
        <div
          id={`${uid}-message-err`}
          className="cartex-error-msg"
          data-visible={fieldErrors.message ? "true" : undefined}
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{fieldErrors.message || "Please provide at least 10 characters."}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D] disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending Inquiry...</span>
          </>
        ) : (
          <>
            <span>Submit Inquiry</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

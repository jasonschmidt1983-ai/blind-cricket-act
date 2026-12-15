import React, { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { clubContact, contactForm } from "../../../shared/siteData";

import { enquiryTopics, topicFromSearch } from "../lib/enquiries";

type Field = "name" | "email" | "topic" | "message";
type Errors = Partial<Record<Field, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "failed"; detail: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!values.email.trim())
    errors.email = "Enter your email address so we can reply.";
  else if (!emailPattern.test(values.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  if (!values.topic) errors.topic = "Choose what your message is about.";
  if (!values.message.trim())
    errors.message = "Enter your question or comment.";
  return errors;
}

/**
 * Contact form for the static site. Messages are delivered to the club inbox
 * by Web3Forms (https://web3forms.com). Without JavaScript the form still
 * posts directly to Web3Forms, which shows its own confirmation page.
 */
export function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({
    name: "",
    email: "",
    topic: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Only recognise public topic codes. Never put contact details in the URL.
  useEffect(() => {
    const topic = topicFromSearch(window.location.search);
    if (topic) setValues(previous => ({ ...previous, topic }));
  }, []);

  // Move focus to the result message so screen-reader users hear the outcome.
  useEffect(() => {
    if (status.kind === "sent" || status.kind === "failed") {
      statusRef.current?.focus();
    }
  }, [status.kind]);

  if (!contactForm.accessKey) return null;

  const update = (field: Field, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    if (errors[field])
      setErrors(current => ({ ...current, [field]: undefined }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as Field[])[0];
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLElement>(`#contact-${firstInvalid}`)
        ?.focus();
      return;
    }
    const honeypot = formRef.current?.querySelector<HTMLInputElement>(
      'input[name="botcheck"]'
    );
    if (honeypot?.checked) return;

    setStatus({ kind: "sending" });
    try {
      const response = await fetch(contactForm.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: contactForm.accessKey,
          subject: `Website enquiry: ${values.topic}`,
          from_name: "Blind Cricket ACT website",
          name: values.name.trim(),
          email: values.email.trim(),
          topic: values.topic,
          message: values.message.trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Status ${response.status}`);
      }
      setStatus({ kind: "sent" });
      setValues({ name: "", email: "", topic: "", message: "" });
    } catch (error) {
      setStatus({
        kind: "failed",
        detail: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const describedBy = (field: Field, hint?: string) =>
    [hint, errors[field] ? `contact-${field}-error` : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const errorText = (field: Field) =>
    errors[field] ? (
      <p className="contact-error" id={`contact-${field}-error`}>
        <span className="sr-only">Error: </span>
        {errors[field]}
      </p>
    ) : null;

  return (
    <section
      id="enquiry"
      tabIndex={-1}
      className="contact-form-section"
      aria-labelledby="contact-form-heading"
    >
      <h2 id="contact-form-heading">Send us a message</h2>
      <p>
        Ask a question or leave a comment and it will be emailed to the club.
        All fields are required.
      </p>

      {values.topic === enquiryTopics.play && (
        <p>
          Let us know whether Canberra or Albury suits you. You can ask about
          a meeting point, bringing a support person or borrowing equipment.
        </p>
      )}
      {values.topic === enquiryTopics.sponsor && (
        <p>
          Tell us what you’d like to support and when. Please leave out banking
          and payment details.
        </p>
      )}
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className={`contact-status${status.kind === "sent" ? " is-sent" : ""}${status.kind === "failed" ? " is-failed" : ""}`}
      >
        {status.kind === "sending" && <p>Sending your message…</p>}
        {status.kind === "sent" && (
          <p>
            <strong>Thanks, your message has been sent.</strong> Someone from
            the club will reply by email.
          </p>
        )}
        {status.kind === "failed" && (
          <p>
            <strong>Sorry, your message couldn’t be sent.</strong> Please try
            again, or email{" "}
            <a href={clubContact.emailUrl}>{clubContact.email}</a> directly.
          </p>
        )}
      </div>

      <form
        ref={formRef}
        className="contact-form"
        action={contactForm.endpoint}
        method="POST"
        noValidate
        onSubmit={onSubmit}
      >
        <input type="hidden" name="access_key" value={contactForm.accessKey} />
        <input type="hidden" name="subject" value="Website enquiry" />
        <input
          type="hidden"
          name="from_name"
          value="Blind Cricket ACT website"
        />
        <div className="contact-honeypot" aria-hidden="true">
          <label>
            Leave this box empty
            <input type="checkbox" name="botcheck" tabIndex={-1} />
          </label>
        </div>

        <div className="contact-field">
          <label htmlFor="contact-name">Your name</label>
          {errorText("name")}
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            value={values.name}
            onChange={event => update("name", event.target.value)}
          />
        </div>

        <div className="contact-field">
          <label htmlFor="contact-email">Your email address</label>
          <p className="contact-hint" id="contact-email-hint">
            We’ll use this only to reply to you.
          </p>
          {errorText("email")}
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email", "contact-email-hint")}
            value={values.email}
            onChange={event => update("email", event.target.value)}
          />
        </div>

        <div className="contact-field">
          <label htmlFor="contact-topic">What is it about?</label>
          {errorText("topic")}
          <select
            id="contact-topic"
            name="topic"
            required
            aria-invalid={errors.topic ? true : undefined}
            aria-describedby={describedBy("topic")}
            value={values.topic}
            onChange={event => update("topic", event.target.value)}
          >
            <option value="">Choose a topic</option>
            {Object.values(enquiryTopics).map(topic => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          {values.topic && (
            <p className="contact-hint" aria-hidden="true">
              Selected topic: {values.topic}
            </p>
          )}
        </div>

        {values.topic === enquiryTopics.play && !values.message && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              update(
                "message",
                "I’d like to try blind cricket. When is the next beginner session, where would we meet and what should I bring?"
              );
              formRef.current
                ?.querySelector<HTMLTextAreaElement>("#contact-message")
                ?.focus();
            }}
          >
            Use a first-session question I can edit
          </button>
        )}
        <div className="contact-field">
          <label htmlFor="contact-message">Your question or comment</label>
          <p className="contact-hint" id="contact-message-hint">
            Please keep it general. Don’t include medical details, payment
            details or private information about a child.
          </p>
          {errorText("message")}
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy("message", "contact-message-hint")}
            value={values.message}
            onChange={event => update("message", event.target.value)}
          />
        </div>

        <button
          type="submit"
          className="button button-primary"
          disabled={status.kind === "sending"}
        >
          {status.kind === "sending" ? "Sending…" : "Send message"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <p className="contact-privacy">
          Your message is delivered to {clubContact.email} through the Web3Forms
          email service. We don’t store it on this website.
        </p>
      </form>
    </section>
  );
}

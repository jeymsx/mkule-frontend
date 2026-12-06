"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendEmailAction } from "@/lib/actions";
import { CheckIcon } from "./icons";
import { Button, Kicker, fieldClass, textLinkClass } from "./primitives";

const inputClass = fieldClass("line", "large");

export default function ContactForm() {
  const [isPending, setIsPending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);

  // Move focus to the confirmation once it replaces the form, so it is announced.
  useEffect(() => {
    if (isSent) headingRef.current?.focus();
  }, [isSent]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setErrorMessage("");

    try {
      const result = await sendEmailAction(new FormData(event.currentTarget));
      if (result.success) setIsSent(true);
      else setErrorMessage(result.error);
    } catch {
      setErrorMessage("We couldn't send your message. Please try again or email us directly.");
    } finally {
      setIsPending(false);
    }
  }

  if (isSent) {
    return (
      <div className="bg-wash p-12 rounded-card border border-line-soft space-y-4 transition-[opacity,transform] duration-300 ease-out starting:opacity-0 starting:translate-y-2">
        <div aria-hidden="true" className="w-12 h-12 bg-brand-fill rounded-full flex items-center justify-center text-on-brand mb-4">
          <CheckIcon />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-serif font-bold italic">
          Message Received.
        </h2>
        <p className="text-muted font-sans tracking-tight">
          Thank you for reaching out. An editor will review your inquiry shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setIsSent(false);
            requestAnimationFrame(() => subjectRef.current?.focus());
          }}
          className={`${textLinkClass} mt-4`}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={isPending} className="relative space-y-12">
      <div className="space-y-3">
        <Kicker as="label" htmlFor="contact-subject">
          Subject
        </Kicker>
        <input
          ref={subjectRef}
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={200}
          placeholder="What is this regarding?"
          className={inputClass}
        />
      </div>

      <div className="space-y-3">
        <Kicker as="label" htmlFor="contact-message">
          Message
        </Kicker>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder="Write your message here..."
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <Kicker as="label" htmlFor="contact-name">
            Your Name (optional)
          </Kicker>
          <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={200} className={inputClass} />
        </div>
        <div className="space-y-3">
          <Kicker as="label" htmlFor="contact-email">
            Email Address
          </Kicker>
          <input id="contact-email" name="email" type="email" required autoComplete="email" maxLength={320} className={inputClass} />
        </div>
      </div>

      {/* Honeypot: hidden from people, filled in by spam bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs font-sans font-bold uppercase tracking-widest text-brand">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}

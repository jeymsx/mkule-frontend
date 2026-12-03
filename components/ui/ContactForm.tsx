"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendEmailAction } from "@/lib/actions";

const labelClass = "text-[10px] font-sans font-black uppercase tracking-widest text-subtle";
const fieldClass = "w-full border-b border-line bg-transparent focus:border-brand transition-colors";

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
      <div className="bg-wash p-12 rounded-xl border border-line-soft space-y-4 transition-[opacity,transform] duration-300 ease-out starting:opacity-0 starting:translate-y-2">
        <div aria-hidden="true" className="w-12 h-12 bg-brand rounded-full flex items-center justify-center text-on-brand mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-serif font-bold italic">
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
          className="text-[10px] font-sans font-black uppercase tracking-widest text-brand border-b border-brand pb-1 pt-4 transition-transform duration-200 ease-out active:scale-[0.97]"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={isPending} className="relative space-y-12">
      <div className="space-y-3">
        <label htmlFor="contact-subject" className={labelClass}>
          Subject
        </label>
        <input
          ref={subjectRef}
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={200}
          placeholder="What is this regarding?"
          className={`${fieldClass} py-4 text-xl font-sans placeholder:text-ghost`}
        />
      </div>

      <div className="space-y-3">
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={5000}
          placeholder="Write your message here..."
          className={`${fieldClass} py-4 text-xl font-sans resize-none placeholder:text-ghost`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <label htmlFor="contact-name" className={labelClass}>
            Your Name (optional)
          </label>
          <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={200} className={`${fieldClass} py-3`} />
        </div>
        <div className="space-y-3">
          <label htmlFor="contact-email" className={labelClass}>
            Email Address
          </label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" maxLength={320} className={`${fieldClass} py-3`} />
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

      <button
        type="submit"
        disabled={isPending}
        className="px-12 py-4 bg-ink text-paper text-[10px] font-sans font-black uppercase tracking-[0.2em] hover:bg-brand disabled:bg-subtle disabled:cursor-not-allowed shadow-lg shadow-ghost transition-[background-color,transform] duration-200 ease-out active:scale-[0.97]"
      >
        {isPending ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}

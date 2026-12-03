"use server";

import { Resend } from "resend";

export type ContactResult = { success: true } | { success: false; error: string };

const UNAVAILABLE = "The contact form isn't available right now. Please email mkule.upm@up.edu.ph.";
const SEND_FAILED = "We couldn't send your message. Please try again or email us directly.";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export async function sendEmailAction(formData: FormData): Promise<ContactResult> {
  const field = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };

  // Honeypot: real visitors never see this field, so anything in it is a bot.
  if (field("company")) return { success: true };

  const subject = field("subject").replace(/[\r\n]+/g, " ");
  const message = field("message");
  const name = field("name");
  const email = field("email");

  if (!subject || !message || !email) {
    return { success: false, error: "Please fill in the subject, message and email." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (subject.length > 200 || message.length > 5000 || name.length > 200) {
    return { success: false, error: "Your message is too long. Please shorten it and try again." };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_TO_EMAIL || "jdsablay@up.edu.ph";
  if (!apiKey) return { success: false, error: UNAVAILABLE };

  const safeSubject = escapeHtml(subject);

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Mkule Contact <onboarding@resend.dev>",
      to: [recipient],
      replyTo: email,
      subject: `[Contact Form] ${subject}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-top: 4px solid #770000;">
          <h2 style="color: #770000;">New Inquiry: ${safeSubject}</h2>
          <p><strong>From:</strong> ${escapeHtml(name || "Anonymous")} (${escapeHtml(email)})</p>
          <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 4px;">
            ${escapeHtml(message).replace(/\n/g, "<br>")}
          </div>
        </div>
      `,
    });

    if (error) return { success: false, error: SEND_FAILED };
    return { success: true };
  } catch {
    return { success: false, error: SEND_FAILED };
  }
}

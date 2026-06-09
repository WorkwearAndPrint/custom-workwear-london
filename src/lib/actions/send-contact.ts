"use server"

import { siteConfig } from "@/lib/config"
import {
  createResendClient,
  getResendConfig,
  getResendConfigError,
} from "@/lib/email/resend"
import { contactFormSchema } from "@/lib/validators"

export type ContactActionState = {
  success?: boolean
  error?: string
}

export async function sendContact(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const config = getResendConfig()
  if (!config) {
    return { error: getResendConfigError() }
  }

  const result = contactFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  })

  if (!result.success) {
    return {
      error: result.error.issues[0]?.message ?? "Invalid form data",
    }
  }

  const { name, email, subject, message } = result.data
  const resend = createResendClient(config)

  try {
    const { error } = await resend.emails.send({
      from: config.fromEmail,
      to: config.notificationEmail,
      replyTo: email,
      subject: `[Contact] ${subject}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;color:#111">
          <p>New contact form message on <strong>${siteConfig.name}</strong>.</p>
          <h2>${subject}</h2>
          <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
          <p style="white-space:pre-wrap">${message}</p>
        </div>
      `,
    })

    if (error) {
      return { error: error.message }
    }

    const { error: confirmationError } = await resend.emails.send({
      from: config.fromEmail,
      to: email,
      subject: `We received your message — ${siteConfig.name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;color:#111">
          <p>Hi ${name},</p>
          <p>Thanks for contacting <strong>${siteConfig.name}</strong>. We received your message and will reply within 24 hours.</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p style="white-space:pre-wrap">${message}</p>
          <p>Questions? Email <a href="mailto:${siteConfig.contact.email}">${siteConfig.contact.email}</a></p>
        </div>
      `,
    })

    if (confirmationError) {
      return {
        success: true,
        error:
          "Message received, but we could not send the confirmation email.",
      }
    }

    return { success: true }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to send email",
    }
  }
}

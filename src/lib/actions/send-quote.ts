"use server"

import { siteConfig } from "@/lib/config"
import {
  createResendClient,
  getResendConfig,
  getResendConfigError,
} from "@/lib/email/resend"
import { quoteContactSchema } from "@/lib/validators/quote"
import type { QuotePriceBreakdown } from "@/lib/printing"
import { formatPrice } from "@/lib/utils"

export type QuoteActionState = {
  success?: boolean
  error?: string
  quoteRef?: string
}

function formatTechnique(technique: string): string {
  return technique === "embroidery" ? "Embroidery" : "Print"
}

function buildEmailHtml(data: {
  quoteRef: string
  productName: string
  color: string
  breakdown: QuotePriceBreakdown
  decorations: Array<{ positionLabel: string; technique: string; fileName?: string }>
  contact: {
    firstName: string
    lastName: string
    email: string
    phone: string
    company?: string
    city: string
    postcode: string
    note?: string
  }
  isCustomerCopy?: boolean
}): string {
  const { quoteRef, productName, color, breakdown, decorations, contact, isCustomerCopy } = data

  const garmentRows = breakdown.garmentLines
    .map(
      (l) =>
        `<tr><td>${l.color ? `${l.color} / ` : ""}${l.size}</td><td>${l.quantity}×</td><td>${formatPrice(l.unitPrice, breakdown.currency)}</td><td>${formatPrice(l.lineTotal, breakdown.currency)}</td></tr>`
    )
    .join("")

  const decorationRows = breakdown.decorationLines
    .map(
      (l) =>
        `<tr><td>${l.positionLabel} (${formatTechnique(l.technique)})</td><td>${breakdown.totalQuantity}×</td><td>${formatPrice(l.unitPrice, breakdown.currency)}</td><td>${formatPrice(l.lineTotal, breakdown.currency)}</td></tr>`
    )
    .join("")

  const intro = isCustomerCopy
    ? `<p>Thank you for your quote request <strong>#${quoteRef}</strong>. We'll be in touch shortly with more details.</p>`
    : `<p>New quote request <strong>#${quoteRef}</strong>.</p>`

  return `
    <div style="font-family:sans-serif;max-width:600px;color:#111">
      ${intro}
      <h2>${productName}</h2>
      <p><strong>Colours:</strong> ${color}</p>
      <h3>Garments</h3>
      <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;width:100%">
        <tr><th>Colour / size</th><th>Qty</th><th>Unit price</th><th>Total</th></tr>
        ${garmentRows || "<tr><td colspan='4'>—</td></tr>"}
      </table>
      <h3>Decoration</h3>
      <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;width:100%">
        <tr><th>Position</th><th>Qty</th><th>Unit price</th><th>Total</th></tr>
        ${decorationRows || "<tr><td colspan='4'>No decoration</td></tr>"}
      </table>
      <p><strong>Total: ${formatPrice(breakdown.total, breakdown.currency)}</strong></p>
      <p style="font-size:13px;color:#555">Price is calculated from your selection. After we review your artwork we will let you know if any adjustment is needed.</p>
      <h3>Contact</h3>
      <ul>
        <li>${contact.firstName} ${contact.lastName}</li>
        <li>${contact.email}</li>
        <li>${contact.phone}</li>
        ${contact.company ? `<li>Company: ${contact.company}</li>` : ""}
        <li>${contact.city}, ${contact.postcode}</li>
        ${contact.note ? `<li>Note: ${contact.note}</li>` : ""}
      </ul>
      ${
        decorations.length
          ? `<h3>Uploaded logos</h3><ul>${decorations.map((d) => `<li>${d.positionLabel} — ${formatTechnique(d.technique)}${d.fileName ? ` (${d.fileName})` : ""}</li>`).join("")}</ul>`
          : ""
      }
      ${isCustomerCopy ? `<p>Questions: <a href="mailto:${siteConfig.contact.email}">${siteConfig.contact.email}</a></p>` : ""}
    </div>
  `
}

export async function sendQuote(
  _prevState: QuoteActionState,
  formData: FormData
): Promise<QuoteActionState> {
  const config = getResendConfig()
  if (!config) {
    return { error: getResendConfigError() }
  }

  const contactResult = quoteContactSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company") || undefined,
    city: formData.get("city"),
    postcode: formData.get("postcode"),
    note: formData.get("note") || undefined,
    gdprConsent: formData.get("gdprConsent") === "on",
  })

  if (!contactResult.success) {
    const firstError = contactResult.error.issues[0]?.message ?? "Invalid form data"
    return { error: firstError }
  }

  const productName = String(formData.get("productName") ?? "")
  const color = String(formData.get("color") ?? "")

  let breakdown: QuotePriceBreakdown
  let decorationsMeta: Array<{ positionLabel: string; technique: string; fileName?: string }>

  try {
    breakdown = JSON.parse(String(formData.get("breakdown") ?? "{}")) as QuotePriceBreakdown
    decorationsMeta = JSON.parse(
      String(formData.get("decorationsMeta") ?? "[]")
    ) as Array<{ positionLabel: string; technique: string; fileName?: string }>
  } catch {
    return { error: "Invalid product configuration data" }
  }

  if (!breakdown.totalQuantity || breakdown.totalQuantity < 1) {
    return { error: "Please select at least one size with a quantity" }
  }

  const quoteRef = `WQ-${Date.now().toString(36).toUpperCase()}`
  const contact = contactResult.data

  const attachments: { filename: string; content: Buffer }[] = []
  const logoCount = Number(formData.get("logoCount") ?? 0)

  for (let i = 0; i < logoCount; i++) {
    const file = formData.get(`logo-${i}`)
    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer())
      if (buffer.length > 10 * 1024 * 1024) {
        return { error: `File ${file.name} is too large (max 10 MB)` }
      }
      attachments.push({ filename: file.name, content: buffer })
    }
  }

  const resend = createResendClient(config)
  const htmlOwner = buildEmailHtml({
    quoteRef,
    productName,
    color,
    breakdown,
    decorations: decorationsMeta,
    contact,
  })
  const htmlCustomer = buildEmailHtml({
    quoteRef,
    productName,
    color,
    breakdown,
    decorations: decorationsMeta,
    contact,
    isCustomerCopy: true,
  })

  try {
    const { error: ownerError } = await resend.emails.send({
      from: config.fromEmail,
      to: config.notificationEmail,
      replyTo: contact.email,
      subject: `[Quote #${quoteRef}] ${productName}`,
      html: htmlOwner,
      attachments: attachments.length ? attachments : undefined,
    })

    if (ownerError) {
      return { error: ownerError.message }
    }

    const { error: customerError } = await resend.emails.send({
      from: config.fromEmail,
      to: contact.email,
      subject: `Quote confirmation #${quoteRef} — ${siteConfig.name}`,
      html: htmlCustomer,
    })

    if (customerError) {
      return {
        success: true,
        quoteRef,
        error:
          "Quote received, but we could not send the confirmation email to the customer.",
      }
    }

    return { success: true, quoteRef }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to send email",
    }
  }
}

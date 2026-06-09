import { Resend } from "resend"
import { siteConfig } from "@/lib/config"

export type ResendConfig = {
  apiKey: string
  fromEmail: string
  notificationEmail: string
}

export function getResendConfig(): ResendConfig | null {
  const apiKey = process.env.RESEND_API_KEY
  const notificationEmail =
    process.env.NOTIFICATION_EMAIL ?? process.env.QUOTE_NOTIFICATION_EMAIL

  if (!apiKey || !notificationEmail) {
    return null
  }

  return {
    apiKey,
    fromEmail:
      process.env.RESEND_FROM_EMAIL ??
      `${siteConfig.name} <onboarding@resend.dev>`,
    notificationEmail,
  }
}

export function getResendConfigError(): string {
  return "Email is not configured. Set RESEND_API_KEY and NOTIFICATION_EMAIL in .env.local"
}

export function createResendClient(config: ResendConfig): Resend {
  return new Resend(config.apiKey)
}

"use client"

import { useActionState, useEffect } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Mail, MapPin, Phone } from "lucide-react"
import { toast } from "sonner"
import { sendContact, type ContactActionState } from "@/lib/actions/send-contact"
import { siteConfig } from "@/lib/config"
import { localSeo } from "@/lib/seo"

const initialState: ContactActionState = {}

export default function ContactPage() {
  const [state, formAction, pending] = useActionState(sendContact, initialState)
  const { address, email, phone } = siteConfig.contact

  useEffect(() => {
    if (state.success) {
      toast.success("Message sent! We'll get back to you within 24 hours.")
    } else if (state.error && !state.success) {
      toast.error(state.error)
    } else if (state.success && state.error) {
      toast.warning(state.error)
    }
  }, [state])

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <PageHeader
        title={`Contact ${siteConfig.name}`}
        description={`Get in touch for custom workwear, branded clothing, logo printing and embroidery in ${localSeo.city}, ${localSeo.county}. Quotes for Hampshire, Surrey & Berkshire.`}
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4" />
                Address
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {address.street}
              <br />
              {address.city}, {address.state}
              <br />
              {address.zip}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4" />
                Email
              </CardTitle>
            </CardHeader>
            <CardContent>
              <a
                href={`mailto:${email}`}
                className="text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                {email}
              </a>
            </CardContent>
          </Card>
          {phone && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4" />
                  Phone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={`tel:${localSeo.phone}`}
                  className="text-sm text-muted-foreground hover:text-foreground hover:underline"
                >
                  {phone}
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <form action={formAction} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Your name"
                    required
                    aria-required="true"
                    disabled={pending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@company.co.uk"
                    required
                    aria-required="true"
                    disabled={pending}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  name="subject"
                  placeholder="Workwear quote, embroidery enquiry, hi-vis branding..."
                  required
                  aria-required="true"
                  disabled={pending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Tell us about your team, quantities, and logo requirements..."
                  rows={5}
                  required
                  aria-required="true"
                  disabled={pending}
                />
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
                {pending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Message"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

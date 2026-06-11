import type { Metadata } from "next"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { buildPageMetadata } from "@/lib/seo"
import { faqPageJsonLd } from "@/lib/structured-data"
import { siteConfig } from "@/lib/config"
import { localSeo } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ — Custom Workwear & Branded Clothing Farnborough",
  description:
    "Frequently asked questions about custom workwear, branded clothing, logo printing and embroidery in Farnborough, Hampshire. Quotes, turnaround, areas covered & more.",
  path: "/faq",
  keywords: ["workwear FAQ Farnborough", "branded clothing questions Hampshire"],
})

const faqs = [
  {
    question: "Do you supply custom workwear in Farnborough?",
    answer: `Yes. ${siteConfig.name} is based in Farnborough, Hampshire and supplies branded workwear and corporate clothing with custom print and embroidery for local businesses, schools, trades and events. Browse our online catalogue and send a free quote request.`,
  },
  {
    question: "What areas do you cover besides Farnborough?",
    answer: `We serve ${localSeo.serviceAreas.join(", ")} and the wider South East. Whether you are in Aldershot, Fleet, Camberley, Basingstoke, Guildford or Surrey, we can supply and brand your workwear.`,
  },
  {
    question: "How do I get a quote for custom print or embroidery?",
    answer:
      "Choose a product on our website, select colours and sizes, add your print or embroidery positions, upload your logo, and submit the quote form. We email you back with a confirmed price — no payment is taken on the website.",
  },
  {
    question: "What is the minimum order quantity?",
    answer:
      "Minimum quantities depend on the garment and decoration type. Configure your order online and we will confirm MOQ and pricing in your quote. We accommodate small runs and bulk corporate orders.",
  },
  {
    question: "How long does workwear printing take?",
    answer:
      "Turnaround varies by product and quantity. After you accept your quote and we approve your artwork, we will confirm a lead time — typically 5–10 working days for standard print and embroidery orders in Hampshire.",
  },
  {
    question: "What file format should my logo be?",
    answer:
      "We accept PNG, JPEG, SVG and PDF. Vector files (SVG, PDF) give the best results for embroidery and large prints. Our team will review your artwork and advise if any adjustments are needed.",
  },
  {
    question: "Do you offer hi-vis workwear with logos?",
    answer:
      "Yes. We supply hi-vis jackets, polos, trousers and vests with your company branding — popular with construction, logistics and facilities teams across Farnborough and Hampshire.",
  },
  {
    question: "How do I pay for my order?",
    answer:
      "After we confirm your quote by email, payment is arranged by bank transfer. We do not process card payments on the website — this keeps our quote process simple and personal.",
  },
  {
    question: "Can you embroider as well as print?",
    answer:
      "Absolutely. We offer both screen/transfer print and embroidery on chest, back, sleeves and caps. Select your technique when configuring each position on the product page.",
  },
  {
    question: `How can I contact ${siteConfig.name}?`,
    answer: `Email us at ${localSeo.email}${siteConfig.contact.phone ? ` or call ${siteConfig.contact.phone}` : ""}. Visit our contact page for enquiries about corporate uniforms, trade accounts and repeat orders.`,
  },
]

export default function FAQPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(faqs)),
        }}
      />
      <h1 className="text-3xl font-bold tracking-tight">
        Frequently Asked Questions
      </h1>
      <p className="mt-4 text-muted-foreground">
        Answers about custom workwear, branded clothing, logo printing and
        embroidery in {localSeo.city}, {localSeo.county}.
      </p>

      <Accordion className="mt-8">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-left">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

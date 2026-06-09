"use client"

import { useActionState, useMemo, useState } from "react"
import { Loader2, Plus, Send, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { sendQuote, type QuoteActionState } from "@/lib/actions/send-quote"
import {
  calculateQuotePrice,
  formatColorsSummary,
  getColorTotal,
  getDecorationUnitPrice,
  getProductDecorationTechniques,
  getProductPositions,
  productSupportsDecoration,
  findVariant,
  getSizesForColor,
  type DecorationTechnique,
} from "@/lib/printing"
import { ColorSwatch } from "@/components/products/color-swatch"
import { getProductColors } from "@/lib/product-colors"
import { getGarmentQuotePrice } from "@/lib/quote-pricing"
import { formatPrice } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { PositionPicker } from "@/components/quote/position-picker"
import { cn } from "@/lib/utils"
import type { Product } from "@/types"

interface DecorationSlot {
  key: string
  positionId: string
  technique: DecorationTechnique
  file: File | null
}

interface QuoteConfiguratorProps {
  product: Product
  color: string
  onColorChange: (color: string) => void
}

const initialState: QuoteActionState = {}

function createDecorationSlot(
  positions: ReturnType<typeof getProductPositions>,
  techniques: DecorationTechnique[]
): DecorationSlot {
  return {
    key: crypto.randomUUID(),
    positionId: positions[0]?.id ?? "left-chest",
    technique: techniques[0] ?? "print",
    file: null,
  }
}

export function QuoteConfigurator({
  product,
  color,
  onColorChange,
}: QuoteConfiguratorProps) {
  const colors = getProductColors(product)
  const sizes = getSizesForColor(product, color)
  const positions = getProductPositions(product)
  const techniques = getProductDecorationTechniques(product)
  const canDecorate = productSupportsDecoration(product)
  const currency = product.variants[0]?.currency ?? "GBP"
  const [colorQuantities, setColorQuantities] = useState(() =>
    Object.fromEntries(
      colors.map((c) => [
        c,
        Object.fromEntries(
          getSizesForColor(product, c).map((size) => [size, 0])
        ),
      ])
    )
  )
  const [decorations, setDecorations] = useState<DecorationSlot[]>([])
  const [state, formAction, pending] = useActionState(sendQuote, initialState)

  const activeColorQuantities = colorQuantities[color] ?? {}
  const colorsSummary = formatColorsSummary(colorQuantities)

  function resolveTechnique(slot: DecorationSlot): DecorationTechnique {
    if (techniques.length === 1) return techniques[0]
    return techniques.includes(slot.technique)
      ? slot.technique
      : (techniques[0] ?? "print")
  }

  const breakdown = useMemo(
    () =>
      calculateQuotePrice({
        product,
        colorQuantities,
        decorations: decorations.map((d) => ({
          positionId: d.positionId,
          technique: resolveTechnique(d),
        })),
        currency,
      }),
    [product, colorQuantities, decorations, currency, techniques]
  )

  const decorationsMeta = decorations.map((d) => {
    const position = positions.find((p) => p.id === d.positionId)
    return {
      positionLabel: position?.label ?? d.positionId,
      technique: resolveTechnique(d),
      fileName: d.file?.name,
    }
  })

  function updateQuantity(size: string, value: number) {
    setColorQuantities((prev) => ({
      ...prev,
      [color]: {
        ...prev[color],
        [size]: Math.max(0, value),
      },
    }))
  }

  function updateDecoration(
    key: string,
    patch: Partial<Pick<DecorationSlot, "positionId" | "technique" | "file">>
  ) {
    setDecorations((prev) =>
      prev.map((d) => (d.key === key ? { ...d, ...patch } : d))
    )
  }

  if (state.success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-green-900">
        <h2 className="text-lg font-semibold">Quote sent</h2>
        <p className="mt-2 text-sm">
          Thank you! Your quote request{" "}
          {state.quoteRef ? (
            <strong>#{state.quoteRef}</strong>
          ) : (
            "has been received"
          )}{" "}
          — we&apos;ll email you as soon as possible. Payment will be arranged
          by bank transfer after we confirm the details.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-8">
      <input type="hidden" name="productName" value={product.name} />
      <input type="hidden" name="color" value={colorsSummary || color} />
      <input
        type="hidden"
        name="breakdown"
        value={JSON.stringify(breakdown)}
      />
      <input
        type="hidden"
        name="decorationsMeta"
        value={JSON.stringify(decorationsMeta)}
      />
      <input type="hidden" name="logoCount" value={decorations.length} />

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Colour
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {colors.map((c) => {
            const isActive = color === c
            const colorTotal = getColorTotal(colorQuantities, c)
            const hasQuantity = colorTotal > 0
            return (
              <button
                key={c}
                type="button"
                onClick={() => onColorChange(c)}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all",
                  isActive
                    ? "border-foreground ring-2 ring-foreground ring-offset-2"
                    : hasQuantity
                      ? "border-foreground/40 bg-neutral-50"
                      : "border-border hover:border-foreground/50"
                )}
                aria-pressed={isActive}
              >
                <ColorSwatch color={c} className="h-5 w-5" />
                <span>{c}</span>
                {hasQuantity && (
                  <span
                    className={cn(
                      "min-w-[1.25rem] rounded-full px-1.5 py-0.5 text-center text-xs font-semibold",
                      isActive
                        ? "bg-background text-foreground"
                        : "bg-foreground text-background"
                    )}
                  >
                    {colorTotal}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Choose quantity for this colour —{" "}
          <strong className="text-foreground">{color}</strong>
        </p>
      </section>

      <Separator />

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Sizes & quantities
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter quantities for <strong>{color}</strong>. Switch colour above to
          configure multiple colours in one quote.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[280px] text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 pr-4">Size</th>
                <th className="py-2 pr-4">Unit price</th>
                <th className="py-2">Qty</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((size) => {
                const variant = findVariant(product, color, size)
                return (
                  <tr key={size} className="border-b">
                    <td className="py-3 pr-4 font-medium">{size}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {variant
                        ? formatPrice(
                            getGarmentQuotePrice(variant.price, product),
                            currency
                          )
                        : "—"}
                    </td>
                    <td className="py-3">
                      <Input
                        type="number"
                        min={0}
                        className="w-24"
                        value={activeColorQuantities[size] ?? 0}
                        onChange={(e) =>
                          updateQuantity(size, parseInt(e.target.value, 10) || 0)
                        }
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Separator />

      <section>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Print / embroidery
            </h2>
            {canDecorate ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Per-item from:{" "}
                {techniques
                  .map((technique) => {
                    const label = technique === "print" ? "print" : "embroidery"
                    const price = formatPrice(
                      Math.min(
                        ...positions.map((p) =>
                          getDecorationUnitPrice(p.id, technique)
                        )
                      ),
                      currency
                    )
                    return `${label} ${price}`
                  })
                  .join(", ")}
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                This product is supplied without custom print or embroidery.
                Request a quote for garment quantities only.
              </p>
            )}
          </div>
          {canDecorate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDecorations((prev) => [
                  ...prev,
                  createDecorationSlot(positions, techniques),
                ])
              }
            >
              <Plus className="mr-1 h-4 w-4" />
              Add position
            </Button>
          )}
        </div>

        {!canDecorate ? null : decorations.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No decoration? Skip this — or add a position with your logo.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {decorations.map((slot, index) => (
              <div
                key={slot.key}
                className="rounded-lg border p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium">
                    Position {index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove position"
                    onClick={() =>
                      setDecorations((prev) =>
                        prev.filter((d) => d.key !== slot.key)
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid gap-3">
                  <PositionPicker
                    id={`position-${slot.key}`}
                    value={slot.positionId}
                    onChange={(positionId) =>
                      updateDecoration(slot.key, { positionId })
                    }
                    currency={currency}
                    positions={positions}
                    allowedTechniques={techniques}
                  />
                  <div className="sm:max-w-xs">
                    <Label htmlFor={`technique-${slot.key}`}>Technique</Label>
                    {techniques.length === 1 ? (
                      <p
                        id={`technique-${slot.key}`}
                        className="mt-1 flex h-9 items-center rounded-lg border border-input bg-muted/30 px-3 text-sm capitalize"
                      >
                        {resolveTechnique(slot)} —{" "}
                        {formatPrice(
                          getDecorationUnitPrice(
                            slot.positionId,
                            resolveTechnique(slot)
                          ),
                          currency
                        )}
                        /ea
                      </p>
                    ) : (
                      <select
                        id={`technique-${slot.key}`}
                        value={resolveTechnique(slot)}
                        onChange={(e) =>
                          updateDecoration(slot.key, {
                            technique: e.target.value as DecorationTechnique,
                          })
                        }
                        className="mt-1 flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
                      >
                        {techniques.includes("print") && (
                          <option value="print">
                            Print —{" "}
                            {formatPrice(
                              getDecorationUnitPrice(slot.positionId, "print"),
                              currency
                            )}
                            /ea
                          </option>
                        )}
                        {techniques.includes("embroidery") && (
                          <option value="embroidery">
                            Embroidery —{" "}
                            {formatPrice(
                              getDecorationUnitPrice(
                                slot.positionId,
                                "embroidery"
                              ),
                              currency
                            )}
                            /ea
                          </option>
                        )}
                      </select>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor={`logo-${index}`}>Logo / artwork file</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <Input
                      id={`logo-${index}`}
                      name={`logo-${index}`}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,application/pdf"
                      className="cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null
                        updateDecoration(slot.key, { file })
                      }}
                    />
                    <Upload className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </div>
                  {slot.file && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {slot.file.name}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Separator />

      <section className="rounded-lg bg-muted/50 p-4">
        <h2 className="font-semibold">Price breakdown</h2>
        {breakdown.garmentLines.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {breakdown.garmentLines.map((l) => (
              <li
                key={`${l.color ?? ""}-${l.size}`}
                className="flex justify-between gap-4"
              >
                <span>
                  {l.quantity}× {l.color ? `${l.color} / ` : ""}
                  {l.size}
                </span>
                <span>{formatPrice(l.lineTotal, currency)}</span>
              </li>
            ))}
          </ul>
        )}
        {breakdown.decorationLines.length > 0 && (
          <ul className="mt-2 space-y-1 text-sm">
            {breakdown.decorationLines.map((l) => (
              <li key={`${l.positionId}-${l.technique}`} className="flex justify-between gap-4">
                <span>
                  {l.positionLabel} (
                  {l.technique === "embroidery" ? "embroidery" : "print"})
                </span>
                <span>{formatPrice(l.lineTotal, currency)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex justify-between border-t pt-3 text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(breakdown.total, currency)}</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Price is calculated from your selection. After we review your artwork we
          will let you know if any adjustment is needed. You are not making a
          payment — this is a no-obligation quote request.
        </p>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Contact details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="firstName">First name *</Label>
            <Input id="firstName" name="firstName" required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="lastName">Last name *</Label>
            <Input id="lastName" name="lastName" required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" name="phone" type="tel" required className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="company">Company (optional)</Label>
            <Input id="company" name="company" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="city">City *</Label>
            <Input id="city" name="city" required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="postcode">Postcode *</Label>
            <Input id="postcode" name="postcode" required className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" name="note" rows={3} className="mt-1" />
          </div>
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="gdprConsent"
            required
            className="mt-1"
          />
          <span>
            I agree to the processing of my data for the purpose of this quote
            request. *
          </span>
        </label>
      </section>

      {state.error && (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full sm:w-auto"
        disabled={pending || breakdown.totalQuantity < 1}
        onClick={() => {
          if (breakdown.totalQuantity < 1) {
            toast.error("Please select at least one quantity across your colours")
          }
        }}
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Send quote request
          </>
        )}
      </Button>
    </form>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronDown, Check } from "lucide-react"
import { Label } from "@/components/ui/label"
import {
  getDecorationUnitPrice,
  getPositionById,
  PRINT_ZONES,
  type DecorationTechnique,
  type PrintPosition,
  type PrintZone,
} from "@/lib/printing"
import { getPositionImageUrl } from "@/lib/position-images"
import { formatPrice } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface PositionPickerProps {
  id: string
  value: string
  onChange: (positionId: string) => void
  currency: string
  positions: PrintPosition[]
  allowedTechniques?: DecorationTechnique[]
}

function PositionThumb({ positionId }: { positionId: string }) {
  const imageUrl = getPositionImageUrl(positionId)

  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-border bg-white">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          className="object-contain p-0.5"
          sizes="48px"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-[9px] text-muted-foreground">
          —
        </span>
      )}
    </div>
  )
}

function formatTechniquePrices(
  positionId: string,
  currency: string,
  allowedTechniques: DecorationTechnique[]
) {
  return allowedTechniques
    .map((technique) => {
      const label = technique === "print" ? "print" : "emb."
      return `${formatPrice(getDecorationUnitPrice(positionId, technique), currency)} ${label}`
    })
    .join(" · ")
}

export function PositionPicker({
  id,
  value,
  onChange,
  currency,
  positions,
  allowedTechniques = ["print", "embroidery"],
}: PositionPickerProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const selected = getPositionById(value)

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [open])

  function selectPosition(positionId: string) {
    onChange(positionId)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="sm:col-span-2">
      <Label htmlFor={id} className="text-xs">
        Position
      </Label>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "mt-1 flex w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted/50",
          open && "rounded-b-none border-b-0 border-foreground"
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate">{selected?.label ?? "Select position"}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className="-mt-px max-h-64 overflow-y-auto rounded-b-md border border-t-0 border-foreground bg-white px-2 py-2"
          role="listbox"
          aria-label="Print positions"
        >
          <p className="mb-2 px-1 text-[10px] leading-snug text-muted-foreground">
            Reference mockups — logo placement guide only.
          </p>
          <div className="space-y-3">
            {PRINT_ZONES.map((zone) => {
              const zonePositions = positions.filter(
                (p) => p.zone === (zone.id as PrintZone)
              )
              if (zonePositions.length === 0) return null
              return (
                <div key={zone.id}>
                  <p className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {zone.label}
                  </p>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {zonePositions.map((position) => {
                      const isSelected = value === position.id
                      return (
                        <button
                          key={position.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => selectPosition(position.id)}
                          className={cn(
                            "flex items-center gap-2 rounded-md border px-1.5 py-1 text-left transition-colors hover:bg-neutral-50",
                            isSelected
                              ? "border-foreground bg-neutral-50"
                              : "border-border"
                          )}
                        >
                          <PositionThumb positionId={position.id} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1 text-xs font-medium leading-tight">
                              <span className="truncate">{position.label}</span>
                              {isSelected && (
                                <Check className="h-3 w-3 shrink-0 text-foreground" />
                              )}
                            </span>
                            <span className="block truncate text-[10px] text-muted-foreground">
                              {formatTechniquePrices(
                                position.id,
                                currency,
                                allowedTechniques
                              )}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

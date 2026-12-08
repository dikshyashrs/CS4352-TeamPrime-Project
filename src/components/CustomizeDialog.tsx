"use client";
/**
 * CUSTOMIZE BUTTON + POPUP
 * The "Customize" button and the popup it opens, used on menu cards and product pages.
 * For each option group of the item (Patties, Mushrooms) it shows a photo,
 * a label and pill buttons. The customer picks one choice per group, and the
 * standard choice starts out selected. The price updates as choices change, and
 * "Add to order" adds the item with its choices to the order.
 * On the order page (editSelections set), "Save Selections" updates the item instead. If the
 * row has more than one copy (editQty), -/+ buttons choose how many change (1 by default).
 * Option groups and prices come from src/data/menu.ts.
 */

import { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  Heading,
  Label,
  Modal,
  ModalOverlay,
  RadioButton,
  RadioField,
  RadioGroup,
} from "react-aria-components";
import { Check, Minus, Plus, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MenuItem, OptionGroup } from "@/data/menu";
import { useUserCartStore } from "@/stores/userCartStore";
import { toast } from "sonner";

const formatPrice = (n: number) => `$${n.toFixed(2)}`;

/** One chosen option per group, as stored on the cart item. */
export type Selection = { group: string; label: string; price: number; isDefault: boolean,value: string };

const defaultIndex = (g: OptionGroup) => g.defaultChoice ?? 0;

/** Photo for an option group. Shows a round placeholder if there is no photo or it fails to load. */
function GroupImage({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div aria-hidden className="size-24 shrink-0 rounded-full bg-zinc-200" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" onError={() => setFailed(true)} className="size-24 shrink-0 object-contain" />
  );
}

export function CustomizeDialog({
  item,
  className,
  onAdded,
  editSelections,
  editQty = 1,
}: {
  item: MenuItem;
  className?: string;
  onAdded?: () => void;
  editSelections?: Record<string, string>;
  editQty?: number; // when editing on /order: how many copies of this item the row has
}) {
  const { addToCart, replaceOne } = useUserCartStore();
  const groups = item.options ?? [];

  let initialChoices = Object.fromEntries(groups.map((g) => [g.name, String(defaultIndex(g))]));
  if (editSelections) {
    // console.log("editSelections", editSelections);
    // console.log("initialChoices", initialChoices);
    for (const i in editSelections) {
      const item:any = editSelections[i];
      initialChoices[item.group] = item.value;
    }
    // console.log("initialChoices after ", initialChoices);
  }
  const [open, setOpen] = useState(false);
  // group name -> index of the chosen choice (as a string, which is what RadioGroup uses)
  const [chosen, setChosen] = useState<Record<string, string>>(initialChoices);
  // When editing a row with several copies: how many of them to change (1 up to all of them)
  const [applyCount, setApplyCount] = useState(1);
  const editingSeveral = !!editSelections && editQty > 1;

  const selections: Selection[] = groups.map((g) => {
    const index = Number(chosen[g.name] ?? defaultIndex(g));
    const choice = g.choices[index];
    const value = editSelections?.[g.name] ?? String(index);
    return { group: g.name, label: choice.label, price: choice.price ?? 0, isDefault: index === defaultIndex(g), value };
  });
  const oldKey = [item.name, ...selections.map((s) => `${s.group}:${s.label}`)].join("|");
  const price = (item.basePrice ?? item.price) + selections.reduce((sum, s) => sum + s.price, 0);

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) {
      // start fresh next time
      setChosen(initialChoices as Record<string, string>);
      setApplyCount(1);
    }
  }

  function addCustomized() {
    const newKey = [item.name, ...selections.map((s) => `${s.group}:${s.label}`)].join("|");
    console.log("newKey", newKey);
    console.log("selections", selections);
    addToCart({
      ...item,
      basePrice: item.price,
      price,
      selections: selections, 
      key: newKey,
    });
    toast.success(`${item.name} added`);
    handleOpenChange(false);
    onAdded?.();
  }

  function saveSelections() {
    // console.log("item.name", item.name);
    // console.log("chosen", chosen);
    // console.log("item", item);
    // console.log("selections", selections);
    // console.log("item.key", item.key);
    const newKey = [item.name, ...selections.map((s) => `${s.group}:${s.label}`)].join("|");
    // Items added straight from the menu have no key; the cart matches them by name
    replaceOne(item.key ?? item.name, {
      ...item,
      basePrice: item.basePrice ?? item.price,
      price,
      selections: selections,
      key: newKey,
    }, editingSeveral ? applyCount : 1);
    handleOpenChange(false);
  }

  return (
    <DialogTrigger isOpen={open} onOpenChange={handleOpenChange}>
      <Button
        variant="outline"
        aria-label={`Customize ${item.name}`}
        className={`h-14 gap-2 border-2 border-primary bg-white px-4 text-xl font-semibold text-primary hover:bg-primary/10 cursor-pointer ${className ?? ""}`}
      >
        <SlidersHorizontal className="size-6" />
        Customize
      </Button>

      <ModalOverlay isDismissable className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <Modal className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <Dialog className="flex min-h-0 flex-col outline-none">
            {({ close }) => (
              <>
                {/* HEADER (cream band) */}
                <div className="flex items-start justify-between gap-4 bg-background px-8 py-6">
                  <div>
                    <Heading slot="title" className="font-serif text-4xl font-bold text-foreground">
                      {editSelections ? "Edit Selections for " : "Customize Your "} {item.name}
                    </Heading>
                    <p className="mt-1 text-xl text-muted-foreground">
                      {editSelections ? "Edit your selections before adding to your order" : "Choose your preferences before adding to your order"}
                    </p>
                  </div>
                  <Button
                    onPress={close}
                    className="h-14 shrink-0 gap-2 rounded-full border-2 border-foreground/20 bg-white px-5 text-xl font-bold text-foreground hover:bg-zinc-100 cursor-pointer"
                  >
                    <X className="size-7" strokeWidth={3} />
                    Close
                  </Button>
                </div>

                {/* OPTION GROUPS (scrolls if long) */}
                <div className="flex min-h-0 flex-col gap-6 overflow-y-auto px-8 py-6">
                  {/* HOW MANY COPIES TO CHANGE (only when editing a row with quantity > 1) */}
                  {editingSeveral && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-gold bg-gold/15 p-5">
                      <p id="apply-count-label" className="text-xl font-bold text-foreground">
                        You have {editQty} of this item. How many should change?
                      </p>
                      <div role="group" aria-labelledby="apply-count-label" className="flex items-center gap-3">
                        <Button
                          aria-label="Change one fewer"
                          isDisabled={applyCount <= 1}
                          onPress={() => setApplyCount((n) => Math.max(1, n - 1))}
                          className="size-14 rounded-full border-2 border-primary bg-white text-primary hover:bg-primary/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Minus className="size-7" strokeWidth={3} />
                        </Button>
                        <span aria-live="polite" className="w-20 text-center text-2xl font-bold">
                          {applyCount} of {editQty}
                        </span>
                        <Button
                          aria-label="Change one more"
                          isDisabled={applyCount >= editQty}
                          onPress={() => setApplyCount((n) => Math.min(editQty, n + 1))}
                          className="size-14 rounded-full bg-gold text-gold-foreground hover:bg-gold-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus className="size-7" strokeWidth={3} />
                        </Button>
                      </div>
                    </div>
                  )}

                  {groups.map((g) => (
                    <RadioGroup
                      key={g.name}
                      orientation="horizontal"
                      value={chosen[g.name]}
                      onChange={(value) => setChosen((prev) => ({ ...prev, [g.name]: value }))}
                      className="flex items-center gap-6"
                    >
                      <GroupImage src={g.image} />
                      <div className="flex flex-1 flex-col gap-3">
                        <Label className="text-lg font-bold uppercase tracking-widest text-eyebrow">{g.name}</Label>
                        <div className="flex flex-wrap gap-4">
                          {g.choices.map((c, i) => (
                            <RadioField key={c.label} value={String(i)}>
                              <RadioButton className="flex h-16 min-w-40 flex-col items-center justify-center rounded-full border-2 border-primary bg-white px-6 text-primary cursor-pointer transition-colors hover:bg-primary/10 data-selected:bg-primary data-selected:text-primary-foreground">
                                <span className="text-lg font-bold uppercase tracking-widest">{c.label}</span>
                                {c.price ? <span className="text-base font-semibold">+{formatPrice(c.price)}</span> : null}
                              </RadioButton>
                            </RadioField>
                          ))}
                        </div>
                      </div>
                    </RadioGroup>
                  ))}
                </div>

                {/* FOOTER */}
                <div className="flex items-center justify-end gap-6 border-t-2 border-border px-8 py-5">
                  <p className="text-2xl font-bold text-foreground">{formatPrice(price)}</p>
                  <Button
                    aria-label={editSelections ? `Save selections for ${item.name}` : `Add ${item.name} to order`}
                    onPress={editSelections ? saveSelections : addCustomized}
                    className="h-16 gap-2 rounded-full px-4 text-lg font-bold bg-gold text-gold-foreground shadow-md hover:bg-gold-hover cursor-pointer"
                  >
                    {editSelections ? (
                      <Check className="size-5" strokeWidth={3} />
                    ) : (
                      <Plus className="size-5" strokeWidth={3} />
                    )}
                    {editSelections ? "Save Selections" : "Add to order"}
                  </Button>
                </div>
              </>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

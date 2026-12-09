"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserCartStore } from "@/stores/userCartStore";

const STEPS = [
  {
    path: "/KioskTutorial",
    title: "Step 1: Getting to the Menu",
    text: 'In order to access the menu click on the green button that says "Browse Menu".',
  },
  {
    path: "/TutorialMenu",
    title: "Step 2: Navigating the Menu",
    text: "You can choose from Mains, Sides, Drinks or Desserts using the buttons at the top of the page, and you can add any items to your cart by clicking on the image. We will start by ordering a Classic Cheeseburger.",
  },
  {
    path: `/CustomizationTutorial/${encodeURIComponent("Classic Cheeseburger")}`,
    title: "Step 3: Customization",
    text: "Once you have chosen what you'd like to order you can customize it however you like before adding it to your order, using the Customize button.",
  },
  {
    path: "/CheckoutTutorial",
    title: "Step 4: Checking out",
    text: 'After you have finished adding everything you\'d like to your order, you can checkout by scrolling to the bottom of this page and clicking on "Review Order and Checkout".',
  },
  {
    path: "/CheckoutMenuTutorial",
    title: "Step 5: Payment",
    text: 'In this menu you can review what you\'ve ordered and either add or remove items. Once you\'ve confirmed your order tap on "Checkout" and choose how you\'d like to pay.',
  },
  {
    path: "/FinishTutorial",
    title: "Step 6: You're ready!",
    text: 'Congratulations, you\'re ready to order! If you need to access this tutorial again just tap on "Kiosk Tutorial" in the top right.',
  },
];

export function TutorialPopup({ step }: { step: number }) {
  const router = useRouter();
  const clearCart = useUserCartStore((s) => s.clearCart);
  const { title, text } = STEPS[step - 1];
  const isLast = step === STEPS.length;

  // Leaving the tutorial empties the cart so practice items aren't ordered
  function leave(path: string) {
    clearCart();
    router.push(path);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-xl rounded-2xl bg-white p-8 pt-20 text-center shadow-xl dark:bg-zinc-900"
      >
        <Button
          aria-label="Exit tutorial"
          onPress={() => leave("/")}
          className="absolute top-4 right-4 size-14 cursor-pointer"
        >
          <X className="size-7" strokeWidth={3} />
        </Button>

        <h2 className="mb-4 text-3xl font-bold">{title}</h2>
        <p className="text-xl">{text}</p>

        <div className="mt-8 flex justify-between gap-3">
          <Button
            isDisabled={step === 1}
            onPress={() => router.push(STEPS[step - 2].path)}
            className={`h-16 flex-1 text-xl font-bold cursor-pointer ${step === 1 ? "invisible" : ""}`}
          >
            Back
          </Button>
          <Button
            onPress={() => (isLast ? leave("/menu") : router.push(STEPS[step].path))}
            className="h-16 flex-1 text-xl font-bold cursor-pointer"
          >
            {isLast ? "Finish" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}
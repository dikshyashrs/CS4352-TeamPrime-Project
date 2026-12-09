"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserCartStore } from "@/stores/userCartStore";
import { foodItems } from "@/data/menu";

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

// Button text to highlight on each step
const HIGHLIGHT: Record<number, string[]> = {
  1: ["Browse Menu"],
  3: ["Customize"],
  4: ["Review Order and Checkout"],
  5: ["Checkout", "Pay with card in kiosk", "Pay with an employee", "Done"],
  6: [], // nothing: the user presses Finish
};

export function TutorialPopup({ step }: { step: number }) {
  const router = useRouter();
  const clearCart = useUserCartStore((s) => s.clearCart);
  const { title, text } = STEPS[step - 1];
  const isLast = step === STEPS.length;

  useEffect(() => {
    function mark() {
      document.querySelectorAll("button").forEach((button) => {
        const match =
          step === 2
            ? button.querySelector('img[alt="Classic Cheeseburger"]') !== null
            : HIGHLIGHT[step].includes(button.textContent?.trim() ?? "");
        button.toggleAttribute("data-tutorial-highlight", match);
      });
    }
    mark();
    // Check again regularly, since some buttons appear later (popup windows)
    const timer = setInterval(mark, 300);
    return () => {
      clearInterval(timer);
      document
        .querySelectorAll("[data-tutorial-highlight]")
        .forEach((el) => el.removeAttribute("data-tutorial-highlight"));
    };
  }, [step]);

  // Next/Back: give Step 5 a practice burger, and empty the cart at Step 6
  function goTo(n: number) {
    const { cart, addToCart } = useUserCartStore.getState();
    const burger = Object.values(foodItems)
      .flatMap((items) => items)
      .find((item) => item.name === "Classic Cheeseburger");
    if (n === 5 && cart.length === 0 && burger) addToCart(burger);
    if (n === 6) clearCart();
    router.push(STEPS[n - 1].path);
  }

  // Leaving the tutorial empties the cart so practice items aren't ordered
  function leave(path: string) {
    clearCart();
    router.push(path);
  }

  return (
    <>
    <style>{`[data-tutorial-highlight] { outline: 6px solid #f59e0b !important; outline-offset: 4px; }`}</style>
    <div className={isLast ? "fixed inset-0 z-30 flex items-center justify-center p-4" : "pointer-events-none fixed inset-y-0 left-0 z-30 flex"}>
      <div
        role="dialog"
        aria-label={title}
        className={isLast ? "relative w-full max-w-xl rounded-2xl border-2 border-primary bg-white p-8 pt-20 text-center shadow-2xl" : `pointer-events-auto relative h-full ${step === 3 ? "w-52 px-3" : "w-72 p-6"} overflow-y-auto bg-white pt-24 pb-24 text-center shadow-xl dark:bg-zinc-900`}
      >
        <Button
          aria-label="Exit tutorial"
          onPress={() => leave("/")}
          className="absolute top-4 right-4 size-14 cursor-pointer"
        >
          <X className="size-7" strokeWidth={3} />
        </Button>

        <h2 className="mb-4 text-2xl font-bold">{title}</h2>
        <p className="text-lg">{text}</p>

        {!isLast && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border-2 border-red-600 p-3 text-left text-base">
          <CircleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-red-600" strokeWidth={2.5} />
          <div>
            <p className="font-bold">Tutorial only: this is not a real order.</p>
            <p>You can tap the buttons on the screen to try them, or use Next and Back.</p>
          </div>
        </div>
        )}

        <div className="mt-8 flex justify-between gap-3">
          <Button
            isDisabled={step === 1}
            onPress={() => goTo(step - 1)}
            className={`h-16 flex-1 text-xl font-bold cursor-pointer ${step === 1 ? "invisible" : ""}`}
          >
            Back
          </Button>
          <Button
            onPress={() => (isLast ? leave("/menu") : goTo(step + 1))}
            className="h-16 flex-1 text-xl font-bold cursor-pointer"
          >
            {isLast ? "Finish" : "Next"}
          </Button>
        </div>
      </div>
    </div>
    </>
  );
}
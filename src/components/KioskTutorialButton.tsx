"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function KioskTutorialButton() {
  const router = useRouter();

  return (
    <Button
      onPress={() => router.push("/KioskTutorial")}
      className="absolute top-6 right-75 z-40 h-16 gap-3 px-6 text-xl font-bold bg-cta text-cta-foreground shadow-lg hover:bg-cta-hover cursor-pointer"
    >
      Kiosk Tutorial
    </Button>
  );
}
import { Button } from "@/components/ui/button";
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
import { X } from "lucide-react";
import { toast } from "sonner";
import { useUserCartStore } from "@/stores/userCartStore";
export default function ClearCartConfirmationDialog() {

    const { clearCart } = useUserCartStore();
    const handleClearCart = () => {
      clearCart();
      toast.success("Order cleared");
     
    }
    
  return (
    <DialogTrigger>
    <Button
      variant="outline"
      aria-label={`Clear Cart`}
      className={`h-14 gap-2 border-2 border-primary bg-white px-4 text-xl font-semibold text-primary hover:bg-primary/10 cursor-pointer`}
    >
      Clear Cart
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
                    Clear Cart
                  </Heading>
                  <p className="mt-1 text-xl text-muted-foreground">
                    Are you sure you want to clear your cart?
                  </p>
                  <Button
      variant="outline"
      aria-label={`Clear Cart`}
      className={`h-14 gap-2 border-2 border-primary bg-white px-4 text-xl font-semibold text-primary hover:bg-primary/10 cursor-pointer`}
      onPress={() => {handleClearCart(); close();}}
    >
      Clear Cart
    </Button>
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
              </div>

          
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  </DialogTrigger>
  );
}
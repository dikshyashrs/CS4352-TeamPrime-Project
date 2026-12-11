"use client";
/**
 * TUTORIAL PRODUCT PAGE  (route: /CustomizationTutorial/[productId])
 *
 * Copy of the product page (src/app/menu/[productId]/page.tsx) with the Step 3 tutorial popup.
 * The user can customize the burger however they like. Adding it to the order leads to
 * the CheckoutTutorial, and "Back to Menu" returns to the TutorialMenu.
 */
import { TutorialPopup } from "@/components/TutorialPopup";
import Image from "next/image";
import { ArrowLeft, Plus, ShoppingCart, SlidersHorizontal,Hamburger,Salad,GlassWater,Cake} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton"
import { useParams, useRouter } from "next/navigation";
import { foodItems } from "@/data/menu";
import { useUserCartStore } from "@/stores/userCartStore";
import { toast } from "sonner";
import { CustomizeDialog } from "@/components/CustomizeDialog";
import { useEffect } from "react";
export default  function Page() {
  const { productId} = useParams();
  const productName = decodeURIComponent(productId as any);
  const router = useRouter();
  const flatFoodItems = Object.values(foodItems).flatMap((item)=> item);
  const productData:any = flatFoodItems.find((item)=> item.name === productName);
  const { addToCart } = useUserCartStore();
  function navigate(path: any) {
    router.push(path);
  }


  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-background font-sans dark:bg-black">
      <main className=" rounded-lg flex flex-1 w-full my-8 max-w-4xl flex-col items-center justify-between pt-8 pb-16 px-16 bg-white dark:bg-black sm:items-start gap-4 text-center">
      <Button onClick={()=>navigate(`/TutorialMenu`)} className="h-16 px-6 text-lg font-semibold flex items-center justify-center gap-2 absolute top-4 left-4">
        <ArrowLeft className="size-8  hover:text-gold-hover" />
        Back to Menu
      </Button>
      <h1 className="text-4xl font-bold text-left justify-left w-full">{productName}</h1>

      <div className="grid grid-cols-2 gap-4 w-full">


        
        {/* IMAGE */}
            <div>
        {productData?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={productData.image} alt={productName} className="w-full h-96 rounded-xl object-cover" />
        ) : (
          <Skeleton className="w-full h-96 bg-zinc-400 dark:bg-zinc-800" />
        )}
              
          </div>




          {/* DESCRIPTION */}

          <div className="w-full h-full flex flex-col items-start justify-center gap-4 text-left">
        {productData ? (
          <>
            <p className="text-3xl font-bold">${productData.price.toFixed(2)}</p>
            <p className="text-xl text-muted-foreground">{productData.description}</p>
          </>
        ) : <p className="text-xl">Product not found</p>}

            
        </div>







      </div>
      
       <div>
        
        </div>
        
  
   
                  
        <div className="flex w-full gap-3">
          {/* Only items with options (the mains) can be customized */}
          {productData?.options && (
            <CustomizeDialog item={productData} onAdded={() => navigate(`/CheckoutTutorial`)} className="h-16 flex-1" />
          )}
          <Button
            isDisabled={!productData}
            aria-label={`Add ${productName} to order`}
            onPress={()=>{addToCart(productData); navigate(`/CheckoutTutorial`); toast.success("Added to cart")}}
            className="h-16 flex-2 gap-2 rounded-full px-4 text-lg font-bold bg-gold text-gold-foreground shadow-md hover:bg-gold-hover cursor-pointer"
          >
            <Plus className="size-5" strokeWidth={3} />
            Add to order
          </Button>
        </div>
        <TutorialPopup step={3} />
      </main>
    </div>
  );
}

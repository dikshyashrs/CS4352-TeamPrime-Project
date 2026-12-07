"use client";
/**
 * MENU (route: /menu)
 *
 * Shows every menu item, grouped into category tabs (Mains, Sides, Drinks, Desserts).
 * Each item card can be:
 *   - tapped to open its product page (/menu/[productId]) with the full description
 *   - added straight to the order with the gold "+" button
 *   - customized with the "Customize" button (only items that have options, see src/data/menu.ts)
 * The green "Your order" box shows the item count and running total, followed by
 * buttons to review the order (/order) or clear it.
 * Menu data lives in src/data/menu.ts; the order (cart) lives in src/stores/userCartStore.ts.
 */

import { ArrowRightIcon, Plus,Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation";
import { categories, foodItems } from "@/data/menu";
import { useUserCartStore } from "@/stores/userCartStore";
import { toast } from "sonner";
import { CustomizeDialog } from "@/components/CustomizeDialog";
import ClearCartConfirmationDialog from "@/components/ClearCartConfirmationDialog";

const formatPrice = (n: number) => `$${n.toFixed(2)}`;

export default function Home() {
  // Subscribe to the store so the order summary updates when items are added/cleared
  const cart = useUserCartStore((s) => s.cart);
  const { clearCart, addToCart, removeOne } = useUserCartStore();
  const cardItems = cart.map((item) => item.name);
  const router = useRouter();
  const navigate = (path: any) => {
    router.push(path);
  }

  const orderLines :{item: string, quantity: number}[] =[]
  for (const item of cart) {
    
    const line = orderLines.find((line) => line.item === item.name);
    if (line) {
      line.quantity++;
    } else {
      orderLines.push({item: item.name, quantity: 1});
    }
  } return (
    <div className="flex flex-col h-screen overflow-hidden">
    <div className="min-h-0 col-1 flex flex-row flex-1 justify-center bg-background font-sans dark:bg-black">
     
      {/* ORDER SUMMARY */}
      <div className="min-h-0 flex-col flex-1  rounded-none w-50  bg-primary p-5 text-left text-primary-foreground ">
          
            <p className="text-lg font-bold uppercase">Your order</p>
            {cart.length > 0 && 
            <>
            <p>---------------------------</p>
            <div className="flex  gap-2">
              <div className="flex flex-col gap-2">
               {orderLines.map((line) => (
                <div className="flex flex-row gap-2" key={line.item}>
                  <p>{line.item} x {line.quantity}</p>
                </div>
               ))}
                <p>---------------------------</p>
                <div className="text-lg font-bold uppercase">Cart Total: {formatPrice(cart.reduce((acc, item) => acc + item.price, 0))}</div>
             <Button
              variant="outline"
              onPress={()=>{clearCart();toast.success("Order cleared")}}
              className="rounded-none h-16 flex-1 border  -2 border-none bg-white text-xl font-semibold text-primary hover:bg-gold cursor-pointer"
            >
              Clear Order
            </Button>
              </div>
            </div>
            </>
}
          </div>
     
      <main className="rounded-lg flex flex-4  m-0 flex-col items-center justify-between pt-8 pb-16 px-16 bg-white dark:bg-black sm:items-start gap-4 text-center">
       <div>
        <h1 className="text-4xl font-bold text-left justify-left w-full">Menu</h1>
        
        </div>
        {/* CATEGORIES  */}
        <Tabs defaultSelectedKey="Mains" className="w-full mt-2 h-full " >
      <TabsList aria-label="Menu categories" className="w-full gap-2 p-1.5 group-data-horizontal/tabs:h-auto">
       {categories.map((category) => (
        <TabsTrigger
          key={category.name}
          id={category.name}
          className="h-14 flex-1 basis-0 gap-2 rounded-full px-5 text-lg font-semibold leading-none text-foreground cursor-pointer data-selected:bg-primary data-selected:text-primary-foreground"
        >
          <category.icon className="size-6" />
          {category.name}
        </TabsTrigger>
       ))}
      </TabsList>
       {/* FOOD ITEMS */}

      {categories.map((category)=> (
      <TabsContent className="h-full  overflow-y-auto " key={category.name} id={category.name}>
         <div className="min-h-0 h-full grid grid-cols-2 gap-6 mt-6 text-left">
          {foodItems[category.name].map((item)=> (
            <div key={item.name} className="relative flex flex-col rounded-2xl border-2 border-border bg-card transition-shadow hover:shadow-lg">
              {/* Whole card is one large tap target that opens the product page */}
              <button
                type="button"
                onClick={()=>{navigate(`/menu/${encodeURIComponent(item.name)}`)}}
                className={`flex flex-1 flex-col gap-3 rounded-2xl p-4 text-left cursor-pointer ${item.options ? "pb-40" : "pb-24"}`}
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="w-full h-48 rounded-xl object-cover" />
                ) : (
                  <Skeleton className="w-full h-48 bg-zinc-300 dark:bg-zinc-800" />
                )}
                <h3 className="text-2xl font-bold text-foreground animate-in fade-in slide-in-from-bottom-2 duration-200">{item.name}</h3>
                <p className="text-xl font-normal text-muted-foreground line-clamp-2">{item.description}</p>
              </button>
              {/* Customize sits above the price row, outside the card button (buttons can't be nested) */}
              {item.options && (
                <CustomizeDialog item={item} className="absolute inset-x-4 bottom-24" />
              )}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
                <p className="text-2xl font-bold text-foreground">{formatPrice(item.price)}</p>
                {!orderLines.find((line) => line.item == item.name) ? <Button
                  aria-label={`Add ${item.name} to order`}
                  onPress={()=>{addToCart(item); toast.success(`${item.name} added`)}}
                  className="pointer-events-auto h-16 gap-2 rounded-full px-4 text-lg font-bold bg-gold text-gold-foreground shadow-md hover:bg-gold-hover cursor-pointer"
                >
                  <Plus className="size-5" strokeWidth={3} />
                  Add to order
                </Button>
                :
                <div className="flex flex-row gap-2 h-16 items-center">
                  <Button
                  aria-label={`Remove ${item.name} from order`}
                  onPress={()=>{removeOne(item.name); toast.success(`${item.name} removed`)}}
                  className="pointer-events-auto h-14 gap-2 rounded-full px-4 text-lg font-bold bg-gold text-gold-foreground shadow-md hover:bg-gold-hover cursor-pointer"
                >
                  <Minus className="size-5" strokeWidth={3} />
                
                </Button>
                <p className="text-2xl font-bold text-foreground">{orderLines.find((line) => line.item == item.name)?.quantity}</p>
                <Button
                  aria-label={`Add ${item.name} to order`}
                  onPress={()=>{addToCart(item); toast.success(`${item.name} added`)}}
                  className="h-14 pointer-events-auto gap-2 rounded-full px-4 text-lg font-bold bg-gold text-gold-foreground shadow-md hover:bg-gold-hover cursor-pointer"
                >
                  <Plus className="size-5" strokeWidth={3} />
                 
                </Button>
                </div>

                }
              </div>
            </div>
          ))}
        </div>
      </TabsContent>
      ))}
    </Tabs>

        
      </main>
      
    </div>
      {/* ORDER Buttons */}
          {/* Sticky to bottom of page */}
          <div className="col-2 sticky bottom-0 w-full bg-red-500">
        

          <div className="flex w-full rounded-none">
            <Button onPress={() => navigate("/order")} className="h-16 flex-3 border-none text-xl font-bold cursor-pointer rounded-none">
              Review Order and Checkout <ArrowRightIcon className="size-6" />
            </Button>
            <ClearCartConfirmationDialog />
          </div>
          
          
          
          </div>
          
          
          </div>
  );
}

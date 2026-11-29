import { Link } from "@/lib/navigation";
import { Minus, Plus, Trash2, Truck } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatBDT } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useShop } from "@/context";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, setQty, removeFromCart, subtotal } = useShop();
  const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 80;

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="font-display text-2xl font-normal">Your Bag</SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="gold-rule" />
            <p className="font-display text-2xl">Your bag is empty</p>
            <p className="text-sm text-muted-foreground">Discover our fermented Japanese rituals.</p>
            <Button asChild className="rounded-full px-8" onClick={() => setCartOpen(false)}>
              <Link to="/shop">Shop all</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              {lines.map(({ product, qty, size }) => (
                <div key={`${product.slug}-${size}`} className="flex gap-4">
                  <Link
                    to="/product/$slug"
                    params={{ slug: product.slug }}
                    onClick={() => setCartOpen(false)}
                    className="shrink-0 overflow-hidden rounded-md group"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      width={900}
                      height={900}
                      loading="lazy"
                      className="h-24 w-20 rounded-md object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex-1">
                    <Link
                      to="/product/$slug"
                      params={{ slug: product.slug }}
                      onClick={() => setCartOpen(false)}
                      className="font-display text-lg leading-tight transition-colors hover:text-primary block"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                      <p className="text-xs text-muted-foreground">{size}</p>
                      {product.type === "pre-order-japan" && (
                        <span className="rounded bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                          Pre-Order · Japan
                        </span>
                      )}
                      {product.badge === "Flash Sale" && (
                        <span className="rounded bg-rose-500/10 px-1.5 py-0.2 text-[9px] font-bold text-rose-600 uppercase tracking-wider">
                          ⚡ Flash Deal
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full border border-border">
                        <button
                          aria-label="Decrease quantity"
                          className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary"
                          onClick={() => setQty(product.slug, qty - 1, size)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-sm">{qty}</span>
                        <button
                          aria-label="Increase quantity"
                          className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary"
                          onClick={() => setQty(product.slug, qty + 1, size)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex flex-col items-end">
                        {product.compareAt && product.compareAt > product.price && (
                          <span className="text-[11px] text-muted-foreground line-through">
                            {formatBDT(product.compareAt * qty)}
                          </span>
                        )}
                        <span className={cn("text-sm font-semibold", product.badge === "Flash Sale" ? "text-rose-600 dark:text-rose-400" : "text-foreground")}>
                          {formatBDT(product.price * qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    aria-label={`Remove ${product.name}`}
                    onClick={() => removeFromCart(product.slug, size)}
                    className="self-start text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-border bg-cream px-6 py-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Truck className="h-4 w-4 text-primary" strokeWidth={1.5} />
                {shipping === 0 ? "Free nationwide delivery unlocked" : "Free delivery over ৳5,000"}
              </div>
              <Separator className="my-4" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">{formatBDT(subtotal)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Delivery</span>
                <span>{shipping === 0 ? "Free" : formatBDT(shipping)}</span>
              </div>
              <Button asChild className="mt-5 w-full rounded-full py-6 text-xs uppercase tracking-[0.2em]">
                <Link to="/checkout" onClick={() => setCartOpen(false)}>
                  Checkout · {formatBDT(subtotal + shipping)}
                </Link>
              </Button>
              <Button asChild variant="ghost" className="mt-2 w-full rounded-full text-xs uppercase tracking-[0.18em]">
                <Link to="/cart" onClick={() => setCartOpen(false)}>
                  View full bag
                </Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

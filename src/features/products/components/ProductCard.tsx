import { Link } from "@/lib/navigation";
import { Heart, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { formatBDT } from "@/lib/catalog";
import type { Product } from "@/types";
import { useShop } from "@/context";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  view = "grid",
  className,
}: {
  product: Product;
  view?: "grid" | "list";
  className?: string;
}) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const saved = wishlist.includes(product.slug);
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.slug, 1, product.sizes?.[0] || "Standard", product);
    toast.success("Added to bag", {
      description: `${product.name} is now in your shopping bag.`,
    });
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-md sm:rounded-lg border border-border/80 bg-card transition-all duration-500 hover:shadow-[var(--shadow-lift)] hover:border-primary/50",
        view === "grid" && "w-[44vw] sm:w-auto shrink-0 snap-start min-w-[135px]",
        view === "list" && "sm:flex sm:flex-row",
        className,
      )}
    >
      <div>
        {/* Product Image Container (Slightly reduced vertical area for sleek proportion) */}
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className={cn("relative block overflow-hidden bg-cream", view === "list" ? "sm:w-52 sm:shrink-0" : "")}
        >
          <img
            src={product.image}
            alt={product.name}
            width={900}
            height={900}
            loading="lazy"
            className="aspect-[4/3.25] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />

          {/* Top Left Badges */}
          <div className="absolute left-1.5 top-1.5 sm:left-2.5 sm:top-2.5 flex w-[72%] flex-col items-start gap-1 z-10 pointer-events-none md:w-auto">
            {product.badge && (
              <span
                className={cn(
                  "self-start w-fit max-w-full truncate rounded-full px-1 sm:px-1.5 md:px-2 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[9px] lg:text-[10px] uppercase tracking-normal md:tracking-wider font-semibold backdrop-blur-xs shadow-xs",
                  product.badge === "Flash Sale"
                    ? "bg-red-600 text-white border border-red-700 font-bold shadow-red-500/30 animate-pulse"
                    : "bg-background/90 text-foreground border border-border/40",
                )}
              >
                {product.badge === "Flash Sale" ? "⚡ Flash Sale" : product.badge}
              </span>
            )}
            {off > 0 && (
              <span className="self-start w-fit max-w-full truncate rounded-full bg-primary px-1 sm:px-1.5 md:px-2 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[9px] lg:text-[10px] uppercase tracking-normal md:tracking-wider font-bold text-primary-foreground shadow-xs">
                -{off}%
              </span>
            )}
          </div>

          {/* Availability / Pre-Order indicator */}
          {product.type === "pre-order-japan" ? (
            <span className="absolute bottom-1.5 left-1.5 z-10 w-fit max-w-[80%] truncate rounded-full bg-amber-600/90 px-1.5 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[10px] lg:inset-x-0 lg:bottom-0 lg:left-0 lg:w-full lg:max-w-none lg:rounded-none lg:py-1 lg:text-center lg:text-[11px] lg:tracking-[0.2em] font-medium lg:font-semibold text-white backdrop-blur-xs">
              Pre-Order · Japan
            </span>
          ) : (
            product.stock === 0 && (
              <span className="absolute bottom-1.5 left-1.5 z-10 w-fit max-w-[80%] truncate rounded-full bg-foreground/80 px-1.5 py-0.5 text-left text-[7px] sm:text-[8px] md:text-[10px] lg:inset-x-0 lg:bottom-0 lg:left-0 lg:w-full lg:max-w-none lg:rounded-none lg:py-1 lg:text-center lg:text-[11px] lg:tracking-[0.2em] font-medium lg:font-semibold text-background backdrop-blur-xs">
                Out of stock
              </span>
            )
          )}
        </Link>

        {/* Wishlist Button - Always accessible */}
        <button
          type="button"
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.slug);
            toast(saved ? "Removed from wishlist" : "Saved to your wishlist");
          }}
          className="absolute right-8 top-1.5 sm:right-9 sm:top-2 grid h-6 w-6 sm:h-7.5 sm:w-7.5 place-items-center rounded-full border border-border/80 bg-background/90 backdrop-blur-xs transition-all hover:border-primary hover:bg-background z-20 shadow-xs active:scale-95"
        >
          <Heart className={cn("h-3 w-3 sm:h-3.5 sm:w-3.5", saved ? "fill-rose text-rose" : "text-muted-foreground")} strokeWidth={1.5} />
        </button>

        {/* Add to Cart Button - Visible on touch/mobile, hover on desktop */}
        {(product.stock > 0 || product.type === "pre-order-japan") && (
          <button
            type="button"
            aria-label="Add to bag"
            onClick={handleAddToCart}
            className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2 grid h-6 w-6 sm:h-7.5 sm:w-7.5 place-items-center rounded-full border border-primary bg-primary text-primary-foreground backdrop-blur-xs transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-105 active:scale-95 z-20 shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
          </button>
        )}

        {/* Product Details with Readable Typography */}
        <div className={cn("p-2 sm:p-3", view === "list" && "sm:flex-1 sm:justify-center")}>
          <p className="text-[8px] sm:text-[9.5px] lg:text-[10px] uppercase tracking-[0.2em] font-medium lg:font-semibold text-muted-foreground truncate">
            {product.brand}
          </p>

          <h3 className="mt-0.5 font-display text-[12px] sm:text-[14px] md:text-[14.5px] font-semibold leading-snug line-clamp-2">
            <Link to="/product/$slug" params={{ slug: product.slug }} className="transition-colors hover:text-primary">
              {product.name}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-1 text-[10.5px] sm:text-[11.5px] lg:text-[12px] lg:font-medium text-muted-foreground hidden sm:block">
            {product.short}
          </p>
        </div>
      </div>

      {/* Rating & Price Bottom Bar */}
      <div className="px-2 pb-2 sm:px-3 sm:pb-3 pt-0">
        <div className="flex items-center justify-between gap-1 sm:gap-1.5 pt-1.5 border-t border-border/50">
          <div className="flex items-center gap-0.5 sm:gap-1 text-[9.5px] sm:text-[11px] lg:text-xs text-amber-500 shrink-0">
            <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-foreground text-[9.5px] sm:text-xs lg:text-[13px]">{product.rating}</span>
            <span className="text-[8px] sm:text-[9px] lg:text-[10px] lg:font-medium text-muted-foreground hidden sm:inline">({product.reviews})</span>
          </div>

          <div className="flex items-baseline gap-1 sm:gap-1.5 shrink-0 text-right">
            {product.compareAt && (
              <span className="text-[9px] sm:text-[11px] lg:text-xs lg:font-medium text-muted-foreground line-through whitespace-nowrap">
                {formatBDT(product.compareAt)}
              </span>
            )}
            <span className="text-[12px] sm:text-[14px] font-bold text-foreground whitespace-nowrap">
              {formatBDT(product.price)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

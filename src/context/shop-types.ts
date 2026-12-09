import type { Product, CartLine, User, Notification } from "@/types";
import type { UserGender } from "@/types/user";
import type {
  GoogleAuthPayload,
  FacebookAuthPayload,
  UserProfileUpdatePayload,
} from "@/lib/api/auth";

export type ProfileUpdateInput = UserProfileUpdatePayload;

export interface ShopContextType {
  cart: CartLine[];
  wishlist: string[];
  recent: string[];
  user: User | null;
  notifications: Notification[];
  addToCart: (slug: string, qty?: number, size?: string, product?: Product) => void;
  setQty: (slug: string, qty: number, size?: string) => void;
  removeFromCart: (slug: string, size?: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  addRecent: (slug: string) => void;
  login: (email: string, password: string) => Promise<User>;
  registerUser?: (
    name: string,
    email: string,
    password: string,
    phone?: string,
    gender?: UserGender,
  ) => Promise<User>;
  loginWithGoogle: (payload: GoogleAuthPayload) => Promise<User>;
  loginWithFacebook: (payload: FacebookAuthPayload) => Promise<User>;
  updateUserProfile: (updates: ProfileUpdateInput) => Promise<void> | void;
  refreshUserProfile?: () => Promise<User | null>;
  logout: () => void | Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  subtotal: number;
  count: number;
  lines: { product: Product; qty: number; size: string }[];
  isAuthLoading?: boolean;
}

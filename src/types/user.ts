export type AuthProviderName = "email" | "google" | "facebook";
export type UserGender = "female" | "male" | "other" | "prefer_not_to_say";

export interface User {
  id?: string | number | undefined;
  name: string;
  email: string;
  role: "customer" | "admin";
  avatar?: string | undefined;
  gender?: UserGender | null | undefined;
  phone?: string | undefined;
  address?: string | undefined;
  authProvider?: AuthProviderName | undefined;
  linkedProviders?: AuthProviderName[] | undefined;
  hasPassword?: boolean | undefined;
  isPlaceholderEmail?: boolean | undefined;
  skinType?: string | null | undefined;
  skinConcerns?: string[] | undefined;
  notifSms?: boolean | undefined;
  notifWhatsapp?: boolean | undefined;
  notifPromos?: boolean | undefined;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: "order" | "promo" | "payment" | "stock" | "customer" | "system";
  link?: string | null | undefined;
}

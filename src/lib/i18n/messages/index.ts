import { idMessages, type IdMessages } from "./id";
import { enMessages } from "./en";
import type { Locale } from "../types";

type DeepString<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepString<U>[]
    : T extends object
      ? { readonly [K in keyof T]: DeepString<T[K]> }
      : T;

export type Messages = DeepString<IdMessages>;

export const messages: Record<Locale, Messages> = {
  id: idMessages,
  en: enMessages,
};

export { idMessages, enMessages };

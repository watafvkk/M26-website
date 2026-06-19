import type { ReactNode } from "react";

/**
 * Demo guide uses its own minimal layout (no main site navbar/footer)
 * so client can focus on instructions.
 */
export default function DemoLayout({ children }: { children: ReactNode }) {
  return children;
}

import { useSelectedLayoutSegment } from "next/navigation";
import { authPages } from "./authPages";
import type { AuthPageName } from "./authPages";

/** The account page in the document. For parts that outlive a page change. */
export function useAuthPage(): AuthPageName {
  const segment = useSelectedLayoutSegment();
  return `/${segment}` === authPages.signup.href ? "signup" : "login";
}

"use client";

import type { ReactNode } from "react";
import { useGate } from "./authGate";
import type { AuthPageName } from "./authPages";

/** Content of an account page. It appears when the stage has made room. */
export function AuthPage({
  name,
  children,
}: {
  name: AuthPageName;
  children: ReactNode;
}) {
  useGate(name);
  return children;
}

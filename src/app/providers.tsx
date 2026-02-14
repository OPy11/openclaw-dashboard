"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode, useState } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "";

export function Providers({ children }: { children: ReactNode }) {
  const [convex] = useState(() => {
    if (!convexUrl) return null;
    return new ConvexReactClient(convexUrl);
  });

  if (!convex) {
    return <>{children}</>;
  }

  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}

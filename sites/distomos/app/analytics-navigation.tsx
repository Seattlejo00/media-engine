"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function AnalyticsNavigation() {
  const pathname = usePathname();

  useEffect(() => {
    window.dispatchEvent(new Event("distomos:navigation"));
  }, [pathname]);

  return null;
}

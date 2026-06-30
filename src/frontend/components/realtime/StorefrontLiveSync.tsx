"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function StorefrontLiveSync() {
  const router = useRouter();

  useEffect(() => {
    const eventSource = new EventSource("/api/realtime");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "PRODUCT_MUTATION" || data.type === "CATEGORY_MUTATION") {
          console.log("Real-time inventory update received, refreshing page...");
          router.refresh();
        }
      } catch (err) {
        // Ignore parse errors
      }
    };

    return () => {
      eventSource.close();
    };
  }, [router]);

  return null; // This is a logic-only component
}

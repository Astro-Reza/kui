"use client";

import { useRouter } from "next/navigation";
import { Button } from "../../design-system";

export function TryAgain() {
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="compact"
      onClick={() => {
        router.refresh();
      }}
    >
      Try again
    </Button>
  );
}

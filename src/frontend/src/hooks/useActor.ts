import { type Backend, ExternalBlob, createActor } from "@/backend";
import { useEffect, useState } from "react";

export type { Backend as BackendActor };

export function useActor() {
  const [actor, setActor] = useState<Backend | null>(null);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    const canisterId =
      (import.meta as unknown as { env?: Record<string, string> }).env
        ?.CANISTER_ID_BACKEND || process.env.CANISTER_ID_BACKEND;

    if (!canisterId || canisterId === "undefined") {
      setIsFetching(false);
      return;
    }

    try {
      const backend = createActor(
        canisterId,
        async () => new Uint8Array(),
        async () => ExternalBlob.fromURL(""),
      );
      setActor(backend);
    } catch (error) {
      console.error("Failed to create actor:", error);
    } finally {
      setIsFetching(false);
    }
  }, []);

  return { actor, isFetching };
}

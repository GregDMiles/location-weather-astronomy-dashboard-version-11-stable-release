import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";

interface BackendHealthCheckProps {
  onHealthCheckComplete: (isHealthy: boolean) => void;
}

export default function BackendHealthCheck({
  onHealthCheckComplete,
}: BackendHealthCheckProps) {
  const { actor, isFetching } = useActor();
  const [healthStatus, setHealthStatus] = useState<
    "checking" | "healthy" | "unhealthy" | "retrying"
  >("checking");
  const [retryCount, setRetryCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const maxRetries = 5;

  const performHealthCheck = useCallback(async () => {
    if (!actor) {
      if (!isFetching) {
        setHealthStatus("unhealthy");
        setErrorMessage("Backend actor not initialized");
        onHealthCheckComplete(false);
      }
      return;
    }

    try {
      setHealthStatus(retryCount > 0 ? "retrying" : "checking");
      const response = await actor.healthCheck();

      if (response === "OK") {
        setHealthStatus("healthy");
        onHealthCheckComplete(true);
        setRetryCount(0);
      } else {
        throw new Error("Unexpected health check response");
      }
    } catch (error) {
      console.error("Backend health check failed:", error);

      if (retryCount < maxRetries) {
        setHealthStatus("retrying");
        setErrorMessage(
          `Backend canister not responding. Retrying... (${retryCount + 1}/${maxRetries})`,
        );

        // Exponential backoff: 1s, 2s, 4s, 8s, 16s
        const delay = Math.min(1000 * 2 ** retryCount, 16000);
        setTimeout(() => {
          setRetryCount((prev) => prev + 1);
        }, delay);
      } else {
        setHealthStatus("unhealthy");
        setErrorMessage(
          "Backend canister is not responding. Please try refreshing the page or contact support if the issue persists.",
        );
        onHealthCheckComplete(false);
      }
    }
  }, [actor, isFetching, retryCount, onHealthCheckComplete]);

  useEffect(() => {
    if (actor && !isFetching) {
      performHealthCheck();
    }
  }, [actor, isFetching, performHealthCheck]);

  const handleManualRetry = useCallback(() => {
    setRetryCount(0);
    setHealthStatus("checking");
    performHealthCheck();
  }, [performHealthCheck]);

  // Don't show anything if healthy
  if (healthStatus === "healthy") {
    return null;
  }

  // Show loading state during initial check
  if (healthStatus === "checking" && retryCount === 0) {
    return (
      <div className="container mx-auto px-4 pt-4">
        <Alert className="border-blue-500/50 bg-blue-500/10">
          <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          <AlertDescription className="text-blue-700 dark:text-blue-300">
            Connecting to backend canister...
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show retrying state
  if (healthStatus === "retrying") {
    return (
      <div className="container mx-auto px-4 pt-4">
        <Alert className="border-yellow-500/50 bg-yellow-500/10">
          <RefreshCw className="h-4 w-4 animate-spin text-yellow-600" />
          <AlertDescription className="text-yellow-700 dark:text-yellow-300">
            {errorMessage}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show error state
  if (healthStatus === "unhealthy") {
    return (
      <div className="container mx-auto px-4 pt-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span className="flex-1">{errorMessage}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleManualRetry}
              className="flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return null;
}

import { useCallback } from "react";
import { useRouter } from "expo-router";

import LoadingScreen from "../screens/LoadingScreen";
import { runStartup } from "../services/startup";

export default function Loading() {
  const router = useRouter();

  const onDone = useCallback(() => {
    router.replace("/main");
  }, [router]);

  return (
    <LoadingScreen
      task={runStartup}
      onDone={onDone}
    />
  );
}
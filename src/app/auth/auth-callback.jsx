import { useEffect } from 'react';
import { Redirect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

// Tutup jendela login sosial; hasilnya diproses di socialAuth.ts
WebBrowser.maybeCompleteAuthSession();

export default function AuthCallbackScreen() {
  const router = useRouter();
  const canGoBack = router.canGoBack();

  useEffect(() => {
    if (canGoBack) {
      router.back();
    }
  }, [canGoBack, router]);

  if (canGoBack) return null;

  return <Redirect href="/auth/login" />;
}

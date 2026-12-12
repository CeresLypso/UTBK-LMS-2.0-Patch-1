'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AiCognitivePage from '@/app/ai-cognitive/page';

export default function LegacyAiInstinctPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/ai-cognitive');
  }, [router]);

  return <AiCognitivePage />;
}

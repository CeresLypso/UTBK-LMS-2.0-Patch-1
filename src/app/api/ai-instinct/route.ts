import { NextRequest } from 'next/server';
import { POST as cognitivePOST } from '@/app/api/ai-cognitive/route';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  return cognitivePOST(req);
}

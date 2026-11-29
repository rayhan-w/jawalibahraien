import { NextResponse } from 'next/server';
import { computeStats } from '@/lib/store';

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: computeStats() });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

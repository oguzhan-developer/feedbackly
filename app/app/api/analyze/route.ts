import { NextResponse } from 'next/server';
import { analyzeWebsite } from '../../lib/analysis';

function isPublicUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return false;
    }

    const hostname = parsedUrl.hostname;

    // Basic SSRF protection: disallow localhost, private IP ranges, and internal-sounding TLDs.
    // This is not exhaustive, but a good first step. A more robust solution would
    // involve DNS resolution and a comprehensive IP blocklist.
    const isPrivateIP = /^(10(\.([0-9]{1,3})){3})|(172\.(1[6-9]|2[0-9]|3[0-1])(\.([0-9]{1,3})){2})|(192\.168(\.([0-9]{1,3})){2})/.test(hostname);

    if (hostname === 'localhost' || hostname === '127.0.0.1' || isPrivateIP || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
        return false;
    }

    return true;
  } catch (error) {
    return false;
  }
}

export async function POST(request: Request) {
  const { url, goal, audience, platform } = await request.json();

  if (!url || !goal || !audience || !platform) {
    return NextResponse.json({ error: 'URL and context are required' }, { status: 400 });
  }

  if (!isPublicUrl(url)) {
    return NextResponse.json({ error: 'Invalid or non-public URL provided.' }, { status: 400 });
  }

  try {
    const analysisResult = await analyzeWebsite(url, { goal, audience, platform });
    return NextResponse.json(analysisResult);
  } catch (error) {
    console.error('Analysis failed:', error);
    return NextResponse.json({ error: 'Failed to analyze the website.' }, { status: 500 });
  }
}

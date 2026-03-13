
import { NextRequest, NextResponse } from 'next/server';

const DRIVE_API_KEY = "AIzaSyArqTTfzTDBz7ypBo0_S0xSRXvM0Dwh46k";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileId = searchParams.get('id');

  if (!fileId) {
    return new NextResponse('Missing file ID', { status: 400 });
  }

  try {
    const driveUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${DRIVE_API_KEY}`;
    const response = await fetch(driveUrl);

    if (!response.ok) {
      return new NextResponse('Failed to fetch from Google Drive', { status: response.status });
    }

    const blob = await response.blob();
    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'public, max-age=3600',
        'Content-Disposition': 'inline', // Prevents forced download in many browsers
      },
    });
  } catch (error) {
    console.error('PDF Proxy error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

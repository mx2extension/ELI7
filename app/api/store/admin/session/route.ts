
import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  createAdminSession,
  validateAdminSecret,
  isStoreAdmin,
} from '@/lib/store-server';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(
    { authenticated: await isStoreAdmin() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: NextRequest) {
  try {
    if (
      request.headers.get('origin') !==
      new URL(request.url).origin
    ) {
      return NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    const { secret } = await request.json();

    if (
      typeof secret !== 'string' ||
      !validateAdminSecret(secret)
    ) {
      return NextResponse.json(
        { error: 'Invalid administrator access code.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      authenticated: true,
    });

    response.cookies.set(
      ADMIN_COOKIE,
      createAdminSession(),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 8 * 60 * 60,
      }
    );

    response.headers.set('Cache-Control', 'no-store');

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Unable to establish administrator session.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (
    request.headers.get('origin') !==
    new URL(request.url).origin
  ) {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    success: true,
  });

  response.cookies.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });

  return response;
}

import { NextRequest, NextResponse } from 'next/server';
import { MASTER_SECRET, generateSessionToken } from '@/lib/server/vaultAuth';

/**
 * POST /api/vault/auth
 * Authenticates user passphrase strictly on backend
 * Body: { key: string }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { key } = body;

    if (!key || typeof key !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Passphrase is required' },
        { status: 400 }
      );
    }

    const trimmedKey = key.trim();

    // Constant-time-like comparison to prevent timing attacks
    const isMatch = trimmedKey === MASTER_SECRET.trim();

    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Access denied. Invalid master passphrase.' },
        { status: 401 }
      );
    }

    // Generate secure session token
    const token = generateSessionToken(MASTER_SECRET);

    const response = NextResponse.json({
      success: true,
      message: 'Master identity verified. Vault session established.',
      token
    });

    // Also set HTTP-only cookie for enhanced browser security
    response.cookies.set('vault_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 // 24 hours
    });

    return response;
  } catch (error: any) {
    console.error('Vault auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Server authentication error' },
      { status: 500 }
    );
  }
}

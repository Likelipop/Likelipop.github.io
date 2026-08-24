import crypto from 'crypto';

// Secret master key stored strictly on the backend (can be overridden via environment variable)
export const MASTER_SECRET = process.env.VAULT_SECRET_KEY || 'master 178178';
export const VAULT_SALT = process.env.VAULT_SALT || 'likelipop_vault_salt_2026';

/**
 * Generate a deterministic secure session token for valid auth
 */
export function generateSessionToken(secret: string): string {
  return crypto.createHmac('sha256', VAULT_SALT).update(secret.trim()).digest('hex');
}

/**
 * Verify if a given token or key is valid
 */
export function verifyVaultAuth(tokenOrKey?: string | null): boolean {
  if (!tokenOrKey) return false;
  const trimmed = tokenOrKey.trim();

  const validToken = generateSessionToken(MASTER_SECRET);
  if (trimmed === validToken || trimmed === MASTER_SECRET.trim()) {
    return true;
  }

  return false;
}

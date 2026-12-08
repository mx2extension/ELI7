'use server';

import {
  createHash,
  timingSafeEqual,
} from 'node:crypto';

export async function verifyAdminPassword(
  password: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return {
      success: false,
      error: 'Administrator password is not configured.',
    };
  }

  if (
    typeof password !== 'string' ||
    password.length > 4096
  ) {
    return {
      success: false,
      error: 'Invalid administrator password.',
    };
  }

  const digest = (value: string) =>
    createHash('sha256').update(value).digest();

  const success = timingSafeEqual(
    digest(password),
    digest(expected)
  );

  return success
    ? { success: true }
    : {
        success: false,
        error: 'Invalid administrator password.',
      };
}
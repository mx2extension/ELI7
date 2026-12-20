'use server';

import { createClient } from '@supabase/supabase-js';
import { verifyAdminPassword } from '../password-action';

async function getAdminClient(password: unknown) {
  if (typeof password !== 'string' || !password) {
    throw new Error('Please unlock your admin dashboard.');
  }

  const check = await verifyAdminPassword(password);

  if (!check.success) {
    throw new Error('Admin access denied.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase configuration is missing.');
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

const columns = `
  id,
  member_number,
  member_id,
  name,
  role,
  category,
  area,
  bio,
  image,
  linkedin,
  location,
  show_on_website,
  display_order,
  membership_status,
  credential_status,
  credential_code,
  issued_at,
  expires_at
`;

function errorMessage(error: unknown) {
  return (
    (error as { message?: string })?.message ||
    'Unable to complete this operation.'
  );
}

function requireId(id: unknown): string {
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new Error('Invalid team member ID.');
  }

  return id;
}

function cleanProfile(value: unknown) {
  if (!value || typeof value !== 'object') {
    throw new Error('Invalid personnel details.');
  }

  const v = value as Record<string, unknown>;

  function field(
    key: string,
    max: number,
    required = false
  ) {
    const raw = v[key];

    if (typeof raw !== 'string') {
      throw new Error(`Invalid ${key}.`);
    }

    const normalized = raw.trim();

    if (
      (required && !normalized) ||
      normalized.length > max
    ) {
      throw new Error(`Check ${key}.`);
    }

    return normalized;
  }

  if (v.category !== 'board' && v.category !== 'team') {
    throw new Error('Invalid category.');
  }

  if (
    v.membership_status !== 'active' &&
    v.membership_status !== 'inactive'
  ) {
    throw new Error('Invalid membership status.');
  }

  if (typeof v.show_on_website !== 'boolean') {
    throw new Error('Invalid website visibility.');
  }

  if (
    typeof v.display_order !== 'number' ||
    !Number.isInteger(v.display_order) ||
    v.display_order < 0 ||
    v.display_order > 2147483647
  ) {
    throw new Error('Invalid display order.');
  }

  const image = field('image', 2048);
  const linkedin = field('linkedin', 2048);

  if (image && !/^https:\/\//i.test(image)) {
    throw new Error('Use an HTTPS photograph URL.');
  }

  if (
    linkedin &&
    !/^https:\/\/(www\.)?linkedin\.com\//i.test(linkedin)
  ) {
    throw new Error('Use a valid LinkedIn URL.');
  }

  return {
    name: field('name', 200, true),
    role: field('role', 200, true),
    category: v.category,
    area: field('area', 400),
    bio: field('bio', 20000),
    image,
    linkedin,
    location: field('location', 200),
    show_on_website: v.show_on_website,
    display_order: v.display_order,
    membership_status: v.membership_status,
  };
}

// GET ALL TEAM MEMBERS

export async function listTeamMembers(password: string) {
  try {
    const db = await getAdminClient(password);

    const { data, error } = await db
      .from('team_members')
      .select(columns)
      .order('display_order', { ascending: true })
      .order('member_number', { ascending: true });

    if (error) throw error;

    return {
      data: data ?? [],
      error: null,
    };
  } catch (e) {
    return {
      data: null,
      error: errorMessage(e),
    };
  }
}

// GET SINGLE TEAM MEMBER

export async function readTeamMember(
  password: string,
  id: string
) {
  try {
    const db = await getAdminClient(password);

    const { data, error } = await db
      .from('team_members')
      .select(columns)
      .eq('id', requireId(id))
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
    };
  } catch (e) {
    return {
      data: null,
      error: errorMessage(e),
    };
  }
}

// ADD OR UPDATE TEAM MEMBER

export async function saveTeamMember(
  password: string,
  id: string | null,
  input: unknown
) {
  try {
    const db = await getAdminClient(password);
    const payload = cleanProfile(input);

    const result =
      id === null
        ? await db
            .from('team_members')
            .insert(payload)
            .select('id')
            .single()
        : await db
            .from('team_members')
            .update(payload)
            .eq('id', requireId(id))
            .select('id')
            .single();

    if (result.error) throw result.error;

    return { error: null };
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

// MANAGE BARCODE AND QR CODE CREDENTIAL

export async function manageTeamMemberCredential(
  password: string,
  id: string,
  action: string,
  expiresAt: string | null = null
) {
  try {
    const db = await getAdminClient(password);

    const allowedActions = [
      'issue',
      'reissue',
      'suspend',
      'reactivate',
      'revoke',
    ];

    if (!allowedActions.includes(action)) {
      throw new Error('Invalid credential action.');
    }

    if (
      expiresAt !== null &&
      (
        typeof expiresAt !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)
      )
    ) {
      throw new Error('Invalid expiry date.');
    }

    const { error } = await db.rpc(
      'manage_team_credential',
      {
        p_id: requireId(id),
        p_action: action,
        p_expires_at: expiresAt,
      }
    );

    if (error) throw error;

    return { error: null };
  } catch (e) {
    return { error: errorMessage(e) };
  }
}

// PERMANENTLY DELETE TEAM MEMBER

export async function deleteTeamMember(
  password: string,
  id: string
) {
  try {
    const db = await getAdminClient(password);

    const { error } = await db.rpc(
      'delete_team_member',
      {
        p_id: requireId(id),
      }
    );

    if (error) throw error;

    return {
      success: true,
      error: null,
    };
  } catch (e) {
    return {
      success: false,
      error: errorMessage(e),
    };
  }
}
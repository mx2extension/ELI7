
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

const ALLOWED_COLORS = [
  '#008066',
  '#F4F1EA',
  '#000000',
  '#FFFFFF',
  '#293241',
  '#C62828',
];

const ALLOWED_SIZES = [
  'S', 'M', 'L', 'XL', 'XXL', 'XXXL',
];

const ALLOWED_STYLES = [
  'signature',
  'minimalist',
  'streetwear',
  'emblem',
  'editorial',
  'conversation',
  'timeless',
  'classic',
];

function cleanText(value: unknown): string {
  return typeof value === 'string'
    ? value.trim()
    : '';
}

function badRequest(message: string) {
  return NextResponse.json(
    { error: message },
    { status: 400 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const contentType =
      request.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      return badRequest('Invalid request format.');
    }

    const rawBody = await request.text();

    if (rawBody.length > 20000) {
      return badRequest('Request is too large.');
    }

    let body;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return badRequest('Invalid order information.');
    }

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return badRequest('Invalid order information.');
    }

    const message = cleanText(body.message);
    const invitation = cleanText(body.invitation);

    const artworkColor = cleanText(
      body.artwork_color
    ).toUpperCase();

    const shirtColor = cleanText(
      body.shirt_color
    ).toUpperCase();

    const shirtSize = cleanText(
      body.shirt_size
    ).toUpperCase();

    const designStyle =
      body.design_style === undefined
        ? 'classic'
        : cleanText(body.design_style);

    const includeBackground =
      body.include_background === undefined
        ? false
        : body.include_background;

    const customerName = cleanText(body.customer_name);

    const email = cleanText(
      body.email
    ).toLowerCase();

    const phone = cleanText(body.phone);

    const deliveryAddress = cleanText(
      body.delivery_address
    );

    const city = cleanText(body.city);
    const state = cleanText(body.state);
    const country = cleanText(body.country);

    const customerNotes = cleanText(
      body.customer_notes
    );

    const quantity = body.quantity;

    if (body.accepted_guidelines !== true) {
      return badRequest(
        'Please accept the participation guidelines.'
      );
    }

    if (!message || message.length > 100) {
      return badRequest(
        'Your message must contain between 1 and 100 characters.'
      );
    }

    if (invitation.length > 60) {
      return badRequest('Your invitation is too long.');
    }

    if (!ALLOWED_STYLES.includes(designStyle)) {
      return badRequest('Invalid artwork template.');
    }

    if (typeof includeBackground !== 'boolean') {
      return badRequest('Invalid background preference.');
    }

    if (
      !ALLOWED_COLORS.includes(artworkColor) ||
      !ALLOWED_COLORS.includes(shirtColor)
    ) {
      return badRequest('Invalid colour selection.');
    }

    if (artworkColor === shirtColor) {
      return badRequest(
        'Choose contrasting artwork and shirt colours.'
      );
    }

    if (!ALLOWED_SIZES.includes(shirtSize)) {
      return badRequest('Invalid shirt size.');
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return badRequest('Invalid order quantity.');
    }

    if (!customerName || customerName.length > 200) {
      return badRequest('Please provide your full name.');
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 200
    ) {
      return badRequest('Please provide a valid email.');
    }

    if (
      !/^[+\d\s().-]{7,30}$/.test(phone) ||
      phone.replace(/\D/g, '').length < 7
    ) {
      return badRequest(
        'Please provide a valid phone number.'
      );
    }

    if (
      !deliveryAddress ||
      deliveryAddress.length > 500
    ) {
      return badRequest(
        'Please provide a valid delivery address.'
      );
    }

    if (
      !city ||
      !state ||
      !country ||
      city.length > 200 ||
      state.length > 200 ||
      country.length > 200
    ) {
      return badRequest(
        'Please provide your city, state and country.'
      );
    }

    if (customerNotes.length > 500) {
      return badRequest(
        'Additional instructions are too long.'
      );
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        'Missing Supabase server configuration.'
      );

      return NextResponse.json(
        {
          error:
            'Order service is temporarily unavailable.',
        },
        { status: 503 }
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await supabase
      .from('mlc_orders')
      .insert({
        message,
        invitation,
        artwork_color: artworkColor,
        shirt_color: shirtColor,
        shirt_size: shirtSize,
        quantity,

        design_style: designStyle,

        include_background: includeBackground,

        template_version:
          designStyle === 'classic' ? 1 : 2,

        customer_name: customerName,
        email,
        phone,
        delivery_address: deliveryAddress,
        city,
        state,
        country,

        customer_notes: customerNotes || null,

        unit_price: 0,
        delivery_fee: 0,
        currency: 'NGN',

        payment_status: 'pending',
        order_status: 'pending',
      })
      .select('order_reference')
      .single();

    if (error || !data) {
      console.error(
        'MLC order submission failed:',
        error?.code
      );

      return NextResponse.json(
        {
          error:
            'Unable to save your order. Please try again.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        order_reference: data.order_reference,
      },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      {
        error:
          'Something went wrong. Please try again.',
      },
      { status: 500 }
    );
  }
}

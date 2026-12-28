import fs from 'node:fs';
import path from 'node:path';

const root = fs.existsSync('src/app')
  ? 'src'
  : '.';

const app = path.join(root, 'app');

const originals = new Map();
const changes = new Map();

function read(file) {
  const original = fs.readFileSync(file, 'utf8');
  originals.set(file, original);

  return original.replace(/\r\n/g, '\n');
}

function once(source, old, replacement, label) {
  if (source.split(old).length !== 2) {
    throw new Error(
      'Expected one match: ' + label
    );
  }

  return source.replace(
    old,
    () => replacement
  );
}

// ==================================================
// SHARED COUNTRY LIST
// ==================================================

const shippingFile = path.join(
  root,
  'lib/store-shipping-rates.ts'
);

let shipping = read(shippingFile);

shipping = shipping.replace(
  '95494, 95824',
  '95490, 95824'
);

if (shipping !== originals.get(shippingFile)) {
  changes.set(shippingFile, shipping);
}

const countryMatch = shipping.match(
  /const COUNTRY_CODES = new Set\(\(([\s\S]*?)\)\.split\(' '\)\);/
);

if (!countryMatch) {
  throw new Error(
    'Install the updated shipping calculator first.'
  );
}

const codes = [
  ...countryMatch[1].matchAll(/'([^']+)'/g),
]
  .map(match => match[1])
  .join('')
  .trim()
  .split(/\s+/);

if (codes.length < 240) {
  throw new Error('Country list is incomplete.');
}

// ==================================================
// CAMPAIGN PAYMENT SERVER
// ==================================================

const server = path.join(
  root,
  'lib/mlc-payment-server.ts'
);

let s = read(server);

s = once(
  s,
  '      customer_notes: field(',
  `      shipping_review_required:
        rate.requiresAddressReview,

      shipping_service:
        rate.service,

      customer_notes: field(`,
  'save shipping review information'
);

s = once(
  s,
  '    amount_minor: quote.amount_minor,',
  `    amount_minor: quote.amount_minor,

    requires_address_review:
      quote.shirt_order?.shipping_review_required === true,`,
  'return shipping review information'
);

changes.set(server, s);

// ==================================================
// CAMPAIGN CHECKOUT INTERFACE
// ==================================================

const paymentComponent = path.join(
  root,
  'components/make-love-contagious/MLCPayment.tsx'
);

let p = read(paymentComponent);

p = once(
  p,
  'type Quote = {',
  `type Quote = {
  requires_address_review?: boolean;`,
  'shipping review type'
);

p = once(
  p,
  '              <div className="border-t-2 border-black pt-3 flex justify-between gap-3">',
  `              {quote.requires_address_review && (
                <div className="border border-[#008066] bg-green-50 p-3 text-sm space-y-1">
                  <p className="font-bold text-[#008066]">
                    Delivery Address Confirmation
                  </p>

                  <p>
                    Your delivery charge has been calculated
                    using our destination tariff. You can
                    complete payment now. Our team will
                    contact you to confirm the delivery
                    address and courier availability before
                    dispatch.
                  </p>

                  <p className="text-xs">
                    If delivery is unavailable, ELI7 will
                    arrange a refund.
                  </p>
                </div>
              )}

              <div className="border-t-2 border-black pt-3 flex justify-between gap-3">`,
  'checkout delivery notice'
);

p = once(
  p,
  'String(draft.order?.country)',
  `new Intl.DisplayNames(['en'], {
                  type: 'region',
                }).of(String(draft.order?.country))`,
  'display country name'
);

changes.set(paymentComponent, p);

// ==================================================
// CAMPAIGN COUNTRY DROPDOWN
// ==================================================

const client = path.join(
  app,
  'make-love-contagious/MakeLoveContagiousClient.tsx'
);

let c = read(client);

c = once(
  c,
  'const initialOrder = {',
  `const DELIVERY_COUNTRIES =
  (${JSON.stringify(codes)})
    .map(code => ({
      code,

      name: new Intl.DisplayNames(
        ['en'],
        { type: 'region' }
      ).of(code) || code,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

const initialOrder = {`,
  'country dropdown options'
);

c = once(
  c,
  "  country: 'Nigeria',",
  "  country: 'NG',",
  'default country'
);

c = once(
  c,
  `                      <input
                        required
                        value={order.country}
                        onChange={(event) =>
                          setOrder({
                            ...order,
                            country: event.target.value,
                          })
                        }
                        className={inputClass}
                      />`,
  `                      <select
                        required
                        autoComplete="country"
                        value={order.country}
                        onChange={(event) =>
                          setOrder({
                            ...order,
                            country: event.target.value,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="">
                          Select your country
                        </option>

                        {DELIVERY_COUNTRIES.map(country => (
                          <option
                            key={country.code}
                            value={country.code}
                          >
                            {country.name}
                          </option>
                        ))}
                      </select>`,
  'country input replacement'
);

changes.set(client, c);

// ==================================================
// CAMPAIGN ADMIN INDICATOR
// ==================================================

const admin = path.join(
  app,
  'admin/make-love-contagious/page.tsx'
);

let a = read(admin);

a = once(
  a,
  '                  <StatusBadge status={order.order_status} />',
  `                  <StatusBadge status={order.order_status} />

                  {order.admin_notes?.includes(
                    'DELIVERY ADDRESS REVIEW REQUIRED'
                  ) && (
                    <span className="text-xs font-bold border border-yellow-600 bg-yellow-100 text-yellow-900 px-2 py-1">
                      Contact Customer - Delivery
                    </span>
                  )}`,
  'admin delivery review badge'
);

changes.set(admin, a);

// ==================================================
// SUPPORT STORE PAYMENT API
// ==================================================

const storePayment = path.join(
  app,
  'api/store/payment/route.ts'
);

let store = read(storePayment);

store = once(
  store,

  "'Delivery and handling calculated automatically from your destination and estimated packed merchandise weight.'",

  `(rate.requiresAddressReview
      ? 'Your delivery charge is based on our destination tariff. You may complete payment now. Our team will contact you to confirm the address and courier availability before dispatch. If delivery is unavailable, we will arrange a refund.'
      : 'Delivery and handling calculated automatically from your destination and estimated packed merchandise weight.')`,

  'Support Store delivery confirmation notice'
);

changes.set(storePayment, store);

// ==================================================
// BACKUP AND APPLY
// ==================================================

for (const file of changes.keys()) {

  if (
    fs.existsSync(file + '.shipping-review-backup')
  ) {
    throw new Error(
      'Backup already exists: ' + file
    );
  }
}

for (const [file, content] of changes) {

  fs.writeFileSync(
    file + '.shipping-review-backup',
    originals.get(file)
  );

  fs.writeFileSync(
    file,
    content
  );

  console.log('Updated:', file);
}

console.log(
  'Shipping fallback update completed successfully.'
);
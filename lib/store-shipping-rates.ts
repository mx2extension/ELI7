import 'server-only';

type Item = {
  category: string;
  quantity: number;
};

type Rate = {
  shippingMinor: number;
  billableGrams: number;
  service: string;
  duties: 'not_applicable' | 'not_included';
  requiresAddressReview: boolean;
};

// --------------------------------------------------
// SUPPORTED COUNTRY CODES
// --------------------------------------------------

const COUNTRY_CODES = new Set((
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF ' +
  'BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG ' +
  'CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC ' +
  'EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL ' +
  'GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN ' +
  'IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA ' +
  'LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN ' +
  'MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP ' +
  'NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO ' +
  'RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV ' +
  'SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG ' +
  'UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' '));

function normalize(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// --------------------------------------------------
// AUTOMATIC PACKED WEIGHT ESTIMATES
// --------------------------------------------------

const profiles: Record<string, number> = {
  't shirt': 500,
  't shirts': 500,
  tshirt: 500,
  tshirts: 500,
  tee: 500,
  tees: 500,

  'face cap': 1000,
  'face caps': 1000,
  cap: 1000,
  caps: 1000,
  'baseball cap': 1000,
  'baseball caps': 1000,

  hoodie: 1000,
  hoodies: 1000,
  sweatshirt: 1000,
  sweatshirts: 1000,
  crewneck: 1000,
  crewnecks: 1000,
  'crew neck': 1000,
  'crew necks': 1000,
};

export function getBillableGrams(items: Item[]) {
  let grams = 0;

  for (const item of items) {
    const weight = profiles[
      normalize(item.category)
    ];

    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99 ||
      !Number.isSafeInteger(weight) ||
      weight < 1
    ) {
      return null;
    }

    grams += weight * item.quantity;

    // Retain the existing supported parcel limit.
    if (grams > 5000) {
      return null;
    }
  }

  return grams > 0 ? grams : null;
}

// --------------------------------------------------
// EXISTING NIGERIAN BASE TARIFFS
// --------------------------------------------------

const domestic: [string, string, number][] = [
  ['abia', 'umuahia', 8000],
  ['adamawa', 'yola', 4150],
  ['akwa ibom', 'uyo', 8350],
  ['anambra', 'awka', 7300],
  ['bauchi', 'bauchi', 2050],
  ['bayelsa', 'yenagoa', 8350],
  ['benue', 'makurdi', 5900],
  ['borno', 'maiduguri', 4150],
  ['cross river', 'calabar', 8000],
  ['delta', 'asaba', 7300],
  ['ebonyi', 'abakaliki', 7650],
  ['edo', 'benin city', 7300],
  ['ekiti', 'ado ekiti', 6600],
  ['enugu', 'enugu', 6950],
  ['fct', 'abuja', 3800],
  ['gombe', 'gombe', 2400],
  ['imo', 'owerri', 8000],
  ['jigawa', 'dutse', 7650],
  ['kaduna', 'kaduna', 5200],
  ['kano', 'kano', 6950],
  ['katsina', 'katsina', 7300],
  ['kebbi', 'birnin kebbi', 8350],
  ['kogi', 'lokoja', 5200],
  ['kwara', 'ilorin', 7300],
  ['lagos', 'lagos', 9400],
  ['nasarawa', 'lafia', 5200],
  ['niger', 'minna', 5200],
  ['ogun', 'abeokuta', 9050],
  ['ondo', 'akure', 6950],
  ['osun', 'osogbo', 7300],
  ['oyo', 'ibadan', 8700],
  ['plateau', 'jos', 2400],
  ['rivers', 'port harcourt', 8700],
  ['sokoto', 'sokoto', 8350],
  ['taraba', 'jalingo', 4150],
  ['yobe', 'damaturu', 3100],
  ['zamfara', 'gusau', 5200],
];

// --------------------------------------------------
// READ DELIVERY ADDRESS
// --------------------------------------------------

function parseAddress(address: string) {
  const lines = address
    .split(/\r?\n/)
    .map(line => line.trim());

  const countryLines = lines.filter(
    line => line.startsWith('Country: ')
  );

  const cities = lines.filter(
    line => line.startsWith('City / locality: ')
  );

  const regions = lines.filter(
    line => line.startsWith('State / region: ')
  );

  if (
    countryLines.length !== 1 ||
    cities.length !== 1 ||
    regions.length > 1 ||
    lines[lines.length - 1] !== countryLines[0]
  ) {
    return null;
  }

  const code =
    /\(([A-Z]{2})\)$/.exec(countryLines[0])?.[1];

  const rawCity = cities[0]
    .slice('City / locality: '.length)
    .trim();

  // Also accept cities written in non-Latin scripts.

  const city =
    normalize(rawCity) || rawCity.toLowerCase();

  let region = normalize(
    (regions[0] || '')
      .slice('State / region: '.length)
  ).replace(/ state$/, '');

  if (
    [
      'federal capital territory',
      'abuja',
      'abuja fct',
      'fct abuja',
    ].includes(region)
  ) {
    region = 'fct';
  }

  if (region === 'nassarawa') {
    region = 'nasarawa';
  }

  if (
    !code ||
    !COUNTRY_CODES.has(code) ||
    !city
  ) {
    return null;
  }

  return {
    code,
    city,
    region,
  };
}

// --------------------------------------------------
// DOMESTIC DELIVERY WITH NATIONAL FALLBACK
// --------------------------------------------------

function domesticFee(
  city: string,
  region: string,
  grams: number
) {
  if (city === 'oshogbo') {
    city = 'osogbo';
  }

  if (city === 'benin') {
    city = 'benin city';
  }

  const byCity = domestic.find(
    row => row[1] === city
  );

  const byRegion = domestic.find(
    row => row[0] === region
  );

  // An uncertain destination no longer blocks payment.

  const uncertain =
    Boolean(region && !byRegion) ||
    Boolean(
      byCity &&
      byRegion &&
      byCity !== byRegion
    );

  const row = uncertain
    ? undefined
    : byRegion || byCity;

  // If neither state nor city can be identified,
  // use the highest existing national benchmark.

  const nationwideBase = Math.max(
    ...domestic.map(entry => entry[2])
  );

  const base =
    (row?.[2] ?? nationwideBase) +
    Math.ceil(
      Math.max(0, grams - 2000) / 500
    ) * 350;

  const requiresReview =
    uncertain || !row || !byCity;

  const localDeliveryAllowance =
    requiresReview ? 2000 : 0;

  const fee = Math.ceil(
    (
      base * 1.25 +
      1500 +
      localDeliveryAllowance
    ) / 500
  ) * 500;

  return {
    fee,
    requiresReview,
    fallback: !row,
  };
}

// --------------------------------------------------
// EXISTING COUNTRY-SPECIFIC TARIFFS
// --------------------------------------------------

const common: Record<string, number[]> = {
  GB: [
    70000,
    80000,
    100000,
    125000,
    165000,
  ],

  US: [
    95000,
    110000,
    130000,
    155000,
    205000,
  ],

  CA: [
    80000,
    90000,
    115000,
    135000,
    185000,
  ],
};

const brackets = [
  500,
  1000,
  2000,
  3000,
  5000,
];

// --------------------------------------------------
// EXISTING INTERNATIONAL SHIPPING ZONES
// --------------------------------------------------

const groups: Record<number, string> = {
  2: 'BJ BF CM CI GA GM GH GN GW LR ML MR NE SN SL TG ZA',

  3: 'IE',

  4: 'AD AT CH CY DE DK ES FI FR GR IS IT LI LU MC MT NL SE TR',

  5: 'MX',

  6: 'AO BI CG CD DJ DZ ET KE LS MA MG MU MW MZ NA RW SC SZ TN TZ UG',

  7: 'AL AM BA BG GE HR JO KG KW KZ LT LV MD ME MK QA RO SA SK SI AE',

  8: 'AU BN CN HK ID IN KH KR LA LK MN MY NP NZ SG TH TW VN',

  9: 'AR BR CO CR DO FJ GT GY WS',
};

// --------------------------------------------------
// INTERNATIONAL BASE RATES BY WEIGHT
// --------------------------------------------------

const packageBase = [
  [35986, 36275, 41581, 42929, 51282, 51442, 56914, 70972],
  [44416, 45013, 50468, 51857, 60752, 61055, 66715, 81542],
  [50929, 51939, 57781, 59710, 69449, 69746, 76096, 92221],
  [57443, 58868, 65089, 67560, 78136, 78442, 85467, 102902],
  [63953, 65792, 72400, 75419, 86827, 87128, 94851, 113574],
  [70428, 72778, 79237, 83237, 95490, 95824, 104154, 124261],
  [76914, 78765, 86072, 91056, 104151, 104507, 113464, 134939],
  [83385, 85243, 92902, 98887, 112814, 113201, 122771, 145618],
  [89865, 91727, 99737, 106701, 121468, 121898, 132087, 156291],
  [96349, 98212, 106565, 114530, 130128, 130589, 141392, 166966],
];

// --------------------------------------------------
// INTERNATIONAL DELIVERY WITH COUNTRY FALLBACK
// --------------------------------------------------

function internationalFee(
  code: string,
  grams: number
) {
  const preset = common[code];

  // Use an existing country-specific tariff first.

  if (Array.isArray(preset)) {
    const index = brackets.findIndex(
      limit => grams <= limit
    );

    return index >= 0
      ? preset[index]
      : null;
  }

  const zone = Object.keys(groups)
    .map(Number)
    .find(
      number => groups[number]
        .split(' ')
        .includes(code)
    );

  const row =
    packageBase[Math.ceil(grams / 500) - 1];

  if (!row) return null;

  // If no country-specific tariff exists,
  // use the highest available international
  // benchmark for the parcel's weight.

  const base = zone
    ? row[zone - 2]
    : Math.max(...row);

  if (!Number.isFinite(base)) {
    return null;
  }

  // Existing shipping allowances retained:
  // surcharge allowance, contingency and handling.

  return Math.ceil(
    (base * 1.4 * 1.25 + 10000) / 5000
  ) * 5000;
}

// --------------------------------------------------
// SHARED ELI7 SHIPPING CALCULATOR
// --------------------------------------------------

export function calculateStoreShipping(
  address: string,
  items: Item[]
): Rate | null {
  const destination = parseAddress(address);
  const grams = getBillableGrams(items);

  if (!destination || grams === null) {
    return null;
  }

  // Domestic Nigerian orders.

  if (destination.code === 'NG') {

    const result = domesticFee(
      destination.city,
      destination.region,
      grams
    );

    return {
      shippingMinor: result.fee * 100,
      billableGrams: grams,

      service: result.fallback
        ? 'ELI7 Nigeria fallback delivery - address review required'
        : result.requiresReview
          ? 'ELI7 domestic delivery - address review required'
          : 'ELI7 domestic delivery',

      duties: 'not_applicable',

      requiresAddressReview:
        result.requiresReview,
    };
  }

  // International orders.

  const fee = internationalFee(
    destination.code,
    grams
  );

  if (
    fee === null ||
    !Number.isSafeInteger(fee) ||
    fee < 0
  ) {
    return null;
  }

  const listed =
    Boolean(common[destination.code]) ||
    Object.values(groups).some(
      group => group
        .split(' ')
        .includes(destination.code)
    );

  return {
    shippingMinor: fee * 100,

    billableGrams: grams,

    service: listed
      ? 'ELI7 international delivery - address review required'
      : 'ELI7 international fallback delivery - address review required',

    duties: 'not_included',

    // International rates are calculated by country.
    // Actual street delivery is verified by ELI7.

    requiresAddressReview: true,
  };
}
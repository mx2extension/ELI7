'use client';

export type DeliveryAddress = {
  country: string;
  city: string;
  region: string;
  postal_code: string;
  street: string;
};

export const EMPTY_ADDRESS: DeliveryAddress = {
  country: '',
  city: '',
  region: '',
  postal_code: '',
  street: '',
};

// --------------------------------------------------
// INTERNATIONAL COUNTRIES AND TERRITORIES
// --------------------------------------------------

const codes = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ ' +
  'BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ ' +
  'DE DJ DK DM DO DZ ' +
  'EC EE EG EH ER ES ET ' +
  'FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY ' +
  'HK HM HN HR HT HU ' +
  'ID IE IL IM IN IO IQ IR IS IT ' +
  'JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ ' +
  'LA LB LC LI LK LR LS LT LU LV LY ' +
  'MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ ' +
  'NA NC NE NF NG NI NL NO NP NR NU NZ ' +
  'OM ' +
  'PA PE PF PG PH PK PL PM PN PR PS PT PW PY ' +
  'QA ' +
  'RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ ' +
  'TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG UM US UY UZ ' +
  'VA VC VE VG VI VN VU ' +
  'WF WS XK YE YT ZA ZM ZW'
).split(' ');

const displayNames = new Intl.DisplayNames(
  ['en'],
  {
    type: 'region',
  }
);

const countries = codes
  .map((code) => ({
    code,

    name:
      displayNames.of(code) || code,
  }))
  .sort((a, b) =>
    a.name.localeCompare(
      b.name,
      'en'
    )
  );

// --------------------------------------------------
// FORMAT DELIVERY ADDRESS
// --------------------------------------------------

export function formatDeliveryAddress(
  address: DeliveryAddress
) {
  const country = countries.find(
    (c) => c.code === address.country
  );

  if (
    !country ||
    !address.city.trim() ||
    !address.street.trim()
  ) {
    throw new Error(
      'Please enter a country, city and street address.'
    );
  }

  return [
    'Street: ' + address.street.trim(),

    'City / locality: ' + address.city.trim(),

    address.region.trim()
      ? 'State / region: ' +
        address.region.trim()
      : '',

    address.postal_code.trim()
      ? 'Postal code: ' +
        address.postal_code.trim()
      : '',

    'Country: ' +
      country.name +
      ' (' +
      country.code +
      ')',
  ]
    .filter(Boolean)
    .join('\n');
}

// --------------------------------------------------
// COMPONENT PROPERTIES
// --------------------------------------------------

interface Props {
  value: DeliveryAddress;

  onChange: (
    value: DeliveryAddress
  ) => void;

  disabled?: boolean;

  inputClass: string;
}

// --------------------------------------------------
// DELIVERY ADDRESS COMPONENT
// --------------------------------------------------

export default function DeliveryAddressFields({
  value,
  onChange,
  disabled = false,
  inputClass,
}: Props) {

  function update(
    key: keyof DeliveryAddress,
    text: string
  ) {
    onChange({
      ...value,

      [key]: text,
    });
  }

  return (
    <fieldset
      className="space-y-3"
      disabled={disabled}
    >

      <legend className="font-extrabold text-sm mb-2">

        Delivery destination

      </legend>

      {/* COUNTRY */}

      <label className="block text-sm font-bold">

        Country / territory *

        <select
          className={inputClass + ' mt-1'}
          required
          autoComplete="country"
          value={value.country}

          onChange={(e) =>
            update(
              'country',
              e.target.value
            )
          }
        >

          <option value="">
            Select destination
          </option>

          {countries.map((c) => (
            <option
              key={c.code}
              value={c.code}
            >
              {c.name}
            </option>
          ))}

        </select>

      </label>

      {/* CITY AND STATE */}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

        <label className="block text-sm font-bold">

          City / locality *

          <input
            className={inputClass + ' mt-1'}
            required
            maxLength={100}
            autoComplete="address-level2"
            value={value.city}

            onChange={(e) =>
              update(
                'city',
                e.target.value
              )
            }
          />

        </label>

        <label className="block text-sm font-bold">

          State / province / region

          <input
            className={inputClass + ' mt-1'}
            maxLength={100}
            autoComplete="address-level1"
            value={value.region}

            onChange={(e) =>
              update(
                'region',
                e.target.value
              )
            }
          />

        </label>

      </div>

      {/* POSTAL CODE */}

      <label className="block text-sm font-bold">

        Postal / ZIP code (where applicable)

        <input
          className={inputClass + ' mt-1'}
          maxLength={30}
          autoComplete="postal-code"
          value={value.postal_code}

          onChange={(e) =>
            update(
              'postal_code',
              e.target.value
            )
          }
        />

      </label>

      {/* STREET ADDRESS */}

      <label className="block text-sm font-bold">

        Street address *

        <textarea
          className={
            inputClass + ' mt-1 resize-y'
          }
          required
          maxLength={550}
          rows={3}
          autoComplete="street-address"

          placeholder="House or building number, street, apartment and delivery instructions"

          value={value.street}

          onChange={(e) =>
            update(
              'street',
              e.target.value
            )
          }
        />

      </label>

      <p className="text-xs text-gray-600">

        Delivery availability and fees will be confirmed
        for your exact destination before payment.

      </p>

    </fieldset>
  );
}
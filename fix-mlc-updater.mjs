import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const file = 'update-mlc-payments.mjs';

let code = fs.readFileSync(file, 'utf8');

function replaceOnce(oldCode, newCode, label) {
  if (code.split(oldCode).length !== 2) {
    throw new Error(
      'Unable to identify: ' + label
    );
  }

  code = code.replace(
    oldCode,
    () => newCode
  );
}

// Fix the multiline donation import.

replaceOnce(
  `"import { verifyAndMarkDonationPaid } from '@/lib/paystack-server';"`,

  JSON.stringify(
    "import {\n  verifyAndMarkDonationPaid,\n} from '@/lib/paystack-server';"
  ),

  'Paystack webhook import'
);

// Fix the multiline merchandise payment condition.

replaceOnce(
  "'if (STORE_PAYMENT_REFERENCE.test(reference)) {'",

  JSON.stringify(
    'if (\n        STORE_PAYMENT_REFERENCE.test(reference)\n      ) {'
  ),

  'Paystack merchandise payment condition'
);

// Save the original updater before correcting it.

fs.copyFileSync(
  file,
  'update-mlc-payments.original.mjs',
  fs.constants.COPYFILE_EXCL
);

fs.writeFileSync(file, code, 'utf8');

console.log('Webhook formatting correction completed.');

// Execute the corrected updater.

const result = spawnSync(
  process.execPath,
  [file],
  {
    stdio: 'inherit',
  }
);

if (result.error) {
  throw result.error;
}

process.exitCode = result.status ?? 1;
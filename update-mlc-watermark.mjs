import fs from 'node:fs';
import path from 'node:path';

const app = fs.existsSync('src/app')
  ? 'src/app'
  : 'app';

const file = path.join(
  app,
  'make-love-contagious/MakeLoveContagiousClient.tsx'
);

const original = fs.readFileSync(file, 'utf8');

let code = original.replace(/\r\n/g, '\n');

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

// ==================================================
// MAKE LOVE CONTAGIOUS WATERMARK
// ==================================================

replaceOnce(
  'const patternStyle = {',

  `const campaignWatermarkStyle = {

  backgroundColor: '#FFFFFE',

  backgroundImage:
    'linear-gradient(rgba(255,255,254,0.84), rgba(255,255,254,0.84)), url("https://res.cloudinary.com/drnrbfltr/image/upload/v1797611628/Make_Love_Contagious_Hand-Lettered_Graphic_lywsqj.png")',

  backgroundSize: '100% 100%, contain',

  backgroundPosition: 'center, center',

  backgroundRepeat: 'no-repeat',

};

const patternStyle = {`,

  'campaign watermark styling'
);

// ==================================================
// DESIGN STUDIO AND RESPONSIVE INFORMATION PANELS
// ==================================================

replaceOnce(
  "style={sectionId ? { overflowAnchor: 'none' } : undefined}",

  `style={{
    ...campaignWatermarkStyle,
    overflowAnchor: sectionId ? 'none' : undefined,
  }}`,

  'responsive information panels'
);

// ==================================================
// LIVE PREVIEW HEADER
// ==================================================

replaceOnce(
  'className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#0A0A0A]"',

  `style={campaignWatermarkStyle}
  className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#0A0A0A]"`,

  'live preview header'
);

// ==================================================
// LIVE PREVIEW FOOTER
// ==================================================

replaceOnce(
  'className="border-t-2 border-[#0A0A0A] px-3 py-2 flex items-center justify-between gap-3 min-w-0"',

  `style={campaignWatermarkStyle}
  className="border-t-2 border-[#0A0A0A] px-3 py-2 flex items-center justify-between gap-3 min-w-0"`,

  'live preview footer'
);

// ==================================================
// OFFICIAL BACK-PRINT QR SECTION
// ==================================================

replaceOnce(
  'className={`${panelClass} scroll-mt-24`}',

  `style={campaignWatermarkStyle}
  className={\`\${panelClass} scroll-mt-24\`}`,

  'official back-print section'
);

// ==================================================
// QR CARD FOOTER
// QR SCANNING AREA REMAINS UNCHANGED
// ==================================================

replaceOnce(
  'className="p-3 border-t-2 border-[#0A0A0A] space-y-2"',

  `style={campaignWatermarkStyle}
  className="p-3 border-t-2 border-[#0A0A0A] space-y-2"`,

  'QR card footer'
);

// ==================================================
// BACKUP AND SAVE
// ==================================================

const backup = file + '.watermark-backup';

if (fs.existsSync(backup)) {
  throw new Error(
    'Watermark backup already exists. Update may have already been applied.'
  );
}

fs.writeFileSync(backup, original);
fs.writeFileSync(file, code, 'utf8');

console.log('Make Love Contagious watermark added.');
console.log('Original campaign file backed up.');
console.log('Payment and artwork generation remain unchanged.');
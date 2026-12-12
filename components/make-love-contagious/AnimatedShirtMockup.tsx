'use client';

import { useEffect, useRef, useState } from 'react';

import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Play,
  Pause,
} from 'lucide-react';

const models = [
  {
    name: 'Amara',
    skin: '#80503a',
    hair: '#241b19',
    kind: 'woman',
  },
  {
    name: 'Kai',
    skin: '#d5a47d',
    hair: '#292421',
    kind: 'man',
  },
  {
    name: 'Elena',
    skin: '#e9bca6',
    hair: '#c9c8c5',
    kind: 'older',
  },
  {
    name: 'Sam',
    skin: '#9e694d',
    hair: '#342820',
    kind: 'wheelchair',
  },
  {
    name: 'Noor',
    skin: '#b98060',
    hair: '#293241',
    kind: 'hijab',
  },
  {
    name: 'Alex',
    skin: '#e1ad89',
    hair: '#75482b',
    kind: 'crutches',
  },
  {
    name: 'Tomi',
    skin: '#69432e',
    hair: '#201916',
    kind: 'child',
  },
];

type Props = {
  message: string;
  shirtColor: string;
  artworkKey: string;
  renderFront: () => Promise<HTMLCanvasElement>;
  renderBack: () => Promise<HTMLCanvasElement>;
  rotating: boolean;
  onPause: () => void;
  onPlay: () => void;
  compact?: boolean;
};

export default function AnimatedShirtMockup({
  message,
  shirtColor,
  artworkKey,
  renderFront,
  renderBack,
  rotating,
  onPause,
  onPlay,
  compact = false,
}: Props) {
  const [index, setIndex] = useState(0);
  const [back, setBack] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const canvas = useRef<HTMLCanvasElement>(null);

  const renders = useRef({
    renderFront,
    renderBack,
  });

  useEffect(() => {
    renders.current = {
      renderFront,
      renderBack,
    };
  }, [renderFront, renderBack]);

  // ==========================================
  // AUTOMATIC MODEL ROTATION
  // ==========================================

  useEffect(() => {
    if (!rotating || compact) return;

    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) {
        setIndex((i) => (i + 1) % models.length);
        setBack(false);
      }
    }, 4000);

    return () => {
      window.clearInterval(timer);
    };
  }, [rotating, compact]);

  // ==========================================
  // MODEL ARTWORK RENDERING
  // ==========================================

  useEffect(() => {
    let active = true;

    setReady(false);
    setError('');

    const m = models[index];

    async function draw() {
      const art = await (
        back
          ? renders.current.renderBack()
          : renders.current.renderFront()
      );

      if (!active || !canvas.current) return;

      const c = canvas.current;
      const ctx = c.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas unavailable');
      }

      c.width = 800;
      c.height = 840;

      const g = ctx.createLinearGradient(
        0,
        0,
        800,
        840
      );

      g.addColorStop(0, '#f7f4ee');
      g.addColorStop(1, '#d9e4df');

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 800, 840);

      function ellipse(
        x: number,
        y: number,
        rx: number,
        ry: number,
        color: string
      ) {
        ctx!.fillStyle = color;

        ctx!.beginPath();

        ctx!.ellipse(
          x,
          y,
          rx,
          ry,
          0,
          0,
          Math.PI * 2
        );

        ctx!.fill();
      }

      function shape(
        points: number[][],
        color: string
      ) {
        ctx!.fillStyle = color;
        ctx!.beginPath();

        points.forEach(([x, y], i) => {
          if (i) {
            ctx!.lineTo(x, y);
          } else {
            ctx!.moveTo(x, y);
          }
        });

        ctx!.closePath();
        ctx!.fill();
      }

      // Ground shadow

      ellipse(
        400,
        793,
        220,
        23,
        '#c3cec7'
      );

      ctx.save();

      // Child model

      if (m.kind === 'child') {
        ctx.translate(72, 145);
        ctx.scale(0.82, 0.82);
      }

      // Wheelchair model

      if (m.kind === 'wheelchair') {
        ellipse(
          240,
          690,
          95,
          105,
          '#293241'
        );

        ellipse(
          560,
          690,
          95,
          105,
          '#293241'
        );

        ellipse(
          240,
          690,
          72,
          80,
          '#a8b5b4'
        );

        ellipse(
          560,
          690,
          72,
          80,
          '#a8b5b4'
        );
      }

      // Trousers

      shape(
        [
          [290, 625],
          [510, 625],
          [530, 780],
          [415, 780],
          [400, 685],
          [385, 780],
          [270, 780],
        ],
        '#293241'
      );

      // Hair

      if (
        m.kind === 'woman' ||
        m.kind === 'hijab'
      ) {
        ellipse(
          400,
          210,
          104,
          130,
          m.hair
        );
      }

      // Face and ears

      ellipse(
        400,
        175,
        76,
        98,
        m.skin
      );

      ellipse(
        326,
        184,
        12,
        21,
        m.skin
      );

      ellipse(
        474,
        184,
        12,
        21,
        m.skin
      );

      // Front and back facial appearance

      if (back) {
        ellipse(
          400,
          151,
          77,
          78,
          m.hair
        );
      } else {
        ellipse(
          400,
          111,
          76,
          43,
          m.hair
        );

        ellipse(
          373,
          176,
          5,
          5,
          '#292421'
        );

        ellipse(
          427,
          176,
          5,
          5,
          '#292421'
        );

        ctx.strokeStyle = '#754b40';
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.arc(
          400,
          202,
          19,
          0.15,
          Math.PI - 0.15
        );

        ctx.stroke();
      }

      // Hijab

      if (m.kind === 'hijab') {
        ctx.strokeStyle = m.hair;
        ctx.lineWidth = 24;

        ctx.beginPath();

        ctx.ellipse(
          400,
          174,
          79,
          105,
          0,
          0,
          Math.PI * 2
        );

        ctx.stroke();
      }

      // Neck

      shape(
        [
          [370, 240],
          [430, 240],
          [445, 293],
          [355, 293],
        ],
        m.skin
      );

      // Left arm

      shape(
        [
          [250, 330],
          [190, 520],
          [218, 585],
          [260, 570],
          [300, 385],
        ],
        m.skin
      );

      // Right arm

      shape(
        [
          [550, 330],
          [610, 520],
          [582, 585],
          [540, 570],
          [500, 385],
        ],
        m.skin
      );

      // T-shirt shape

      const shirt = [
        [350, 273],
        [285, 290],
        [213, 334],
        [250, 435],
        [287, 418],
        [282, 644],
        [518, 644],
        [513, 418],
        [550, 435],
        [587, 334],
        [515, 290],
        [450, 273],
        [400, back ? 289 : 310],
      ];

      shape(shirt, shirtColor);

      ctx.save();
      ctx.beginPath();

      shirt.forEach(([x, y], i) => {
        if (i) {
          ctx.lineTo(x, y);
        } else {
          ctx.moveTo(x, y);
        }
      });

      ctx.closePath();
      ctx.clip();

      // T-shirt shading

      const shade = ctx.createLinearGradient(
        280,
        0,
        520,
        0
      );

      shade.addColorStop(0, '#00000024');
      shade.addColorStop(0.5, '#ffffff08');
      shade.addColorStop(1, '#00000020');

      ctx.fillStyle = shade;

      ctx.fillRect(
        210,
        270,
        380,
        380
      );

      // Display the actual campaign artwork

      const w = 196;
      const h = (w * art.height) / art.width;

      ctx.drawImage(
        art,
        400 - w / 2,
        337,
        w,
        Math.min(h, 275)
      );

      ctx.restore();

      // Crutches

      if (m.kind === 'crutches') {
        ctx.strokeStyle = '#7c8a8c';
        ctx.lineWidth = 12;

        for (const x of [215, 585]) {
          ctx.beginPath();
          ctx.moveTo(x, 420);
          ctx.lineTo(x, 790);
          ctx.stroke();

          ctx.fillStyle = '#293241';

          ctx.fillRect(
            x - 20,
            420,
            40,
            12
          );
        }
      }

      ctx.restore();

      setReady(true);
    }

    draw().catch(() => {
      if (active) {
        setError(
          'Unable to render model preview.'
        );
      }
    });

    return () => {
      active = false;
    };
  }, [
    index,
    back,
    shirtColor,
    artworkKey,
  ]);

  // ==========================================
  // MODEL NAVIGATION
  // ==========================================

  function move(delta: number) {
    onPause();

    setIndex(
      (i) =>
        (i + delta + models.length) %
        models.length
    );
  }

  const control =
    'border border-[#293241]/30 px-3 py-2 text-xs font-bold inline-flex items-center justify-center gap-1 hover:bg-[#008066] hover:text-white disabled:opacity-40';

  // ==========================================
  // MODEL PREVIEW — DISPLAY ONLY
  // ==========================================

  return (
    <figure className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] overflow-hidden">

      {/* Preview header */}

      <div className="flex justify-between items-center px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#008066]">
        <span>
          Wear love · Model preview
        </span>

        <span>
          {index + 1} / {models.length}
        </span>
      </div>

      {/* Model illustration */}

      <div
        className="relative bg-[#F4F1EA]"
        aria-busy={!ready && !error}
      >
        <canvas
          ref={canvas}
          width={800}
          height={840}
          className={`block w-full object-contain ${
            compact
              ? 'max-h-64'
              : 'max-h-[440px]'
          } ${
            ready
              ? 'opacity-100'
              : 'opacity-40'
          } transition-opacity motion-reduce:transition-none`}
          aria-label={`${models[index].name}, ${
            back ? 'back' : 'front'
          } shirt illustration`}
        />

        {!ready && (
          <p className="absolute inset-0 grid place-items-center text-xs font-bold">
            {error || 'Preparing preview…'}
          </p>
        )}
      </div>

      {/* Preview controls */}

      <figcaption className="p-3 space-y-2">

        <p className="text-sm font-bold text-[#293241]">
          {back
            ? 'Official back-print QR'
            : message}
        </p>

        <div className="flex flex-wrap gap-2">

          {/* Previous model */}

          <button
            type="button"
            className={control}
            aria-label="Previous model"
            onClick={() => move(-1)}
          >
            <ChevronLeft size={15} />
          </button>

          {/* Next model */}

          <button
            type="button"
            className={control}
            aria-label="Next model"
            onClick={() => move(1)}
          >
            <ChevronRight size={15} />
          </button>

          {/* Front and back view */}

          <button
            type="button"
            className={control}
            onClick={() => {
              onPause();
              setBack((v) => !v);
            }}
          >
            <RotateCw size={15} />

            {back ? 'Front' : 'Back'} view
          </button>

          {/* Play and pause */}

          {!compact && (
            <button
              type="button"
              className={control}
              onClick={
                rotating ? onPause : onPlay
              }
            >
              {rotating ? (
                <Pause size={15} />
              ) : (
                <Play size={15} />
              )}

              {rotating ? 'Pause' : 'Play'}
            </button>
          )}

        </div>

        {/* Printing disclaimer */}

        <p className="text-[10px] leading-relaxed text-[#293241]/70">
          <span className="font-bold">
            Model preview only.
          </span>{' '}
          This illustration is for visual
          demonstration and is not intended
          for printing. Download the official
          front and back artwork for printing.
        </p>

      </figcaption>
    </figure>
  );
}
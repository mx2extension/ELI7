'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { HeartHandshake, Globe2, Users, Heart, FolderKanban, HandHeart, MessageCircle, X, ArrowRight } from 'lucide-react';

const reminders = [
  { label: 'Make a difference', title: 'Every act of love counts.', description: 'Support our humanitarian work.', action: 'Donate to Our Cause', href: '/donate', icon: HeartHandshake, color: '#C62828' },
  { label: 'Lead local change', title: 'Change begins where you are.', description: 'Start an ELI7 community near you.', action: 'Start a Community', href: '/communities', icon: Globe2, color: '#008066' },
  { label: 'Find your community', title: 'Together, we can do more.', description: 'Connect with people making a difference.', action: 'Find a Community', href: '/communities/explore', icon: Users, color: '#008066' },
  { label: 'Make Love Contagious', title: 'Wear love. Share love.', description: 'Create a free design and spread kindness.', action: 'Spread Love', href: '/make-love-contagious', icon: Heart, color: '#008066' },
  { label: 'Our work', title: 'See love in action.', description: 'Discover our work and impact.', action: 'Explore Our Projects', href: '/projects', icon: FolderKanban, color: '#293241' },
  { label: 'Give your time', title: 'Your skills can change lives.', description: 'Give your time to a meaningful cause.', action: 'Become a Volunteer', href: '/volunteer', icon: HandHeart, color: '#008066' },
  { label: 'Connect with us', title: 'We would love to hear from you.', description: 'Questions or ideas? Get in touch.', action: 'Contact Us', href: '/contact', icon: MessageCircle, color: '#293241' },
];

const KEY = 'eli7-engagement-v4';
const ROTATION_KEY = 'eli7-engagement-rotation';
const FIRST = 15;
const INTERVAL = 45;
const DURATION = 8000;
type Progress = { count: number; seconds: number; last: number; next: number; muted: boolean };
const fresh = (): Progress => ({ count: 0, seconds: 0, last: 0, next: 0, muted: false });
function readProgress(): Progress {
  try { const raw = sessionStorage.getItem(KEY); return raw ? { ...fresh(), ...JSON.parse(raw) } : { ...fresh(), next: Number(localStorage.getItem(ROTATION_KEY)) || 0 }; } catch { return fresh(); }
}
function saveProgress(value: Progress) { try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* Memory fallback. */ } }
function blocked(path: string) { return ['/admin', '/donate', '/store', '/checkout', '/order-success'].some(p => path === p || path.startsWith(p + '/')); }

export default function EngagementReminder() {
  const pathname = usePathname() || '/';
  const [active, setActive] = useState<number | null>(null);
  const progress = useRef<Progress>(fresh());
  const shown = useRef(false);
  const interacting = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remaining = useRef(DURATION);
  const started = useRef(0);

  function stopTimer() { if (timer.current !== null) clearTimeout(timer.current); timer.current = null; }
  function dismiss() { stopTimer(); shown.current = false; interacting.current = false; setActive(null); }
  function mute() { progress.current.muted = true; saveProgress(progress.current); dismiss(); }
  function resumeTimer() {
    stopTimer();
    if (!shown.current || interacting.current || document.hidden) return;
    started.current = Date.now();
    timer.current = setTimeout(dismiss, remaining.current);
  }
  function pauseTimer() {
    if (timer.current !== null) remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    stopTimer();
  }

  useEffect(() => { progress.current = readProgress(); }, []);
  useEffect(() => {
    dismiss();
    if (blocked(pathname)) return;
    const visibility = () => { if (document.hidden) pauseTimer(); else resumeTimer(); };
    document.addEventListener('visibilitychange', visibility);
    const interval = window.setInterval(() => {
      const p = progress.current;
      if (p.muted || document.hidden) return;
      p.seconds += 1;
      saveProgress(p);
      if (shown.current || p.seconds < FIRST || (p.count > 0 && p.seconds - p.last < INTERVAL)) return;

      // Donate first and every fourth reminder thereafter; rotate other actions across visits.
      let index = p.count % 4 === 0 ? 0 : 1 + (p.next % (reminders.length - 1));
      if (index !== 0) { if (reminders[index].href === pathname) index = 1 + (index % (reminders.length - 1)); p.next = index; try { localStorage.setItem(ROTATION_KEY, String(index)); } catch { /* Optional rotation persistence. */ } }
      p.count += 1; p.last = p.seconds; saveProgress(p);
      shown.current = true; remaining.current = DURATION; setActive(index); resumeTimer();
    }, 1000);
    return () => { clearInterval(interval); stopTimer(); shown.current = false; document.removeEventListener('visibilitychange', visibility); };
  // Timers are intentionally scoped to the current route.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (active === null || blocked(pathname)) return null;
  const item = reminders[active];
  const Icon = item.icon;
  return createPortal(
    <aside
      key={active}
      style={{ position: 'fixed', zIndex: 2147483647, visibility: 'visible', opacity: 1, display: 'block', width: 'min(290px, calc(100vw - 80px))', boxSizing: 'border-box', padding: '10px 10px 6px', border: '1px solid #0A0A0A', borderRadius: 8, background: '#FFFFFE', color: '#293241', boxShadow: '2px 3px 0 #0A0A0A', overflow: 'hidden' }}
      aria-label="Ways to support ELI7 Foundation"
      className="bottom-3 left-3 sm:left-auto sm:right-5 sm:bottom-24 eli7-reminder-enter"
      onMouseEnter={() => { interacting.current = true; pauseTimer(); }}
      onMouseLeave={() => { interacting.current = false; resumeTimer(); }}
      onFocusCapture={() => { interacting.current = true; pauseTimer(); }}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { interacting.current = false; resumeTimer(); } }}
    >
      <style>{`
        @keyframes eli7ReminderEnter { from { transform: translateY(8px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes eli7ReminderProgress { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        .eli7-reminder-enter { animation: eli7ReminderEnter 240ms ease-out; }
        .eli7-reminder-progress { transform-origin: left; animation: eli7ReminderProgress 8s linear forwards; }
        .eli7-reminder-enter:hover .eli7-reminder-progress, .eli7-reminder-enter:focus-within .eli7-reminder-progress { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .eli7-reminder-enter, .eli7-reminder-progress { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ backgroundColor: item.color, color: '#fff', borderRadius: 5, width: 32, height: 32, flexShrink: 0, display: 'grid', placeItems: 'center' }}><Icon size={17} aria-hidden="true" /></div>
        <div style={{ flex: 1, minWidth: 0 }} aria-live="polite">
          <h2 style={{ fontSize: 13, lineHeight: '17px', fontWeight: 700, margin: 0, color: '#293241' }}>{item.title}</h2>
          <p style={{ fontSize: 11, lineHeight: '15px', margin: '2px 0 0', color: '#293241' }}>{item.description}</p>
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss reminder" style={{ display: 'grid', placeItems: 'center', width: 24, height: 24, flexShrink: 0, padding: 0, background: 'transparent', border: 0, cursor: 'pointer' }}><X size={15} /></button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '2px 8px', marginTop: 6 }}>
        <Link href={item.href} onClick={dismiss} style={{ color: item.color, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, minHeight: 28 }} className="hover:underline focus-visible:outline-2">{item.action}<ArrowRight size={13} aria-hidden="true" /></Link>
        <button type="button" onClick={mute} title="Hide reminders for this visit" style={{ fontSize: 10, color: '#52606d', background: 'transparent', border: 0, padding: 0, minHeight: 28, cursor: 'pointer' }} className="hover:underline focus-visible:outline-2">Hide reminders</button>
      </div>
      <div aria-hidden="true" style={{ height: 2, background: '#E5E7EB', borderRadius: 2, overflow: 'hidden' }}><div className="eli7-reminder-progress" style={{ height: '100%', background: item.color }} /></div>
    </aside>,
    document.body
  );
}

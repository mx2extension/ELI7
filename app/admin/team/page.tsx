'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import Link from 'next/link';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

import IDCardDesigner from './IDCardDesigner';

import { useAdminPassword } from '../password-context';

import {
  listTeamMembers,
  readTeamMember,
  saveTeamMember,
  manageTeamMemberCredential,
  deleteTeamMember,
} from './actions';

import {
  ArrowLeft,
  Barcode,
  QrCode,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  UserRound,
  Users,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react';

// ==================================================
// TYPES
// ==================================================

type Category = 'board' | 'team';

type Membership = 'active' | 'inactive';

type Credential =
  | 'unissued'
  | 'active'
  | 'suspended'
  | 'revoked';

type Action =
  | 'issue'
  | 'reissue'
  | 'suspend'
  | 'reactivate'
  | 'revoke';

type CodeType = 'barcode' | 'qr';

type DownloadFormat = 'svg' | 'png';

interface ProfileForm {
  name: string;
  role: string;
  category: Category;
  area: string;
  bio: string;
  image: string;
  linkedin: string;
  location: string;
  show_on_website: boolean;
  display_order: number;
  membership_status: Membership;
}

interface Member extends ProfileForm {
  id: string;
  member_id: string;
  credential_code: string | null;
  credential_status: Credential;
  issued_at: string | null;
  expires_at: string | null;
}

const emptyForm: ProfileForm = {
  name: '',
  role: '',
  category: 'team',
  area: '',
  bio: '',
  image: '',
  linkedin: '',
  location: '',
  show_on_website: false,
  display_order: 0,
  membership_status: 'active',
};

// ==================================================
// STYLES
// ==================================================

const box =
  'border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[5px_5px_0px_#0A0A0A]';

const control =
  'w-full border-2 border-[#293241] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#008066] focus:ring-2 focus:ring-[#008066]/20';

const button =
  'inline-flex min-h-10 items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-white px-3 py-2 text-xs font-bold transition-colors hover:bg-[#F4F1EA] disabled:cursor-not-allowed disabled:opacity-50';

const primary =
  'inline-flex min-h-10 items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#008066] px-4 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#0A0A0A] hover:bg-[#006C57] disabled:cursor-not-allowed disabled:opacity-50';

const danger =
  'inline-flex min-h-10 items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-4 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#0A0A0A] hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50';

// ==================================================
// HELPERS
// ==================================================

function todayInLagos() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find(part => part.type === type)?.value || '';

  return [
    get('year'),
    get('month'),
    get('day'),
  ].join('-');
}

function verificationUrl(code: string) {
  return (
    'https://eli7foundation.org/verify/member#code=' +
    encodeURIComponent(code)
  );
}

function canDownload(member: Member) {
  return (
    member.credential_status === 'active' &&
    member.membership_status === 'active' &&
    Boolean(member.credential_code) &&
    (
      !member.expires_at ||
      member.expires_at >= todayInLagos()
    )
  );
}

function credentialLabel(member: Member) {
  if (member.credential_status === 'active') {
    if (member.membership_status !== 'active') {
      return 'Inactive member';
    }

    if (
      member.expires_at &&
      member.expires_at < todayInLagos()
    ) {
      return 'Expired';
    }
  }

  return member.credential_status;
}

function fromMember(member: Member): ProfileForm {
  return {
    name: member.name,
    role: member.role,
    category: member.category,
    area: member.area,
    bio: member.bio,
    image: member.image,
    linkedin: member.linkedin,
    location: member.location,
    show_on_website: member.show_on_website,
    display_order: member.display_order,
    membership_status: member.membership_status,
  };
}

function getError(error: unknown, fallback: string) {
  return (
    (error as { message?: string })?.message ||
    fallback
  );
}

// ==================================================
// BARCODE GENERATION
// ==================================================

function renderBarcode(
  target: SVGSVGElement | HTMLCanvasElement,
  code: string
) {
  JsBarcode(target, code, {
    format: 'CODE128',
    lineColor: '#000000',
    background: '#FFFFFF',
    width: 4,
    height: 132,
    margin: 40,
    displayValue: true,
    font: 'monospace',
    fontSize: 32,
    textMargin: 10,
  });
}

function downloadBlob(
  blob: Blob,
  filename: string
) {
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function canvasToBlob(
  canvas: HTMLCanvasElement
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob);
      } else {
        reject(
          new Error('PNG generation failed.')
        );
      }
    }, 'image/png');
  });
}

// ==================================================
// DOWNLOAD INDIVIDUAL CODES
// ==================================================

async function downloadCredential(
  member: Member,
  type: CodeType,
  format: DownloadFormat
) {
  if (
    !canDownload(member) ||
    !member.credential_code
  ) {
    throw new Error(
      'This credential is not active.'
    );
  }

  const code = member.credential_code;

  const filename =
    `${member.member_id}-${type === 'qr' ? 'qrcode' : 'barcode'}.${format}`;

  // BARCODE

  if (type === 'barcode') {
    if (format === 'svg') {
      const svg = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'svg'
      );

      renderBarcode(svg, code);

      const content =
        new XMLSerializer().serializeToString(svg);

      downloadBlob(
        new Blob([content], {
          type: 'image/svg+xml;charset=utf-8',
        }),
        filename
      );
    } else {
      const canvas =
        document.createElement('canvas');

      renderBarcode(canvas, code);

      downloadBlob(
        await canvasToBlob(canvas),
        filename
      );
    }

    return;
  }

  // QR CODE

  const url = verificationUrl(code);

  if (format === 'svg') {
    const svg = await QRCode.toString(url, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 4,
      width: 1200,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    downloadBlob(
      new Blob([svg], {
        type: 'image/svg+xml;charset=utf-8',
      }),
      filename
    );
  } else {
    const canvas =
      document.createElement('canvas');

    await QRCode.toCanvas(canvas, url, {
      width: 1200,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    downloadBlob(
      await canvasToBlob(canvas),
      filename
    );
  }
}

// ==================================================
// BARCODE PREVIEW
// ==================================================

function BarcodePreview({
  code,
}: {
  code: string;
}) {
  const ref = useRef<SVGSVGElement>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      if (ref.current) {
        renderBarcode(ref.current, code);
      }

      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [code]);

  return (
    <div className="border-2 border-[#293241]/20 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold">
        Code 128 Barcode
      </h3>

      {failed && (
        <p className="text-sm text-red-700">
          Barcode generation failed.
        </p>
      )}

      <svg
        ref={ref}
        role="img"
        aria-label="ELI7 personnel barcode"
        className="mx-auto block h-auto max-w-full"
      />

      <p className="mt-3 text-center text-xs text-[#293241]/70">
        Keep the white margins when printing.
      </p>
    </div>
  );
}

// ==================================================
// QR CODE PREVIEW
// ==================================================

function QRCodePreview({
  code,
}: {
  code: string;
}) {
  const [image, setImage] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setImage('');
    setFailed(false);

    QRCode.toDataURL(
      verificationUrl(code),
      {
        width: 600,
        margin: 4,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      }
    )
      .then(result => {
        if (!cancelled) setImage(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="border-2 border-[#293241]/20 bg-white p-4">
      <h3 className="mb-3 text-sm font-bold">
        Smartphone QR Code
      </h3>

      {failed ? (
        <p className="text-sm text-red-700">
          QR code generation failed.
        </p>
      ) : image ? (
        <img
          src={image}
          alt="ELI7 verification QR code"
          className="mx-auto h-auto w-full max-w-[220px]"
        />
      ) : (
        <Loader2 className="mx-auto animate-spin" />
      )}

      <p className="mt-3 text-center text-xs text-[#293241]/70">
        Scan with your smartphone camera.
      </p>
    </div>
  );
}

// ==================================================
// ADMIN TEAM PAGE
// ==================================================

export default function AdminTeamPage() {
  const adminPassword = useAdminPassword();

  const [members, setMembers] =
    useState<Member[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState('');

  const [notice, setNotice] =
    useState('');

  const [query, setQuery] =
    useState('');

  const [filter, setFilter] =
    useState<'all' | Category>('all');

  const [editing, setEditing] =
    useState<string | null>(null);

  const [formOpen, setFormOpen] =
    useState(false);

  const [form, setForm] =
    useState<ProfileForm>({
      ...emptyForm,
    });

  const [previewId, setPreviewId] =
    useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Member | null>(null);

  const [issueDialog, setIssueDialog] =
    useState<{
      member: Member;
      action: 'issue' | 'reissue';
    } | null>(null);

  const [expiry, setExpiry] =
    useState('');

  const formRef =
    useRef<HTMLElement>(null);

  const issueRef =
    useRef<HTMLElement>(null);

  // ==================================================
  // FETCH TEAM MEMBERS
  // ==================================================

  const loadMembers = useCallback(async () => {
    setLoading(true);

    try {
      const result =
        await listTeamMembers(adminPassword);

      if (result.error) {
        throw new Error(result.error);
      }

      setMembers(
        (result.data ?? []) as unknown as Member[]
      );

      return true;
    } catch (e) {
      setError(
        getError(
          e,
          'Unable to fetch team members.'
        )
      );

      return false;
    } finally {
      setLoading(false);
    }
  }, [adminPassword]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  // ==================================================
  // ADD AND EDIT
  // ==================================================

  function openForm(member?: Member) {
    setEditing(member?.id ?? null);

    setForm(
      member
        ? fromMember(member)
        : { ...emptyForm }
    );

    setFormOpen(true);
    setError('');
    setNotice('');

    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  function update<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  }

  async function save(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const result = await saveTeamMember(
        adminPassword,
        editing,
        form
      );

      if (result.error) {
        throw new Error(result.error);
      }

      setNotice(
        editing
          ? 'Team member updated successfully.'
          : 'Team member added successfully.'
      );

      setFormOpen(false);
      setEditing(null);
      setForm({ ...emptyForm });

      await loadMembers();
    } catch (e) {
      setError(
        getError(e, 'Unable to save team member.')
      );
    } finally {
      setBusy(false);
    }
  }

  // ==================================================
  // DELETE TEAM MEMBER
  // ==================================================

  async function handleDelete() {
    if (!deleteTarget || busy) return;

    const target = deleteTarget;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const result = await deleteTeamMember(
        adminPassword,
        target.id
      );

      if (!result.success || result.error) {
        throw new Error(
          result.error || 'Deletion failed.'
        );
      }

      setMembers(previous =>
        previous.filter(
          member => member.id !== target.id
        )
      );

      if (previewId === target.id) {
        setPreviewId(null);
      }

      if (editing === target.id) {
        setEditing(null);
        setFormOpen(false);
        setForm({ ...emptyForm });
      }

      if (issueDialog?.member.id === target.id) {
        setIssueDialog(null);
      }

      setDeleteTarget(null);

      setNotice(
        `${target.name} has been permanently deleted. Their verification codes are now invalid.`
      );

      await loadMembers();

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    } catch (e) {
      setError(
        getError(
          e,
          'Unable to delete team member.'
        )
      );

      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  }

  // ==================================================
  // ACTIVATE / DEACTIVATE
  // ==================================================

  async function toggleMembership(member: Member) {
    if (busy) return;

    const nextStatus: Membership =
      member.membership_status === 'active'
        ? 'inactive'
        : 'active';

    const message =
      nextStatus === 'inactive'
        ? `Deactivate ${member.name}? Their ID card verification will be disabled.`
        : `Reactivate ${member.name}? Their existing non-expired, non-revoked credential may become valid again.`;

    if (!window.confirm(message)) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const latest = await readTeamMember(
        adminPassword,
        member.id
      );

      if (latest.error || !latest.data) {
        throw new Error(
          latest.error || 'Member not found.'
        );
      }

      const current =
        latest.data as unknown as Member;

      if (
        current.membership_status !==
        member.membership_status
      ) {
        await loadMembers();

        throw new Error(
          'Membership status changed. Please try again.'
        );
      }

      const result = await saveTeamMember(
        adminPassword,
        member.id,
        {
          ...fromMember(current),
          membership_status: nextStatus,
        }
      );

      if (result.error) {
        throw new Error(result.error);
      }

      if (editing === member.id) {
        setForm(previous => ({
          ...previous,
          membership_status: nextStatus,
        }));
      }

      setPreviewId(null);

      setNotice(
        `${member.name} has been ${
          nextStatus === 'active'
            ? 'reactivated'
            : 'deactivated'
        }.`
      );

      await loadMembers();
    } catch (e) {
      setError(
        getError(
          e,
          'Unable to update membership status.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  // ==================================================
  // CREDENTIAL MANAGEMENT
  // ==================================================

  async function manage(
    member: Member,
    action: Action,
    date: string | null = null
  ) {
    if (busy) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const result =
        await manageTeamMemberCredential(
          adminPassword,
          member.id,
          action,
          date
        );

      if (result.error) {
        throw new Error(result.error);
      }

      setIssueDialog(null);
      setPreviewId(null);

      setNotice(
        action === 'reissue'
          ? 'New verification codes issued. Previous codes are now invalid.'
          : 'Credential updated successfully.'
      );

      await loadMembers();
    } catch (e) {
      setError(
        getError(
          e,
          'Credential operation failed.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  function prepareIssue(
    member: Member,
    action: 'issue' | 'reissue'
  ) {
    setExpiry('');
    setIssueDialog({ member, action });
    setError('');
    setNotice('');

    window.requestAnimationFrame(() => {
      issueRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  // ==================================================
  // EXPORT INDIVIDUAL CODES
  // ==================================================

  async function exportCredential(
    member: Member,
    type: CodeType,
    format: DownloadFormat
  ) {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const result = await readTeamMember(
        adminPassword,
        member.id
      );

      if (result.error || !result.data) {
        throw new Error(
          result.error || 'Member not found.'
        );
      }

      const latest =
        result.data as unknown as Member;

      if (
        !canDownload(latest) ||
        latest.credential_code !==
          member.credential_code
      ) {
        await loadMembers();

        throw new Error(
          'This credential has changed or is no longer valid.'
        );
      }

      await downloadCredential(
        latest,
        type,
        format
      );
    } catch (e) {
      setError(
        getError(e, 'Download failed.')
      );
    } finally {
      setBusy(false);
    }
  }

  // ==================================================
  // SEARCH AND STATISTICS
  // ==================================================

  const search = query.trim().toLowerCase();

  const filteredMembers = members.filter(member => {
    const matchesCategory =
      filter === 'all' ||
      member.category === filter;

    const matchesSearch = [
      member.name,
      member.role,
      member.area,
      member.member_id,
    ].some(value =>
      (value || '')
        .toLowerCase()
        .includes(search)
    );

    return matchesCategory && matchesSearch;
  });

  const stats = [
    {
      label: 'Total Personnel',
      value: members.length,
      icon: Users,
    },
    {
      label: 'Board Members',
      value: members.filter(
        member => member.category === 'board'
      ).length,
      icon: ShieldCheck,
    },
    {
      label: 'Team Members',
      value: members.filter(
        member => member.category === 'team'
      ).length,
      icon: UserRound,
    },
    {
      label: 'Valid ID Cards',
      value: members.filter(canDownload).length,
      icon: QrCode,
    },
  ];

  // ==================================================
  // PAGE INTERFACE
  // ==================================================

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[#293241] sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* BACK LINK */}

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#008066] hover:underline"
        >
          <ArrowLeft size={16} />
          Admin Dashboard
        </Link>

        {/* HEADER */}

        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#0A0A0A] pb-6">
          <div>
            <h1 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold sm:text-4xl">
              Personnel Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-[#293241]/75">
              Manage directors, team members and
              official ELI7 Foundation ID cards.
            </p>
          </div>

          <button
            type="button"
            className={primary}
            disabled={busy}
            onClick={() => openForm()}
          >
            <Plus size={18} />
            Add Team Member
          </button>
        </header>

        {/* NOTIFICATIONS */}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 border-2 border-red-700 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertTriangle
              size={20}
              className="shrink-0"
            />

            <span className="flex-1">
              {error}
            </span>

            <button
              aria-label="Dismiss error"
              onClick={() => setError('')}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center gap-3 border-2 border-[#008066] bg-green-50 p-4 text-sm text-[#006C57]"
          >
            <CheckCircle2
              size={20}
              className="shrink-0"
            />

            <span className="flex-1">
              {notice}
            </span>

            <button
              aria-label="Dismiss message"
              onClick={() => setNotice('')}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(stat => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`${box} p-4`}
              >
                <Icon
                  size={22}
                  className="mb-3 text-[#008066]"
                />

                <p className="text-xs font-bold uppercase tracking-wide">
                  {stat.label}
                </p>

                <p className="mt-2 text-3xl font-extrabold">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* ADD / EDIT FORM */}

        {formOpen && (
          <section
            ref={formRef}
            className={`${box} scroll-mt-8 p-5 md:p-7`}
          >
            <div className="mb-5 flex items-center justify-between gap-3 border-b-2 border-[#293241]/20 pb-4">
              <h2 className="text-2xl font-bold">
                {editing
                  ? 'Edit Team Member'
                  : 'Add Team Member'}
              </h2>

              <button
                type="button"
                className={button}
                disabled={busy}
                aria-label="Close form"
                onClick={() => setFormOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={save}
              className="space-y-5"
            >
              <div className="grid gap-4 md:grid-cols-2">

                <label className="space-y-1 text-sm font-bold">
                  Full Name *
                  <input
                    required
                    maxLength={200}
                    className={control}
                    value={form.name}
                    onChange={e =>
                      update('name', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Official Designation *
                  <input
                    required
                    maxLength={200}
                    className={control}
                    value={form.role}
                    placeholder="Executive Director"
                    onChange={e =>
                      update('role', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Category
                  <select
                    className={control}
                    value={form.category}
                    onChange={e =>
                      update(
                        'category',
                        e.target.value as Category
                      )
                    }
                  >
                    <option value="board">
                      Board of Directors
                    </option>

                    <option value="team">
                      Team Member
                    </option>
                  </select>
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Area of Responsibility
                  <input
                    className={control}
                    value={form.area}
                    placeholder="Community Outreach"
                    onChange={e =>
                      update('area', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Photograph URL
                  <input
                    type="url"
                    className={control}
                    value={form.image}
                    placeholder="https://res.cloudinary.com/..."
                    onChange={e =>
                      update('image', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  LinkedIn URL
                  <input
                    type="url"
                    className={control}
                    value={form.linkedin}
                    placeholder="https://www.linkedin.com/in/..."
                    onChange={e =>
                      update('linkedin', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Location
                  <input
                    className={control}
                    value={form.location}
                    placeholder="Bauchi, Nigeria"
                    onChange={e =>
                      update('location', e.target.value)
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Display Order
                  <input
                    type="number"
                    min={0}
                    required
                    className={control}
                    value={form.display_order}
                    onChange={e =>
                      update(
                        'display_order',
                        Number(e.target.value)
                      )
                    }
                  />
                </label>

                <label className="space-y-1 text-sm font-bold">
                  Membership Status
                  <select
                    className={control}
                    value={form.membership_status}
                    onChange={e =>
                      update(
                        'membership_status',
                        e.target.value as Membership
                      )
                    }
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="inactive">
                      Inactive
                    </option>
                  </select>
                </label>

                <label className="flex min-h-12 items-center gap-3 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={form.show_on_website}
                    onChange={e =>
                      update(
                        'show_on_website',
                        e.target.checked
                      )
                    }
                    className="h-5 w-5 accent-[#008066]"
                  />

                  Publish Profile on Website
                </label>
              </div>

              {form.image &&
                /^https:\/\//i.test(form.image) && (
                  <img
                    src={form.image}
                    alt="Profile preview"
                    className="h-32 w-24 border-2 border-[#0A0A0A] object-cover object-top"
                  />
                )}

              <label className="block space-y-1 text-sm font-bold">
                Biography

                <textarea
                  rows={5}
                  className={control}
                  value={form.bio}
                  onChange={e =>
                    update('bio', e.target.value)
                  }
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className={primary}
                >
                  {busy && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  Save Team Member
                </button>

                <button
                  type="button"
                  disabled={busy}
                  className={button}
                  onClick={() =>
                    setFormOpen(false)
                  }
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ISSUE CREDENTIAL */}

        {issueDialog && (
          <section
            ref={issueRef}
            className={`${box} scroll-mt-8 p-5`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                {issueDialog.action === 'issue'
                  ? 'Issue ID Card Credential'
                  : 'Replace ID Card Credential'}

                {' — '}
                {issueDialog.member.name}
              </h2>

              <button
                className={button}
                disabled={busy}
                aria-label="Close issue form"
                onClick={() =>
                  setIssueDialog(null)
                }
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-sm">
              {issueDialog.action === 'reissue'
                ? 'The previous barcode and QR code will become invalid.'
                : 'Generate official identification codes for this member.'}
            </p>

            <form
              className="mt-4 flex flex-wrap items-end gap-4"
              onSubmit={e => {
                e.preventDefault();

                void manage(
                  issueDialog.member,
                  issueDialog.action,
                  expiry || null
                );
              }}
            >
              <label className="block text-sm font-bold">
                Expiry Date (Optional)

                <input
                  type="date"
                  min={todayInLagos()}
                  value={expiry}
                  onChange={e =>
                    setExpiry(e.target.value)
                  }
                  className={`${control} mt-1`}
                />
              </label>

              <button
                type="submit"
                className={primary}
                disabled={busy}
              >
                {busy ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <QrCode size={16} />
                )}

                {issueDialog.action === 'issue'
                  ? 'Generate Codes'
                  : 'Confirm Replacement'}
              </button>
            </form>
          </section>
        )}

        {/* SEARCH AND FILTER */}

        <section className="space-y-5">
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[180px] flex-1 text-xs font-bold uppercase tracking-wide">
              Search Personnel

              <div className="mt-1 flex items-center gap-2 border-2 border-[#293241] bg-white px-3">
                <Search size={17} />

                <input
                  className="min-w-0 flex-1 py-2.5 text-sm font-normal normal-case outline-none"
                  placeholder="Name, designation or ID"
                  value={query}
                  onChange={e =>
                    setQuery(e.target.value)
                  }
                />
              </div>
            </label>

            <label className="min-w-[140px] text-xs font-bold uppercase tracking-wide">
              Category

              <select
                className={`${control} mt-1 font-normal normal-case`}
                value={filter}
                onChange={e =>
                  setFilter(
                    e.target.value as typeof filter
                  )
                }
              >
                <option value="all">
                  All Personnel
                </option>

                <option value="board">
                  Board of Directors
                </option>

                <option value="team">
                  Team Members
                </option>
              </select>
            </label>

            <button
              className={button}
              disabled={loading || busy}
              onClick={() => {
                setError('');
                void loadMembers();
              }}
            >
              <RefreshCw
                size={16}
                className={
                  loading ? 'animate-spin' : ''
                }
              />

              Refresh
            </button>

            <Link
              href="/verify/member"
              target="_blank"
              rel="noopener noreferrer"
              className={button}
            >
              Verify ID Card

              <ExternalLink size={14} />
            </Link>
          </div>

          {/* LOADING STATE */}

          {loading && (
            <div className="flex items-center justify-center gap-3 py-12">
              <Loader2
                size={24}
                className="animate-spin text-[#008066]"
              />

              Loading personnel...
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading &&
            filteredMembers.length === 0 && (
              <div className={`${box} p-10 text-center`}>
                <Users
                  size={40}
                  className="mx-auto mb-4 text-[#008066]"
                />

                <h3 className="text-xl font-bold">
                  No Team Members Found
                </h3>

                <button
                  className={`${primary} mt-4`}
                  disabled={busy}
                  onClick={() => openForm()}
                >
                  <Plus size={16} />

                  Add Team Member
                </button>
              </div>
            )}

          {/* MEMBER RECORDS */}

          {filteredMembers.map(member => (
            <article
              key={member.id}
              className={`${box} space-y-4 p-4 sm:p-5`}
            >

              {/* PROFILE */}

              <div className="flex flex-wrap items-start gap-4">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-24 w-20 border-2 border-[#0A0A0A] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-24 w-20 items-center justify-center border-2 border-[#0A0A0A] bg-[#F4F1EA]">
                    <UserRound size={30} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-xl font-extrabold">
                    {member.name}
                  </h3>

                  <p className="mt-1 text-sm font-semibold">
                    {member.role}
                  </p>

                  {member.area && (
                    <p className="text-xs text-[#293241]/70">
                      {member.area}
                    </p>
                  )}

                  <p className="mt-2 font-mono text-sm font-bold text-[#008066]">
                    {member.member_id}
                  </p>

                  <p className="mt-1 text-xs text-[#293241]/75">
                    {member.category === 'board'
                      ? 'Board of Directors'
                      : 'Team Member'}

                    {' · '}

                    {member.show_on_website &&
                    member.membership_status === 'active'
                      ? 'Published'
                      : 'Hidden'}
                  </p>
                </div>

                <div className="space-y-2 text-right">
                  <span
                    className={`inline-flex border px-2 py-1 text-xs font-extrabold uppercase ${
                      member.membership_status === 'active'
                        ? 'border-[#008066] bg-green-50 text-[#006C57]'
                        : 'border-red-700 bg-red-50 text-red-700'
                    }`}
                  >
                    {member.membership_status}
                  </span>

                  <div>
                    <span
                      className={`inline-flex border px-2 py-1 text-xs font-bold uppercase ${
                        canDownload(member)
                          ? 'border-[#008066] bg-green-50 text-[#006C57]'
                          : 'border-[#293241]/40 bg-[#F4F1EA]'
                      }`}
                    >
                      ID: {credentialLabel(member)}
                    </span>
                  </div>

                  {member.expires_at && (
                    <p className="text-xs">
                      Expires: {member.expires_at}
                    </p>
                  )}
                </div>
              </div>

              {/* PROFILE MANAGEMENT */}

              <div className="flex flex-wrap gap-2 border-t border-[#293241]/20 pt-4">
                <button
                  className={button}
                  disabled={busy}
                  onClick={() =>
                    openForm(member)
                  }
                >
                  <Edit3 size={15} />

                  Edit Profile
                </button>

                <button
                  className={button}
                  disabled={busy}
                  onClick={() =>
                    void toggleMembership(member)
                  }
                >
                  {member.membership_status === 'active'
                    ? 'Deactivate Member'
                    : 'Reactivate Member'}
                </button>

                <button
                  disabled={busy}
                  className={`${button} border-[#C62828] bg-red-50 text-[#C62828] hover:bg-red-100`}
                  onClick={() => {
                    setError('');
                    setNotice('');
                    setDeleteTarget(member);
                  }}
                >
                  <Trash2 size={15} />

                  Delete Member
                </button>
              </div>

              {/* CREDENTIAL MANAGEMENT */}

              <div className="flex flex-wrap gap-2">
                {member.credential_status === 'unissued'
                  ? (
                    <button
                      className={primary}
                      disabled={
                        busy ||
                        member.membership_status !== 'active'
                      }
                      onClick={() =>
                        prepareIssue(member, 'issue')
                      }
                    >
                      <QrCode size={16} />

                      Generate Barcode & QR Code
                    </button>
                  )
                  : (
                    <>
                      {canDownload(member) && (
                        <button
                          className={button}
                          disabled={busy}
                          onClick={() =>
                            setPreviewId(previous =>
                              previous === member.id
                                ? null
                                : member.id
                            )
                          }
                        >
                          <Eye size={16} />

                          {previewId === member.id
                            ? 'Hide Preview'
                            : 'Preview Codes'}
                        </button>
                      )}

                      {member.credential_status === 'active' && (
                        <button
                          className={button}
                          disabled={busy}
                          onClick={() => {
                            if (
                              window.confirm(
                                'Suspend this ID card?'
                              )
                            ) {
                              void manage(
                                member,
                                'suspend'
                              );
                            }
                          }}
                        >
                          Suspend ID
                        </button>
                      )}

                      {member.credential_status === 'suspended' && (
                        <button
                          className={button}
                          disabled={
                            busy ||
                            member.membership_status !== 'active' ||
                            Boolean(
                              member.expires_at &&
                              member.expires_at < todayInLagos()
                            )
                          }
                          onClick={() =>
                            void manage(
                              member,
                              'reactivate'
                            )
                          }
                        >
                          Reactivate ID
                        </button>
                      )}

                      {(
                        member.credential_status === 'active' ||
                        member.credential_status === 'suspended'
                      ) && (
                        <button
                          className={`${button} text-[#C62828]`}
                          disabled={busy}
                          onClick={() => {
                            if (
                              window.confirm(
                                'Permanently revoke this ID card?'
                              )
                            ) {
                              void manage(
                                member,
                                'revoke'
                              );
                            }
                          }}
                        >
                          Revoke ID
                        </button>
                      )}

                      <button
                        className={button}
                        disabled={
                          busy ||
                          member.membership_status !== 'active'
                        }
                        onClick={() =>
                          prepareIssue(member, 'reissue')
                        }
                      >
                        <RefreshCw size={15} />

                        Reissue Codes
                      </button>
                    </>
                  )}
              </div>

              {/* INDIVIDUAL DOWNLOADS */}

              {canDownload(member) && (
                <div className="grid gap-3 border-t border-[#293241]/20 pt-4 sm:grid-cols-2">

                  {/* BARCODE */}

                  <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-3">
                    <div className="mb-3 flex items-center gap-2 font-bold">
                      <Barcode size={20} />

                      Barcode
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        className={button}
                        disabled={busy}
                        onClick={() =>
                          void exportCredential(
                            member,
                            'barcode',
                            'png'
                          )
                        }
                      >
                        <Download size={15} />

                        PNG
                      </button>

                      <button
                        className={button}
                        disabled={busy}
                        onClick={() =>
                          void exportCredential(
                            member,
                            'barcode',
                            'svg'
                          )
                        }
                      >
                        <Download size={15} />

                        SVG
                      </button>
                    </div>
                  </div>

                  {/* QR CODE */}

                  <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-3">
                    <div className="mb-3 flex items-center gap-2 font-bold">
                      <QrCode size={20} />

                      QR Code
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        className={button}
                        disabled={busy}
                        onClick={() =>
                          void exportCredential(
                            member,
                            'qr',
                            'png'
                          )
                        }
                      >
                        <Download size={15} />

                        PNG
                      </button>

                      <button
                        className={button}
                        disabled={busy}
                        onClick={() =>
                          void exportCredential(
                            member,
                            'qr',
                            'svg'
                          )
                        }
                      >
                        <Download size={15} />

                        SVG
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =====================================
                  AUTOMATIC ID CARD DESIGNER
              ===================================== */}

              {canDownload(member) && (
                <div className="border-t-2 border-[#293241]/20 pt-4">
                  <IDCardDesigner
                    key={
                      member.id +
                      '-' +
                      member.credential_code
                    }
                    member={member}
                    adminPassword={adminPassword}
                  />
                </div>
              )}

              {/* INDIVIDUAL CODE PREVIEWS */}

              {previewId === member.id &&
                canDownload(member) &&
                member.credential_code && (
                  <div className="grid gap-4 lg:grid-cols-2">
                    <BarcodePreview
                      code={member.credential_code}
                    />

                    <QRCodePreview
                      code={member.credential_code}
                    />

                    <a
                      href={verificationUrl(
                        member.credential_code
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${button} lg:col-span-2`}
                    >
                      Test Verification

                      <ExternalLink size={15} />
                    </a>
                  </div>
                )}
            </article>
          ))}
        </section>
      </div>

      {/* =============================================
          DELETE CONFIRMATION
      ============================================= */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
            className="w-full max-w-md border-2 border-[#0A0A0A] bg-[#FFFFFE] p-6 shadow-[8px_8px_0px_#0A0A0A]"
          >
            <div className="mb-5 flex h-14 w-14 items-center justify-center border-2 border-[#C62828] bg-red-50 text-[#C62828]">
              <Trash2 size={28} />
            </div>

            <h2
              id="delete-title"
              className="text-2xl font-extrabold"
            >
              Delete Team Member?
            </h2>

            <p className="mt-3 text-sm">
              You are about to permanently delete:

              <strong className="mt-2 block text-lg">
                {deleteTarget.name}
              </strong>

              <span className="block text-[#293241]/70">
                {deleteTarget.role}
              </span>
            </p>

            <div
              id="delete-description"
              className="my-5 border-2 border-red-700/30 bg-red-50 p-4 text-sm text-red-800"
            >
              <p className="mb-2 font-bold">
                This action cannot be undone.
              </p>

              <ul className="list-disc space-y-2 pl-5">
                <li>
                  The member will be permanently deleted.
                </li>

                <li>
                  Their profile will disappear from
                  the public website.
                </li>

                <li>
                  Their barcode, QR code and printed
                  ID card will become invalid.
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className={button}
                autoFocus
                disabled={busy}
                onClick={() =>
                  setDeleteTarget(null)
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className={danger}
                disabled={busy}
                onClick={() =>
                  void handleDelete()
                }
              >
                {busy ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {busy
                  ? 'Deleting...'
                  : 'Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
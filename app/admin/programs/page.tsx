'use client';

import {
  useState,
  useEffect,
  useCallback,
  type FormEvent,
} from 'react';

import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

import {
  Plus,
  Trash2,
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  Save,
  X,
  BookOpen,
  Video,
  CalendarDays,
  FolderOpen,
  Images,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
} from 'lucide-react';

import {
  safeUrl,
  getVideoMedia,
} from '@/lib/program-media';

type Section =
  | 'overview'
  | 'videos'
  | 'sessions'
  | 'resources'
  | 'images';

type FormValues = Record<string, string | boolean>;

interface Field {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: string[];
  image?: boolean;
  wide?: boolean;
}

interface RowData {
  id: string;
  program_id?: string | null;
  title?: string | null;
  slug?: string | null;
  category?: string | null;
  description?: string | null;
  short_description?: string | null;
  hero_image?: string | null;
  thumbnail_url?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  resource_url?: string | null;
  caption?: string | null;
  alt_text?: string | null;
  sort_order?: number | null;
  is_published?: boolean | null;
  featured?: boolean | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;

  [key: string]: unknown;
}

const sections = [
  {
    id: 'overview' as Section,
    label: 'Overview',
    icon: BookOpen,
  },
  {
    id: 'videos' as Section,
    label: 'Videos & Lessons',
    icon: Video,
  },
  {
    id: 'sessions' as Section,
    label: 'Sessions',
    icon: CalendarDays,
  },
  {
    id: 'resources' as Section,
    label: 'Resources',
    icon: FolderOpen,
  },
  {
    id: 'images' as Section,
    label: 'Images',
    icon: Images,
  },
];

const tables: Record<Section, string> = {
  overview: 'programs',
  videos: 'program_videos',
  sessions: 'program_sessions',
  resources: 'program_resources',
  images: 'program_images',
};

const panelClass =
  'bg-[#F4F1EA]/90 backdrop-blur-sm border-2 border-[#0A0A0A]';

const inputClass =
  'w-full p-3 bg-[#FFFFFE] border-2 border-[#0A0A0A] text-sm outline-none focus:border-[#00897B]';

const primaryButton =
  'inline-flex items-center justify-center gap-2 bg-[#00897B] text-white px-4 py-3 border-2 border-[#0A0A0A] font-bold text-xs shadow-[3px_3px_0px_#0A0A0A] disabled:opacity-50';

const secondaryButton =
  'inline-flex items-center justify-center gap-2 bg-[#F4F1EA] px-3 py-2 border-2 border-[#0A0A0A] font-bold text-xs disabled:opacity-50';

const fields: Record<Section, Field[]> = {
  overview: [
    {
      name: 'title',
      label: 'Programme Title',
      required: true,
      wide: true,
    },
    {
      name: 'slug',
      label: 'Programme URL Slug',
      required: true,
    },
    {
      name: 'category',
      label: 'Category',
      required: true,
    },
    {
      name: 'short_description',
      label: 'Short Description',
      type: 'textarea',
      required: true,
      wide: true,
    },
    {
      name: 'description',
      label: 'Full Description',
      type: 'textarea',
      required: true,
      wide: true,
    },
    {
      name: 'content',
      label: 'Additional Programme Content',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'objectives',
      label: 'Programme Objectives',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'location',
      label: 'Location',
      required: true,
    },
    {
      name: 'delivery_mode',
      label: 'Delivery Mode',
      type: 'select',
      options: ['online', 'physical', 'hybrid'],
    },
    {
      name: 'status',
      label: 'Programme Status',
      type: 'select',
      options: ['active', 'upcoming', 'completed'],
      required: true,
    },
    {
      name: 'people_reached',
      label: 'People Reached',
      type: 'number',
    },
    {
      name: 'hero_image',
      label: 'Cover Image URL',
      type: 'url',
      image: true,
      wide: true,
    },
    {
      name: 'hero_image_alt',
      label: 'Cover Image Alternative Text',
      wide: true,
    },
    {
      name: 'start_date',
      label: 'Start Date',
      type: 'date',
    },
    {
      name: 'end_date',
      label: 'End Date',
      type: 'date',
    },
    {
      name: 'impact_summary',
      label: 'Impact Summary',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'external_url',
      label: 'Main External Link',
      type: 'url',
    },
    {
      name: 'external_link_label',
      label: 'External Link Button Text',
    },
    {
      name: 'featured',
      label: 'Featured Programme',
      type: 'checkbox',
    },
    {
      name: 'is_published',
      label: 'Publish Programme',
      type: 'checkbox',
    },
  ],

  videos: [
    {
      name: 'title',
      label: 'Video / Lesson Title',
      required: true,
      wide: true,
    },
    {
      name: 'video_url',
      label: 'Video URL',
      type: 'url',
      required: true,
      wide: true,
    },
    {
      name: 'thumbnail_url',
      label: 'Video Cover Image URL',
      type: 'url',
      image: true,
      wide: true,
    },
    {
      name: 'description',
      label: 'Lesson Description',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'duration',
      label: 'Duration (e.g. 12:45)',
    },
    {
      name: 'sort_order',
      label: 'Display Order',
      type: 'number',
    },
    {
      name: 'transcript',
      label: 'Video Transcript',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'captions_url',
      label: 'Captions URL (.vtt for direct videos)',
      type: 'url',
      wide: true,
    },
    {
      name: 'is_published',
      label: 'Publish Video',
      type: 'checkbox',
    },
  ],

  sessions: [
    {
      name: 'title',
      label: 'Session Title',
      required: true,
      wide: true,
    },
    {
      name: 'description',
      label: 'Session Description',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'platform',
      label: 'Platform (Google Meet, Zoom, X Spaces, etc.)',
    },
    {
      name: 'status',
      label: 'Session Status',
      type: 'select',
      options: [
        'upcoming',
        'live',
        'completed',
        'cancelled',
      ],
    },
    {
      name: 'starts_at',
      label: 'Session Start Date & Time (WAT)',
      type: 'datetime-local',
    },
    {
      name: 'ends_at',
      label: 'Session End Date & Time (WAT)',
      type: 'datetime-local',
    },
    {
      name: 'meeting_url',
      label: 'Meeting Link',
      type: 'url',
      wide: true,
    },
    {
      name: 'registration_url',
      label: 'Registration Link',
      type: 'url',
      wide: true,
    },
    {
      name: 'recording_url',
      label: 'Session Recording Link',
      type: 'url',
      wide: true,
    },
    {
      name: 'image_url',
      label: 'Session Cover Image URL',
      type: 'url',
      image: true,
      wide: true,
    },
    {
      name: 'sort_order',
      label: 'Display Order',
      type: 'number',
    },
    {
      name: 'is_published',
      label: 'Publish Session',
      type: 'checkbox',
    },
  ],

  resources: [
    {
      name: 'title',
      label: 'Resource Title',
      required: true,
      wide: true,
    },
    {
      name: 'resource_url',
      label: 'Resource URL',
      type: 'url',
      required: true,
      wide: true,
    },
    {
      name: 'resource_type',
      label: 'Resource Type',
      type: 'select',
      options: [
        'link',
        'pdf',
        'document',
        'journal',
        'article',
        'presentation',
        'image',
        'audio',
        'worksheet',
        'other',
      ],
    },
    {
      name: 'file_size',
      label: 'File Size (Optional)',
    },
    {
      name: 'thumbnail_url',
      label: 'Resource Cover Image URL',
      type: 'url',
      image: true,
      wide: true,
    },
    {
      name: 'description',
      label: 'Resource Description',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'sort_order',
      label: 'Display Order',
      type: 'number',
    },
    {
      name: 'is_published',
      label: 'Publish Resource',
      type: 'checkbox',
    },
  ],

  images: [
    {
      name: 'image_url',
      label: 'Image URL',
      type: 'url',
      image: true,
      required: true,
      wide: true,
    },
    {
      name: 'alt_text',
      label: 'Alternative Text',
      wide: true,
    },
    {
      name: 'caption',
      label: 'Image Caption',
      type: 'textarea',
      wide: true,
    },
    {
      name: 'sort_order',
      label: 'Display Order',
      type: 'number',
    },
    {
      name: 'is_published',
      label: 'Publish Image',
      type: 'checkbox',
    },
  ],
};

// ==========================================
// HELPERS
// ==========================================

function makeSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function emptyForm(section: Section): FormValues {
  const result: FormValues = {};

  for (const field of fields[section]) {
    if (field.type === 'checkbox') {
      result[field.name] =
        field.name === 'is_published';
    } else if (field.type === 'number') {
      result[field.name] = '0';
    } else if (field.type === 'select') {
      result[field.name] =
        field.options?.[0] || '';
    } else {
      result[field.name] = '';
    }
  }

  if (section === 'overview') {
    result.delivery_mode = 'hybrid';
    result.status = 'active';
  }

  return result;
}

function toWatInput(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Date(
    date.getTime() + 60 * 60 * 1000
  )
    .toISOString()
    .slice(0, 16);
}

function rowToForm(
  section: Section,
  row: RowData
): FormValues {
  const result = emptyForm(section);

  for (const field of fields[section]) {
    const value = row[field.name];

    if (field.type === 'checkbox') {
      result[field.name] = Boolean(value);
    } else if (
      field.type === 'datetime-local' &&
      typeof value === 'string'
    ) {
      result[field.name] = toWatInput(value);
    } else if (
      value !== null &&
      value !== undefined
    ) {
      result[field.name] = String(value);
    }
  }

  return result;
}

function getErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error
  ) {
    return String(error.message);
  }

  return 'An unexpected error occurred.';
}

function getRecordTitle(record: RowData): string {
  return (
    record.title ||
    record.caption ||
    record.alt_text ||
    'Programme Photograph'
  );
}

function getNextOrder(records: RowData[]): string {
  return String(
    Math.max(
      0,
      ...records.map(record =>
        Number(record.sort_order || 0)
      )
    ) + 1
  );
}

// ==========================================
// IMAGE PREVIEW
// ==========================================

function ImagePreview({
  url,
  label = 'Image preview',
}: {
  url: string;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  const validUrl = safeUrl(url);

  if (!validUrl) return null;

  return (
    <div className="mt-3 max-w-xs">
      <p className="text-xs font-bold text-[#00897B] mb-2">
        {label}
      </p>

      <div className="border-2 border-[#0A0A0A] overflow-hidden bg-[#F4F1EA]">
        {failed ? (
          <div className="aspect-video flex flex-col items-center justify-center gap-2 p-4">
            <Images className="w-8 h-8 text-[#00897B]" />

            <p className="text-xs text-center text-[#C62828]">
              Unable to load image preview.
            </p>
          </div>
        ) : (
          <img
            src={validUrl}
            alt={label}
            onError={() => setFailed(true)}
            className="w-full aspect-video object-cover"
          />
        )}
      </div>
    </div>
  );
}

// ==========================================
// ADMIN PROGRAMMES PAGE
// ==========================================

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<RowData[]>([]);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [section, setSection] =
    useState<Section>('overview');

  const [records, setRecords] =
    useState<RowData[]>([]);

  const [form, setForm] = useState<FormValues>(
    emptyForm('overview')
  );

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const [contentLoading, setContentLoading] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');

  const [message, setMessage] = useState('');

  const [error, setError] = useState('');

  const selectedProgram = programs.find(
    program => program.id === selectedId
  );

  // ==========================================
  // FETCH PROGRAMMES
  // ==========================================

  const fetchPrograms = useCallback(async () => {
    const { data, error } = await supabase
      .from('programs')
      .select('*')
      .order('created_at', {
        ascending: false,
      });

    if (error) throw error;

    const result = (data || []) as RowData[];

    setPrograms(result);

    return result;
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        await fetchPrograms();
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [fetchPrograms]);

  // ==========================================
  // FETCH ASSOCIATED CONTENT
  // ==========================================

  useEffect(() => {
    let active = true;

    setRecords([]);

    if (!selectedId || section === 'overview') {
      setContentLoading(false);
      return;
    }

    async function loadContent() {
      setContentLoading(true);

      try {
        const { data, error } = await supabase
          .from(tables[section])
          .select('*')
          .eq('program_id', selectedId)
          .order('sort_order', {
            ascending: true,
          })
          .order('created_at', {
            ascending: true,
          });

        if (!active) return;

        if (error) throw error;

        const result = (data || []) as RowData[];

        setRecords(result);

        setForm(previous => ({
          ...previous,
          sort_order: getNextOrder(result),
        }));
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setContentLoading(false);
        }
      }
    }

    loadContent();

    return () => {
      active = false;
    };
  }, [selectedId, section]);

  // ==========================================
  // FORM MANAGEMENT
  // ==========================================

  function updateField(
    name: string,
    value: string | boolean
  ) {
    setForm(previous => {
      const next = {
        ...previous,
        [name]: value,
      };

      if (
        section === 'overview' &&
        name === 'title' &&
        !editingId
      ) {
        next.slug = makeSlug(String(value));
      }

      return next;
    });
  }

  function selectProgram(program: RowData) {
    setSelectedId(program.id);
    setSection('overview');
    setEditingId(program.id);
    setForm(rowToForm('overview', program));
    setRecords([]);
    setError('');
    setMessage('');
  }

  function newProgram() {
    setSelectedId(null);
    setSection('overview');
    setEditingId(null);
    setRecords([]);
    setForm(emptyForm('overview'));
    setError('');
    setMessage('');
  }

  function changeSection(next: Section) {
    if (next === section) return;

    setSection(next);
    setError('');
    setMessage('');

    if (next === 'overview' && selectedProgram) {
      setEditingId(selectedProgram.id);

      setForm(
        rowToForm('overview', selectedProgram)
      );
    } else {
      setEditingId(null);
      setForm(emptyForm(next));
    }
  }

  function editRecord(record: RowData) {
    setEditingId(record.id);
    setForm(rowToForm(section, record));
    setError('');
    setMessage('');

    document
      .getElementById('programme-editor')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  }

  function resetContentForm() {
    setEditingId(null);

    const next = emptyForm(section);

    if (section !== 'overview') {
      next.sort_order = getNextOrder(records);
    }

    setForm(next);
  }

  async function refreshContent(
    currentSection: Section,
    programId: string
  ): Promise<RowData[]> {
    const { data, error } = await supabase
      .from(tables[currentSection])
      .select('*')
      .eq('program_id', programId)
      .order('sort_order', {
        ascending: true,
      })
      .order('created_at', {
        ascending: true,
      });

    if (error) throw error;

    const result = (data || []) as RowData[];

    setRecords(result);

    return result;
  }

  // ==========================================
  // VALIDATE AND BUILD DATABASE PAYLOAD
  // ==========================================

  function buildPayload() {
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    for (const field of fields[section]) {
      const value = form[field.name];

      if (field.type === 'checkbox') {
        payload[field.name] = Boolean(value);
        continue;
      }

      const text = String(value ?? '').trim();

      if (field.required && !text) {
        throw new Error(
          `${field.label} is required.`
        );
      }

      if (field.type === 'number') {
        const number = Number(text || 0);

        if (
          !Number.isSafeInteger(number) ||
          number < 0 ||
          number > 2147483647
        ) {
          throw new Error(
            `${field.label} must be a valid non-negative whole number.`
          );
        }

        payload[field.name] = number;
      } else if (
        field.type === 'datetime-local'
      ) {
        if (!text) {
          payload[field.name] = null;
        } else {
          const date = new Date(
            `${text}:00+01:00`
          );

          if (Number.isNaN(date.getTime())) {
            throw new Error(
              `${field.label} is invalid.`
            );
          }

          payload[field.name] =
            date.toISOString();
        }
      } else if (field.type === 'url') {
        if (text && !safeUrl(text)) {
          throw new Error(
            `${field.label} must be a valid web URL.`
          );
        }

        payload[field.name] = text
          ? safeUrl(text)
          : null;
      } else {
        payload[field.name] = text || null;
      }
    }

    if (section === 'overview') {
      const slug = makeSlug(
        String(payload.slug || '')
      );

      if (!slug) {
        throw new Error(
          'Please provide a valid programme slug.'
        );
      }

      payload.slug = slug;

      const duplicateSlug = programs.some(
        program =>
          program.slug === slug &&
          program.id !== editingId
      );

      if (duplicateSlug) {
        throw new Error(
          'This programme slug is already in use.'
        );
      }

      if (
        payload.start_date &&
        payload.end_date &&
        String(payload.end_date) <
          String(payload.start_date)
      ) {
        throw new Error(
          'End date cannot precede the start date.'
        );
      }
    } else {
      if (!selectedId) {
        throw new Error(
          'Create or select a programme first.'
        );
      }

      payload.program_id = selectedId;

      if (
        section === 'sessions' &&
        payload.starts_at &&
        payload.ends_at &&
        String(payload.ends_at) <
          String(payload.starts_at)
      ) {
        throw new Error(
          'Session end time cannot precede its start time.'
        );
      }
    }

    return payload;
  }

  // ==========================================
  // CREATE AND UPDATE
  // ==========================================

  async function saveRecord(e: FormEvent) {
    e.preventDefault();

    if (saving || contentLoading) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const payload = buildPayload();

      const query = editingId
        ? supabase
            .from(tables[section])
            .update(payload)
            .eq('id', editingId)
        : supabase
            .from(tables[section])
            .insert(payload);

      const { data, error } = await query
        .select('*')
        .single();

      if (error) throw error;

      const savedRecord = data as RowData;

      if (section === 'overview') {
        await fetchPrograms();

        setSelectedId(savedRecord.id);
        setEditingId(savedRecord.id);

        setForm(
          rowToForm('overview', savedRecord)
        );
      } else if (selectedId) {
        const updatedRecords =
          await refreshContent(
            section,
            selectedId
          );

        setEditingId(null);

        setForm({
          ...emptyForm(section),
          sort_order:
            getNextOrder(updatedRecords),
        });
      }

      setMessage(
        section === 'overview'
          ? 'Programme saved successfully.'
          : 'Content saved successfully.'
      );
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // DELETE
  // ==========================================

  async function deleteRecord(
    record: RowData,
    targetSection: Section
  ) {
    if (saving) return;

    const confirmation =
      targetSection === 'overview'
        ? 'Delete this programme and all its associated videos, sessions, resources and images?'
        : 'Delete this content permanently?';

    if (!window.confirm(confirmation)) {
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const { error } = await supabase
        .from(tables[targetSection])
        .delete()
        .eq('id', record.id)
        .select('id')
        .single();

      if (error) throw error;

      if (targetSection === 'overview') {
        await fetchPrograms();

        if (selectedId === record.id) {
          newProgram();
        }
      } else if (selectedId) {
        const updatedRecords =
          await refreshContent(
            targetSection,
            selectedId
          );

        if (editingId === record.id) {
          setEditingId(null);

          setForm({
            ...emptyForm(targetSection),
            sort_order:
              getNextOrder(updatedRecords),
          });
        }
      }

      setMessage('Deleted successfully.');
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // PUBLISH AND HIDE
  // ==========================================

  async function toggleVisibility(
    record: RowData,
    targetSection: Section = section
  ) {
    if (saving) return;

    setSaving(true);
    setError('');
    setMessage('');

    const nextVisibility =
      !Boolean(record.is_published);

    try {
      const { error } = await supabase
        .from(tables[targetSection])
        .update({
          is_published: nextVisibility,
          updated_at: new Date().toISOString(),
        })
        .eq('id', record.id)
        .select('id')
        .single();

      if (error) throw error;

      if (targetSection === 'overview') {
        await fetchPrograms();
      } else if (selectedId) {
        await refreshContent(
          targetSection,
          selectedId
        );
      }

      if (
        editingId === record.id &&
        section === targetSection
      ) {
        setForm(previous => ({
          ...previous,
          is_published: nextVisibility,
        }));
      }

      setMessage(
        nextVisibility
          ? 'Published successfully.'
          : 'Content hidden successfully.'
      );
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const filteredPrograms = programs.filter(
    program =>
      `${program.title || ''} ${
        program.category || ''
      }`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const automaticThumbnail =
    section === 'videos'
      ? getVideoMedia(
          String(form.video_url || '')
        ).thumbnail
      : null;

  const currentSectionLabel =
    sections.find(item => item.id === section)
      ?.label || 'Content';

  const publishedCount = programs.filter(
    program => Boolean(program.is_published)
  ).length;

  const hiddenCount =
    programs.length - publishedCount;

  return (
    <main className="min-h-screen py-8 px-4 md:px-6 max-w-7xl mx-auto space-y-6 text-[#293241]">

      {/* ==========================================
          HEADER
      ========================================== */}

      <header
        className={`${panelClass} p-5 shadow-[5px_5px_0px_#0A0A0A]`}
      >
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#00897B] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-['Bricolage_Grotesque']">
              Foundation Programs
            </h1>

            <p className="text-sm mt-2">
              Manage programmes, learning materials,
              sessions and media.
            </p>
          </div>

          <button
            type="button"
            onClick={newProgram}
            disabled={saving}
            className={primaryButton}
          >
            <Plus className="w-4 h-4" />
            New Programme
          </button>
        </div>
      </header>

      {/* ==========================================
          SUMMARY
      ========================================== */}

      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: 'Total Programs',
            value: programs.length,
          },
          {
            label: 'Published',
            value: publishedCount,
          },
          {
            label: 'Hidden',
            value: hiddenCount,
          },
        ].map(item => (
          <div
            key={item.label}
            className={`${panelClass} p-3 md:p-4`}
          >
            <p className="text-2xl font-extrabold text-[#00897B]">
              {item.value}
            </p>

            <p className="text-[11px] md:text-xs font-bold mt-1">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* ==========================================
          STATUS MESSAGES
      ========================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border-2 border-[#C62828] bg-[#F4F1EA] p-4 text-[#C62828] text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />

          <p className="flex-1">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 border-2 border-[#00897B] bg-[#F4F1EA] p-4 text-[#00897B] text-sm"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />

          <p className="flex-1">
            {message}
          </p>

          <button
            type="button"
            onClick={() => setMessage('')}
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ==========================================
            PROGRAMME LIST
        ========================================== */}

        <aside className="lg:col-span-4 space-y-3">
          <div className={`${panelClass} p-4`}>
            <h2 className="text-lg font-bold font-['Bricolage_Grotesque'] mb-3">
              Your Programs
            </h2>

            <div className="relative">
              <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#00897B]" />

              <input
                value={search}
                onChange={e =>
                  setSearch(e.target.value)
                }
                placeholder="Search programmes..."
                aria-label="Search programmes"
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          {loading ? (
            <div
              className={`${panelClass} p-6 flex justify-center`}
            >
              <Loader2 className="w-6 h-6 animate-spin text-[#00897B]" />
            </div>
          ) : filteredPrograms.length === 0 ? (
            <div className={`${panelClass} p-5 text-sm`}>
              No programmes found.
            </div>
          ) : (
            filteredPrograms.map(program => (
              <article
                key={program.id}
                className={`${panelClass} ${
                  selectedId === program.id
                    ? 'border-[#00897B] shadow-[3px_3px_0px_#00897B]'
                    : ''
                }`}
              >
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    selectProgram(program)
                  }
                  className="w-full flex items-start gap-3 p-3 text-left"
                >
                  <div className="w-20 aspect-[4/3] shrink-0 bg-[#00897B]/10 border border-[#0A0A0A] overflow-hidden">
                    {safeUrl(program.hero_image) ? (
                      <img
                        src={safeUrl(
                          program.hero_image
                        )}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-[#00897B]" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm leading-snug">
                      {program.title ||
                        'Untitled Programme'}
                    </h3>

                    <p className="text-xs mt-1">
                      {program.category || ''}
                    </p>

                    <p
                      className={`text-[10px] uppercase font-bold mt-2 ${
                        Boolean(
                          program.is_published
                        )
                          ? 'text-[#00897B]'
                          : 'text-[#C62828]'
                      }`}
                    >
                      {program.is_published
                        ? 'Published'
                        : 'Hidden'}
                    </p>
                  </div>
                </button>

                <div className="border-t border-[#0A0A0A]/20 px-3 py-2 flex flex-wrap gap-3 justify-between items-center">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      selectProgram(program)
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#00897B]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Manage
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        toggleVisibility(
                          program,
                          'overview'
                        )
                      }
                      title={
                        program.is_published
                          ? 'Hide programme'
                          : 'Publish programme'
                      }
                      aria-label={
                        program.is_published
                          ? 'Hide programme'
                          : 'Publish programme'
                      }
                      className="text-[#00897B] p-1"
                    >
                      {program.is_published ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        deleteRecord(
                          program,
                          'overview'
                        )
                      }
                      aria-label={`Delete ${
                        program.title ||
                        'programme'
                      }`}
                      className="text-[#C62828] p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </aside>

        {/* ==========================================
            MANAGEMENT WORKSPACE
        ========================================== */}

        <section className="lg:col-span-8 space-y-5">
          <div className={`${panelClass} p-4`}>
            <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
              <div>
                <span className="text-xs uppercase font-bold tracking-wide text-[#00897B]">
                  Programme Management
                </span>

                <h2 className="text-xl font-bold font-['Bricolage_Grotesque'] mt-1">
                  {selectedProgram
                    ? selectedProgram.title ||
                      'Untitled Programme'
                    : 'Create New Programme'}
                </h2>
              </div>

              {Boolean(
                selectedProgram?.is_published
              ) &&
                selectedProgram?.slug && (
                  <Link
                    href={`/programs/${selectedProgram.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C62828]"
                  >
                    View Programme
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
              {sections.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={
                      saving ||
                      (!selectedId &&
                        item.id !== 'overview')
                    }
                    onClick={() =>
                      changeSection(item.id)
                    }
                    aria-pressed={
                      section === item.id
                    }
                    className={`inline-flex items-center gap-2 px-3 py-2 border-2 border-[#0A0A0A] font-bold text-xs disabled:opacity-35 ${
                      section === item.id
                        ? 'bg-[#00897B] text-white'
                        : 'bg-[#FFFFFE]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />

                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ==========================================
              PROGRAMME AND CONTENT FORM
          ========================================== */}

          <form
            id="programme-editor"
            onSubmit={saveRecord}
            className={`${panelClass} p-4 md:p-6 space-y-5 scroll-mt-24`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold font-['Bricolage_Grotesque']">
                {section === 'overview'
                  ? 'Programme Information'
                  : editingId
                    ? `Edit ${currentSectionLabel}`
                    : `Add ${currentSectionLabel}`}
              </h3>

              {section !== 'overview' &&
                editingId && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={resetContentForm}
                    className={secondaryButton}
                  >
                    <Plus className="w-4 h-4" />
                    New
                  </button>
                )}
            </div>

            <fieldset
              disabled={saving || contentLoading}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {fields[section].map(field => (
                <div
                  key={field.name}
                  className={
                    field.wide
                      ? 'md:col-span-2'
                      : ''
                  }
                >
                  {field.type === 'checkbox' ? (
                    <label className="flex items-center gap-3 text-sm font-bold cursor-pointer py-3">
                      <input
                        type="checkbox"
                        checked={Boolean(
                          form[field.name]
                        )}
                        onChange={e =>
                          updateField(
                            field.name,
                            e.target.checked
                          )
                        }
                        className="w-5 h-5 accent-[#00897B]"
                      />

                      {field.label}
                    </label>
                  ) : (
                    <>
                      <label
                        htmlFor={`field-${field.name}`}
                        className="block text-xs font-bold mb-2"
                      >
                        {field.label}

                        {field.required && (
                          <span className="text-[#C62828] ml-1">
                            *
                          </span>
                        )}
                      </label>

                      {field.type === 'textarea' ? (
                        <textarea
                          id={`field-${field.name}`}
                          value={String(
                            form[field.name] ?? ''
                          )}
                          onChange={e =>
                            updateField(
                              field.name,
                              e.target.value
                            )
                          }
                          required={field.required}
                          rows={4}
                          className={`${inputClass} resize-y`}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          id={`field-${field.name}`}
                          value={String(
                            form[field.name] ?? ''
                          )}
                          onChange={e =>
                            updateField(
                              field.name,
                              e.target.value
                            )
                          }
                          required={field.required}
                          className={inputClass}
                        >
                          {field.options?.map(
                            option => (
                              <option
                                key={option}
                                value={option}
                              >
                                {option.replace(
                                  /_/g,
                                  ' '
                                )}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <input
                          id={`field-${field.name}`}
                          type={field.type || 'text'}
                          value={String(
                            form[field.name] ?? ''
                          )}
                          onChange={e =>
                            updateField(
                              field.name,
                              e.target.value
                            )
                          }
                          required={field.required}
                          min={
                            field.type === 'number'
                              ? 0
                              : undefined
                          }
                          max={
                            field.type === 'number'
                              ? 2147483647
                              : undefined
                          }
                          step={
                            field.type === 'number'
                              ? 1
                              : undefined
                          }
                          className={inputClass}
                          placeholder={
                            field.type === 'url'
                              ? 'https://...'
                              : undefined
                          }
                        />
                      )}

                      {/* CUSTOM IMAGE PREVIEW */}

                      {field.image &&
                        Boolean(
                          safeUrl(
                            String(
                              form[field.name] || ''
                            )
                          )
                        ) && (
                          <ImagePreview
                            url={String(
                              form[field.name]
                            )}
                          />
                        )}

                      {/* AUTOMATIC YOUTUBE THUMBNAIL */}

                      {field.name ===
                        'thumbnail_url' &&
                        section === 'videos' &&
                        !form.thumbnail_url &&
                        automaticThumbnail && (
                          <ImagePreview
                            url={
                              automaticThumbnail
                            }
                            label="Automatic YouTube thumbnail"
                          />
                        )}

                      {/* VIDEO PLATFORM DETECTION */}

                      {field.name === 'video_url' &&
                        section === 'videos' &&
                        Boolean(
                          safeUrl(
                            String(
                              form.video_url || ''
                            )
                          )
                        ) && (
                          <div className="mt-2 text-xs font-semibold text-[#00897B]">
                            Detected platform:{' '}
                            {
                              getVideoMedia(
                                String(
                                  form.video_url
                                )
                              ).platform
                            }

                            {' · '}

                            {getVideoMedia(
                              String(
                                form.video_url
                              )
                            ).type === 'external'
                              ? 'External playback'
                              : 'Embedded playback supported'}
                          </div>
                        )}
                    </>
                  )}
                </div>
              ))}
            </fieldset>

            {section === 'videos' && (
              <p className="text-xs leading-relaxed">
                Add a YouTube, Vimeo, Facebook,
                Instagram, TikTok or direct video URL.
                A custom cover image is optional.
                Unsupported or restricted videos can
                be opened on their original platforms.
              </p>
            )}

            {section === 'sessions' && (
              <p className="text-xs leading-relaxed">
                All session dates and times are entered
                in West Africa Time (WAT). Only add
                meeting links intended for public
                participants.
              </p>
            )}

            {section === 'resources' && (
              <p className="text-xs leading-relaxed">
                Attach educational documents, PDF
                journals, presentations, articles,
                images or external learning resources
                using their public URLs.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#0A0A0A]/20">
              <button
                type="submit"
                disabled={
                  saving || contentLoading
                }
                className={primaryButton}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}

                {saving
                  ? 'Saving...'
                  : section === 'overview'
                    ? 'Save Programme'
                    : editingId
                      ? 'Update Content'
                      : 'Add Content'}
              </button>

              {section !== 'overview' &&
                editingId && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={resetContentForm}
                    className={secondaryButton}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
            </div>
          </form>

          {/* ==========================================
              ASSOCIATED CONTENT
          ========================================== */}

          {section !== 'overview' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold font-['Bricolage_Grotesque']">
                  Existing {currentSectionLabel}
                </h3>

                <span className="text-xs font-bold text-[#00897B] whitespace-nowrap">
                  {records.length} records
                </span>
              </div>

              {contentLoading ? (
                <div
                  className={`${panelClass} p-6 flex justify-center`}
                >
                  <Loader2 className="w-6 h-6 animate-spin text-[#00897B]" />
                </div>
              ) : records.length === 0 ? (
                <div
                  className={`${panelClass} p-5 text-sm`}
                >
                  No content added yet. Use the
                  form above to add content.
                </div>
              ) : (
                records.map(record => {
                  const thumbnail =
                    safeUrl(
                      record.thumbnail_url ||
                        record.image_url
                    ) ||
                    (section === 'videos'
                      ? getVideoMedia(
                          record.video_url || ''
                        ).thumbnail
                      : null);

                  const SectionIcon =
                    sections.find(
                      item => item.id === section
                    )?.icon || BookOpen;

                  return (
                    <article
                      key={record.id}
                      className={`${panelClass} p-3 md:p-4 ${
                        editingId === record.id
                          ? 'border-[#00897B]'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {thumbnail ? (
                          <img
                            src={thumbnail}
                            alt=""
                            loading="lazy"
                            className="w-20 md:w-28 aspect-video object-cover border border-[#0A0A0A]"
                          />
                        ) : (
                          <div className="w-20 md:w-28 aspect-video bg-[#00897B]/10 border border-[#0A0A0A] flex items-center justify-center shrink-0">
                            <SectionIcon className="w-6 h-6 text-[#00897B]" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm break-words">
                            {getRecordTitle(record)}
                          </h4>

                          {Boolean(
                            record.description
                          ) && (
                            <p className="text-xs mt-1 line-clamp-2">
                              {String(
                                record.description
                              )}
                            </p>
                          )}

                          {section === 'videos' &&
                            record.video_url && (
                              <p className="text-xs text-[#00897B] font-semibold mt-2">
                                {
                                  getVideoMedia(
                                    record.video_url
                                  ).platform
                                }
                              </p>
                            )}

                          <div className="flex flex-wrap gap-3 mt-2 text-[10px] font-bold uppercase">
                            <span>
                              Order:{' '}
                              {Number(
                                record.sort_order ||
                                  0
                              )}
                            </span>

                            <span
                              className={
                                Boolean(
                                  record.is_published
                                )
                                  ? 'text-[#00897B]'
                                  : 'text-[#C62828]'
                              }
                            >
                              {record.is_published
                                ? 'Published'
                                : 'Hidden'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#0A0A0A]/20">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            editRecord(record)
                          }
                          className={secondaryButton}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            toggleVisibility(record)
                          }
                          className={secondaryButton}
                        >
                          {record.is_published ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}

                          {record.is_published
                            ? 'Hide'
                            : 'Publish'}
                        </button>

                        {section === 'videos' &&
                          Boolean(
                            safeUrl(record.video_url)
                          ) && (
                            <a
                              href={safeUrl(
                                record.video_url
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={secondaryButton}
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              Open Video
                            </a>
                          )}

                        {section === 'resources' &&
                          Boolean(
                            safeUrl(
                              record.resource_url
                            )
                          ) && (
                            <a
                              href={safeUrl(
                                record.resource_url
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={secondaryButton}
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              Open Resource
                            </a>
                          )}

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            deleteRecord(
                              record,
                              section
                            )
                          }
                          className="inline-flex items-center gap-2 bg-[#C62828] text-white px-3 py-2 text-xs font-bold border-2 border-[#0A0A0A] disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
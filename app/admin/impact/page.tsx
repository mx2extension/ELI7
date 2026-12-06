'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  ImageIcon,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Target,
} from 'lucide-react';

interface ImpactMetric {
  id: string;
  metric_key: string;
  label: string;
  value: number | null;
  target_value: number | null;
  suffix: string;
  description: string | null;
  category: string;
  sort_order: number;
  is_visible: boolean;
  image_url: string | null;
  updated_at: string;
}

const categories = [
  { value: 'overview', label: 'General Impact' },
  { value: 'humanitarian', label: 'Humanitarian Action' },
  { value: 'menstrual_health', label: 'Menstrual Health' },
  { value: 'digital', label: 'Digital & Economic Empowerment' },
  { value: 'education', label: 'Education' },
  { value: 'health', label: 'Health & Wellbeing' },
  { value: 'disability_inclusion', label: 'Disability Inclusion' },
  { value: 'economic_empowerment', label: 'Economic Empowerment' },
  { value: 'community', label: 'Community Development' },
  { value: 'protection', label: 'Protection & Advocacy' },
  { value: 'environment', label: 'Environment & Sustainability' },
  { value: 'partnerships', label: 'Partnerships' },
  { value: 'other', label: 'Other Impact' },
];

const emptyForm = {
  label: '',
  metric_key: '',
  value: '',
  target_value: '',
  suffix: '',
  description: '',
  category: 'overview',
  sort_order: '0',
  is_visible: true,
  image_url: '',
};

const inputClass =
  'w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] px-3 py-2.5 text-sm text-[#293241] outline-none focus:border-[#00897B]';

const labelClass =
  'block text-xs font-bold text-[#293241] mb-1.5';

function createMetricKey(label: string) {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function formatNumber(value: number | null) {
  return value === null
    ? 'Not measured'
    : Number(value).toLocaleString('en-NG');
}

function isValidImageUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    );
  } catch {
    return false;
  }
}

function ImagePreview({
  src,
  className = 'h-36',
}: {
  src?: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      className={`${className} bg-[#DCE5E1] overflow-hidden flex items-center justify-center`}
    >
      {src && !failed && isValidImageUrl(src) ? (
        <img
          src={src}
          alt="Impact image preview"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-[#00897B] p-4 text-center">

          <ImageIcon className="w-8 h-8" />

          <span className="text-[11px] font-semibold">
            {failed
              ? 'Image could not be loaded'
              : 'Automatic illustration'}
          </span>

        </div>
      )}
    </div>
  );
}

export default function AdminImpactPage() {
  const [metrics, setMetrics] = useState<ImpactMetric[]>([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [busyId, setBusyId] =
    useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchMetrics = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('impact_metrics')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('label', { ascending: true });

      if (error) throw error;

      setMetrics(data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load impact records.'
      );

      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const updateForm = <
    K extends keyof typeof emptyForm
  >(
    key: K,
    value: (typeof emptyForm)[K]
  ) => {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startNewImpact = () => {
    const nextOrder =
      metrics.reduce(
        (maximum, metric) =>
          Math.max(maximum, metric.sort_order),
        0
      ) + 1;

    setForm({
      ...emptyForm,
      sort_order: String(nextOrder),
    });

    setEditingId(null);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const editMetric = (metric: ImpactMetric) => {
    setEditingId(metric.id);

    setForm({
      label: metric.label,
      metric_key: metric.metric_key,

      value:
        metric.value === null
          ? ''
          : String(metric.value),

      target_value:
        metric.target_value === null
          ? ''
          : String(metric.target_value),

      suffix: metric.suffix || '',
      description: metric.description || '',
      category: metric.category || 'other',
      sort_order: String(metric.sort_order),
      is_visible: metric.is_visible,
      image_url: metric.image_url || '',
    });

    setError('');
    setSuccess('');
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  /* =====================================
     CREATE OR UPDATE IMPACT
  ===================================== */

  const saveMetric = async (event: FormEvent) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const label = form.label.trim();

    const metricKey = editingId
      ? form.metric_key
      : createMetricKey(form.metric_key || label);

    if (!label || !metricKey) {
      setError('Please provide a valid impact title.');
      return;
    }

    if (
      metrics.some(
        metric =>
          metric.metric_key === metricKey &&
          metric.id !== editingId
      )
    ) {
      setError(
        'An impact record with this identifier already exists.'
      );

      return;
    }

    if (!isValidImageUrl(form.image_url)) {
      setError('Please enter a valid HTTP or HTTPS image URL.');
      return;
    }

    const value =
      form.value.trim() === ''
        ? null
        : Number(form.value);

    const targetValue =
      form.target_value.trim() === ''
        ? null
        : Number(form.target_value);

    const sortOrder = Number(form.sort_order || 0);

    if (
      value !== null &&
      (!Number.isSafeInteger(value) || value < 0)
    ) {
      setError('Impact value must be a non-negative whole number.');
      return;
    }

    if (
      targetValue !== null &&
      (!Number.isSafeInteger(targetValue) || targetValue <= 0)
    ) {
      setError('Target value must be a positive whole number.');
      return;
    }

    if (
      !Number.isInteger(sortOrder) ||
      sortOrder < 0 ||
      sortOrder > 2147483647
    ) {
      setError('Please enter a valid display order.');
      return;
    }

    setSaving(true);

    const payload = {
      metric_key: metricKey,
      label,
      value,
      target_value: targetValue,
      suffix: form.suffix.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || 'other',
      sort_order: sortOrder,
      is_visible: form.is_visible,
      image_url: form.image_url.trim() || null,
      updated_at: new Date().toISOString(),
    };

    try {
      const result = editingId
        ? await supabase
            .from('impact_metrics')
            .update(payload)
            .eq('id', editingId)
            .select('id')
            .single()
        : await supabase
            .from('impact_metrics')
            .insert([payload])
            .select('id')
            .single();

      if (result.error) {
        throw result.error;
      }

      setSuccess(
        editingId
          ? 'Impact record updated successfully.'
          : 'New impact record created successfully.'
      );

      resetForm();
      await fetchMetrics();

    } catch (err) {
      console.error(err);

      setError(
        typeof err === 'object' &&
        err !== null &&
        'message' in err
          ? String(err.message)
          : 'Unable to save the impact record.'
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================
     DELETE IMPACT
  ===================================== */

  const deleteMetric = async (metric: ImpactMetric) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${metric.label}"?`
    );

    if (!confirmed) return;

    setBusyId(metric.id);
    setError('');
    setSuccess('');

    try {
      const { error } = await supabase
        .from('impact_metrics')
        .delete()
        .eq('id', metric.id)
        .select('id')
        .single();

      if (error) throw error;

      if (editingId === metric.id) {
        resetForm();
      }

      setSuccess('Impact record deleted successfully.');

      await fetchMetrics();

    } catch (err) {
      console.error(err);

      setError(
        typeof err === 'object' &&
        err !== null &&
        'message' in err
          ? String(err.message)
          : 'Unable to delete the impact record.'
      );
    } finally {
      setBusyId(null);
    }
  };

  /* =====================================
     VISIBILITY
  ===================================== */

  const toggleVisibility = async (metric: ImpactMetric) => {
    setBusyId(metric.id);
    setError('');
    setSuccess('');

    try {
      const { error } = await supabase
        .from('impact_metrics')
        .update({
          is_visible: !metric.is_visible,
          updated_at: new Date().toISOString(),
        })
        .eq('id', metric.id)
        .select('id')
        .single();

      if (error) throw error;

      setSuccess(
        metric.is_visible
          ? 'Impact record hidden from the public page.'
          : 'Impact record published successfully.'
      );

      await fetchMetrics();

    } catch (err) {
      console.error(err);

      setError(
        typeof err === 'object' &&
        err !== null &&
        'message' in err
          ? String(err.message)
          : 'Unable to change record visibility.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const publishedCount = metrics.filter(
    metric => metric.is_visible
  ).length;

  return (
    <main className="min-h-screen bg-[#F4F1EA] p-4 md:p-8">

      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="space-y-2">

            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#00897B]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl md:text-3xl font-extrabold text-[#293241] font-['Bricolage_Grotesque']">
              Manage Impact
            </h1>

            <p className="text-sm text-[#293241]/80">
              Manage impact figures, programme targets,
              photographs and new initiatives.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <Link
              href="/impact"
              target="_blank"
              className="inline-flex items-center gap-2 bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-2.5 text-xs font-bold text-[#293241] shadow-[3px_3px_0px_#0A0A0A]"
            >
              View Public Page
              <ExternalLink className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={startNewImpact}
              disabled={saving || busyId !== null}
              className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] px-4 py-2.5 text-xs font-bold shadow-[3px_3px_0px_#0A0A0A] disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add New Impact
            </button>

          </div>

        </div>

        {/* SUMMARY */}

        <div className="grid grid-cols-3 gap-3">

          {[
            {
              label: 'Total Records',
              value: metrics.length,
              color: '#293241',
            },
            {
              label: 'Published',
              value: publishedCount,
              color: '#00897B',
            },
            {
              label: 'Hidden',
              value: metrics.length - publishedCount,
              color: '#C62828',
            },
          ].map(item => (
            <div
              key={item.label}
              className="bg-[#FFFFFE] border-2 border-[#0A0A0A] p-3 md:p-4"
            >

              <p
                className="text-2xl font-extrabold"
                style={{ color: item.color }}
              >
                {item.value}
              </p>

              <p className="text-[11px] md:text-xs font-semibold text-[#293241]">
                {item.label}
              </p>

            </div>
          ))}

        </div>

        {/* FEEDBACK */}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 bg-[#C62828]/5 border-2 border-[#C62828] text-[#C62828] p-3 text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 bg-[#00897B]/5 border-2 border-[#00897B] text-[#00897B] p-3 text-sm"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            {success}
          </div>
        )}

        {/* =================================
            CREATE / EDIT FORM
        ================================= */}

        {showForm && (
          <section className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A]">

            <div className="flex items-center justify-between gap-3 border-b-2 border-[#0A0A0A] p-4">

              <h2 className="text-lg font-extrabold text-[#293241]">
                {editingId
                  ? 'Edit Impact Record'
                  : 'Create New Impact'}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                aria-label="Close form"
                className="p-1.5 border border-[#0A0A0A]"
              >
                <X className="w-4 h-4" />
              </button>

            </div>

            <form
              onSubmit={saveMetric}
              className="p-4 md:p-5 space-y-5"
            >

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

                {/* RECORD INFORMATION */}

                <div className="lg:col-span-8 space-y-4">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div>

                      <label className={labelClass}>
                        Impact Title
                      </label>

                      <input
                        required
                        value={form.label}
                        onChange={event => {
                          const label = event.target.value;

                          setForm(previous => ({
                            ...previous,
                            label,
                            metric_key: editingId
                              ? previous.metric_key
                              : createMetricKey(label),
                          }));
                        }}
                        placeholder="e.g. Students Supported"
                        className={inputClass}
                      />

                    </div>

                    <div>

                      <label className={labelClass}>
                        Metric Identifier
                      </label>

                      <input
                        value={form.metric_key}
                        readOnly={Boolean(editingId)}
                        onChange={event =>
                          updateForm(
                            'metric_key',
                            createMetricKey(event.target.value)
                          )
                        }
                        placeholder="Automatically generated"
                        className={`${inputClass} ${
                          editingId ? 'opacity-60' : ''
                        }`}
                      />

                      <p className="text-[10px] text-[#293241]/70 mt-1">
                        Existing identifiers remain unchanged
                        to preserve their public layouts.
                      </p>

                    </div>

                  </div>

                  {/* VALUE AND TARGET */}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

                    <div>

                      <label className={labelClass}>
                        Current Value
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.value}
                        onChange={event =>
                          updateForm('value', event.target.value)
                        }
                        placeholder="200"
                        className={inputClass}
                      />

                    </div>

                    <div>

                      <label className={labelClass}>
                        Target Value
                      </label>

                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.target_value}
                        onChange={event =>
                          updateForm(
                            'target_value',
                            event.target.value
                          )
                        }
                        placeholder="Optional"
                        className={inputClass}
                      />

                    </div>

                    <div>

                      <label className={labelClass}>
                        Suffix
                      </label>

                      <input
                        value={form.suffix}
                        onChange={event =>
                          updateForm('suffix', event.target.value)
                        }
                        placeholder="+"
                        className={inputClass}
                      />

                    </div>

                    <div>

                      <label className={labelClass}>
                        Display Order
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.sort_order}
                        onChange={event =>
                          updateForm(
                            'sort_order',
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />

                    </div>

                  </div>

                  <p className="text-[11px] text-[#293241]/75">
                    Leave the current value empty if the
                    impact has not yet been quantified.
                    Leave the target empty if there is no
                    specific numerical target.
                  </p>

                  {/* CATEGORY */}

                  <div>

                    <label className={labelClass}>
                      Impact Category
                    </label>

                    <input
                      list="impact-categories"
                      required
                      value={form.category}
                      onChange={event =>
                        updateForm(
                          'category',
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />

                    <datalist id="impact-categories">
                      {categories.map(category => (
                        <option
                          key={category.value}
                          value={category.value}
                          label={category.label}
                        />
                      ))}
                    </datalist>

                    <p className="text-[11px] text-[#293241]/70 mt-1">
                      Select an existing category or enter a
                      new category identifier.
                    </p>

                  </div>

                  {/* DESCRIPTION */}

                  <div>

                    <label className={labelClass}>
                      Impact Description
                    </label>

                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={event =>
                        updateForm(
                          'description',
                          event.target.value
                        )
                      }
                      placeholder="Describe the initiative, people reached and documented impact..."
                      className={inputClass}
                    />

                  </div>

                </div>

                {/* IMAGE MANAGEMENT */}

                <div className="lg:col-span-4 space-y-3">

                  <label className={labelClass}>
                    Impact Photograph
                  </label>

                  <div className="border-2 border-[#0A0A0A]">

                    <ImagePreview
                      src={form.image_url}
                      className="h-44 md:h-48"
                    />

                  </div>

                  <input
                    type="url"
                    value={form.image_url}
                    onChange={event =>
                      updateForm(
                        'image_url',
                        event.target.value
                      )
                    }
                    placeholder="https://res.cloudinary.com/..."
                    className={inputClass}
                  />

                  <p className="text-[11px] leading-relaxed text-[#293241]/75">
                    Paste your Cloudinary image URL or
                    another public image URL. If left empty,
                    the public page uses its default photograph
                    or an appropriate coded illustration.
                  </p>

                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() =>
                        updateForm('image_url', '')
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C62828]"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove Image
                    </button>
                  )}

                </div>

              </div>

              {/* PUBLISH CONTROL */}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#293241]/20 pt-4">

                <label className="flex items-center gap-2 cursor-pointer">

                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={event =>
                      updateForm(
                        'is_visible',
                        event.target.checked
                      )
                    }
                    className="w-4 h-4 accent-[#00897B]"
                  />

                  <span className="text-xs font-bold text-[#293241]">
                    Display on public Impact page
                  </span>

                </label>

                <div className="flex items-center gap-3">

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="border-2 border-[#0A0A0A] px-4 py-2.5 text-xs font-bold text-[#293241]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-4 py-2.5 text-xs font-bold disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}

                    {saving
                      ? 'Saving...'
                      : editingId
                        ? 'Save Changes'
                        : 'Create Impact'}
                  </button>

                </div>

              </div>

            </form>

          </section>
        )}

        {/* =================================
            EXISTING IMPACT RECORDS
        ================================= */}

        <section className="space-y-4">

          <div className="flex items-center justify-between gap-3">

            <h2 className="text-lg font-extrabold text-[#293241]">
              Impact Records
            </h2>

            <span className="text-xs font-semibold text-[#293241]/70">
              {metrics.length} records
            </span>

          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-10 text-sm text-[#00897B]">

              <Loader2 className="w-5 h-5 animate-spin" />
              Loading impact records...

            </div>
          ) : metrics.length === 0 ? (
            <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] p-8 text-center space-y-3">

              <Target className="w-8 h-8 mx-auto text-[#00897B]" />

              <p className="text-sm font-bold text-[#293241]">
                No impact records found.
              </p>

              <button
                type="button"
                onClick={startNewImpact}
                className="text-xs font-bold text-[#00897B] underline"
              >
                Create your first impact record
              </button>

            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

              {metrics.map(metric => (

                <article
                  key={metric.id}
                  className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex flex-col overflow-hidden"
                >

                  <div className="relative border-b-2 border-[#0A0A0A]">

                    <ImagePreview
                      src={metric.image_url}
                      className="h-32"
                    />

                    <span
                      className={`absolute top-2 right-2 px-2 py-1 text-[10px] font-bold border border-[#0A0A0A] ${
                        metric.is_visible
                          ? 'bg-[#00897B] text-white'
                          : 'bg-[#F4F1EA] text-[#293241]'
                      }`}
                    >
                      {metric.is_visible
                        ? 'Published'
                        : 'Hidden'}
                    </span>

                  </div>

                  <div className="p-4 space-y-3 flex-1">

                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#00897B]">
                      {metric.category.replace(/[_-]/g, ' ')}
                    </p>

                    <p className={`font-extrabold text-[#C62828] ${
                      metric.value === null
                        ? 'text-base'
                        : 'text-2xl'
                    }`}>

                      {formatNumber(metric.value)}

                      {metric.value !== null
                        ? metric.suffix
                        : ''}

                    </p>

                    <h3 className="text-sm font-bold text-[#293241]">
                      {metric.label}
                    </h3>

                    {metric.target_value !== null && (
                      <div className="text-xs font-semibold text-[#00897B]">
                        Target: {formatNumber(metric.target_value)}
                      </div>
                    )}

                    {metric.description && (
                      <p className="text-xs leading-relaxed text-[#293241]/80">
                        {metric.description}
                      </p>
                    )}

                    <p className="text-[10px] text-[#293241]/60 break-all">
                      {metric.metric_key}
                    </p>

                  </div>

                  {/* RECORD ACTIONS */}

                  <div className="border-t border-[#0A0A0A] p-3 flex items-center justify-between gap-2">

                    <button
                      type="button"
                      onClick={() => editMetric(metric)}
                      disabled={saving || busyId !== null}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00897B] disabled:opacity-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    <div className="flex items-center gap-3">

                      <button
                        type="button"
                        onClick={() => toggleVisibility(metric)}
                        disabled={busyId !== null || saving}
                        aria-label={
                          metric.is_visible
                            ? 'Hide impact'
                            : 'Publish impact'
                        }
                        title={
                          metric.is_visible
                            ? 'Hide impact'
                            : 'Publish impact'
                        }
                        className="text-[#293241] disabled:opacity-50"
                      >
                        {busyId === metric.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : metric.is_visible ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMetric(metric)}
                        disabled={busyId !== null || saving}
                        aria-label={`Delete ${metric.label}`}
                        title="Delete impact"
                        className="text-[#C62828] disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

      </div>

    </main>
  );
}
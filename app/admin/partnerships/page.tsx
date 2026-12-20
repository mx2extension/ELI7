
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import {
  Handshake,
  Mail,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

interface Partnership {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export default function AdminPartnershipsPage() {
  const [partnerships, setPartnerships] = useState<Partnership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPartnerships();
  }, []);

  async function fetchPartnerships() {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPartnerships(data || []);
    } catch (err) {
      console.error(err);
      setError('Unable to retrieve partnership inquiries.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#293241] font-['Bricolage_Grotesque'] flex items-center gap-3">
            <Handshake className="w-8 h-8 text-[#00897B]" />
            Partnership Inquiries
          </h1>

          <p className="text-sm text-[#293241]/70 mt-2">
            Manage partnership requests submitted to ELI7 Foundation.
          </p>
        </div>

        <button
          onClick={fetchPartnerships}
          disabled={loading}
          className="flex items-center gap-2 bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-2 font-bold text-sm shadow-[3px_3px_0px_#0A0A0A] disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* TOTAL INQUIRIES */}
      <div className="bg-[#00897B] text-white border-2 border-[#0A0A0A] p-6 shadow-[6px_6px_0px_#0A0A0A]">
        <p className="text-xs font-bold uppercase tracking-wider">
          Total Partnership Inquiries
        </p>
        <h2 className="text-4xl font-extrabold mt-2">
          {partnerships.length}
        </h2>
      </div>

      {/* INQUIRIES */}
      <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] p-6 shadow-[8px_8px_0px_#0A0A0A]">

        {loading ? (
          <div className="flex justify-center items-center gap-3 py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#00897B]" />
            <span>Loading partnership inquiries...</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 text-[#C62828] py-8">
            <AlertCircle className="w-5 h-5" />
            <p>{error}</p>
          </div>
        ) : partnerships.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Handshake className="w-12 h-12 mx-auto text-[#293241]/30" />
            <h3 className="font-bold text-lg">
              No Partnership Inquiries Yet
            </h3>
            <p className="text-sm text-gray-500">
              New partnership submissions will appear here.
            </p>
          </div>
        ) : (
          partnerships.map((item) => (
            <div
              key={item.id}
              className="border-b-2 border-[#0A0A0A] py-6 last:border-0 space-y-4"
            >
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div className="space-y-1">
                  <span className="inline-block bg-[#00897B] text-white text-xs font-bold uppercase px-2 py-1">
                    Partnership Inquiry
                  </span>

                  <h3 className="text-xl font-extrabold text-[#293241]">
                    {item.subject}
                  </h3>

                  <p className="font-bold">
                    {item.name}
                  </p>

                  <p className="text-sm text-[#C62828] break-all">
                    {item.email}
                  </p>
                </div>

                <span className="text-xs text-gray-500">
                  {new Date(item.created_at).toLocaleString('en-NG')}
                </span>
              </div>

              <div className="bg-[#F4F1EA] border border-[#0A0A0A] p-4">
                <p className="text-sm text-[#293241] whitespace-pre-wrap break-words leading-relaxed">
                  {item.message}
                </p>
              </div>

              <a
                href={`mailto:${item.email}?subject=${encodeURIComponent(
                  `Re: ${item.subject}`
                )}`}
                className="inline-flex items-center gap-2 bg-[#293241] text-white border-2 border-[#0A0A0A] px-4 py-2 text-xs font-bold uppercase shadow-[3px_3px_0px_#0A0A0A] hover:bg-[#00897B] transition-colors"
              >
                <Mail className="w-4 h-4" />
                Reply via Email
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

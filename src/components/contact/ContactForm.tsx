'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email: email.trim() || undefined,
          message,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string }
        | null;

      if (!response.ok || result?.success !== true) {
        setErrorMsg(result?.message || 'Unable to dispatch message right now. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg('Network error while dispatching message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Engineering Support Badge */}
      <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 border border-[#3B82F6]/25 text-[#3B82F6] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Direct Engineering Support Portal
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Messages route privately to our core maintainers without exposing personal email addresses
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-secondary)] shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B]" /> &lt; 24h Reply
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B981]/10 border border-[#10B981]/25 text-[#10B981]">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% Private
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        {submitted ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Message Dispatched</h2>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
              Thank you for reaching out. Your message has been securely forwarded to the SnapTools engineering team.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="text-xs font-medium text-[#3B82F6] hover:underline cursor-pointer"
              >
                Send another message &rarr;
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Email Address (for reply)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Message / Feedback / Missing Tool Request
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe a missing utility, regional preset, or bug report..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white font-medium text-xs inline-flex items-center gap-2 transition cursor-pointer"
            >
              {submitting ? (
                <span>Sending Securely...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message to Team</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

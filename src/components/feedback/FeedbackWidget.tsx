'use client';

import React, { useState } from 'react';
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Send,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

interface FeedbackWidgetProps {
  toolName?: string;
  toolSlug?: string;
}

export default function FeedbackWidget({
  toolName = 'SnapTools Platform',
  toolSlug = 'general',
}: FeedbackWidgetProps) {
  const [rating, setRating] = useState<'helpful' | 'unhelpful' | 'idea' | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          toolName,
          toolSlug,
          experience: rating || 'Not specified',
          message: feedbackText,
          senderEmail: userEmail.trim() || undefined,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string }
        | null;

      if (!response.ok || result?.success !== true) {
        setErrorMsg(result?.message || 'Unable to send feedback right now. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg('Network error while sending feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="User Feedback"
      className="p-6 md:p-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
    >
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <MessageSquare className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>Developer Feedback</span>
          </div>
          <h2 className="text-base md:text-lg font-semibold text-[var(--text-primary)]">
            Help Us Improve {toolName}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Report an edge case, suggest a preset, or request a missing utility directly from maintainers.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Feedback Delivered
            </h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
              Thank you for sending feedback for <strong className="text-[var(--text-primary)]">{toolName}</strong>. We review every report cleanly without collecting personal files.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFeedbackText('');
                  setRating(null);
                }}
                className="text-xs font-medium text-[#3B82F6] hover:underline cursor-pointer"
              >
                Submit another suggestion &rarr;
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setRating('helpful')}
                className={`h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                  rating === 'helpful'
                    ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#10B981]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Works Great</span>
              </button>

              <button
                type="button"
                onClick={() => setRating('unhelpful')}
                className={`h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                  rating === 'unhelpful'
                    ? 'bg-[#F43F5E]/10 border-[#F43F5E]/40 text-[#F43F5E]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>Bug / Issue</span>
              </button>

              <button
                type="button"
                onClick={() => setRating('idea')}
                className={`h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                  rating === 'idea'
                    ? 'bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#F59E0B]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Feature Idea</span>
              </button>
            </div>

            <textarea
              required
              rows={3}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="What can we improve or add next? (e.g. target formats, regional presets, shortcut keys)..."
              className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden focus:border-[var(--border-focus)]"
            />

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="Your email (optional, for follow-up)"
                className="w-full sm:w-2/3 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden focus:border-[var(--border-focus)]"
              />

              <button
                type="submit"
                disabled={submitting || !feedbackText.trim()}
                className="w-full sm:w-1/3 h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white font-medium text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {submitting ? (
                  <span>Sending...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Feedback</span>
                  </>
                )}
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-lg bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E]"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] pt-1">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                Private feedback relay
              </span>
              <span>0 File Data Included</span>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

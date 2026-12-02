import { NextResponse } from 'next/server';
import { dispatchFeedbackEmail, sanitizeField } from '@/lib/feedbackRelay';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request payload.' }, { status: 400 });
  }

  const toolName = sanitizeField(body.toolName, 160) || 'SnapTools Platform';
  const toolSlug = sanitizeField(body.toolSlug, 160) || 'general';
  const experience = sanitizeField(body.experience, 60) || 'General';
  const message = sanitizeField(body.message, 4000);

  if (!message) {
    return NextResponse.json({ success: false, message: 'Feedback message is required.' }, { status: 400 });
  }

  try {
    const result = await dispatchFeedbackEmail({
      request,
      subjectPrefix: `[SnapTools Feedback] - ${toolName} (${experience})`,
      rawSenderEmail: body.senderEmail,
      pageUrl: body.pageUrl,
      fields: {
        tool: toolName,
        slug: toolSlug,
        rating: experience,
        feedback: message,
      },
    });

    return NextResponse.json(
      {
        success: result.ok,
        needsActivation: result.needsActivation || false,
        message: result.message,
      },
      { status: result.status },
    );
  } catch (error) {
    console.error('Feedback API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send feedback. Please try again.' },
      { status: 500 },
    );
  }
}

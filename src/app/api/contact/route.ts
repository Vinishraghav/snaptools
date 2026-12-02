import { NextResponse } from 'next/server';
import { dispatchFeedbackEmail, sanitizeField } from '@/lib/feedbackRelay';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request payload.' }, { status: 400 });
  }

  const name = sanitizeField(body.name, 120) || 'Anonymous User';
  const message = sanitizeField(body.message, 4000);

  if (!message) {
    return NextResponse.json({ success: false, message: 'Message cannot be empty.' }, { status: 400 });
  }

  try {
    const result = await dispatchFeedbackEmail({
      request,
      subjectPrefix: `[SnapTools Contact] - ${name}`,
      rawSenderEmail: body.email,
      pageUrl: body.pageUrl,
      fields: {
        name,
        message,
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
    console.error('Contact API error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to dispatch message. Please try again.' },
      { status: 500 },
    );
  }
}

import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { sendDeadlineAlert } from '@/lib/email';
import { format, differenceInDays } from 'date-fns';

// Verify cron secret to prevent unauthorized access
function verifyCronSecret(request: Request): boolean {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.warn('CRON_SECRET not set, skipping auth check in development');
    return process.env.NODE_ENV === 'development';
  }

  return authHeader === `Bearer ${cronSecret}`;
}

export async function POST(request: Request) {
  // Verify the request is from our cron job
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = await createServiceClient();
    const today = new Date();

    // Get all upcoming deadlines that haven't been completed
    // and where alerts haven't been sent yet
    const { data: deadlines, error: deadlinesError } = await supabase
      .from('deadlines')
      .select(
        `
        id,
        title,
        due_date,
        alert_7_day_sent,
        alert_3_day_sent,
        alert_1_day_sent,
        companies (
          id,
          company_name,
          profiles (
            id,
            email
          )
        ),
        regulations (
          name,
          short_name
        )
      `
      )
      .eq('is_completed', false)
      .gte('due_date', format(today, 'yyyy-MM-dd'));

    if (deadlinesError) {
      console.error('Failed to fetch deadlines:', deadlinesError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch deadlines' },
        { status: 500 }
      );
    }

    const alertsSent: string[] = [];
    const errors: string[] = [];

    for (const deadline of deadlines || []) {
      const dueDate = new Date(deadline.due_date);
      const daysRemaining = differenceInDays(dueDate, today);

      const company = deadline.companies as any;
      const profile = company?.profiles;
      const regulation = deadline.regulations as any;

      if (!profile?.email || !company) continue;

      // Determine which alert to send
      let shouldSendAlert = false;
      let alertType: '7_day' | '3_day' | '1_day' | null = null;

      if (daysRemaining <= 1 && !deadline.alert_1_day_sent) {
        shouldSendAlert = true;
        alertType = '1_day';
      } else if (daysRemaining <= 3 && daysRemaining > 1 && !deadline.alert_3_day_sent) {
        shouldSendAlert = true;
        alertType = '3_day';
      } else if (daysRemaining <= 7 && daysRemaining > 3 && !deadline.alert_7_day_sent) {
        shouldSendAlert = true;
        alertType = '7_day';
      }

      if (shouldSendAlert && alertType) {
        try {
          await sendDeadlineAlert({
            to: profile.email,
            companyName: company.company_name,
            deadlineTitle: deadline.title,
            dueDate: format(dueDate, 'dd MMMM yyyy'),
            daysRemaining,
            regulationName: regulation?.name || regulation?.short_name || 'Compliance',
          });

          // Update the alert sent flag
          const updateField =
            alertType === '7_day'
              ? 'alert_7_day_sent'
              : alertType === '3_day'
              ? 'alert_3_day_sent'
              : 'alert_1_day_sent';

          await supabase
            .from('deadlines')
            .update({ [updateField]: true })
            .eq('id', deadline.id);

          alertsSent.push(`${deadline.title} (${alertType})`);
        } catch (error) {
          console.error(`Failed to send alert for deadline ${deadline.id}:`, error);
          errors.push(`Failed: ${deadline.title}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        alertsSent: alertsSent.length,
        alerts: alertsSent,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Deadline alerts cron error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Also support GET for easier testing
export async function GET(request: Request) {
  return POST(request);
}

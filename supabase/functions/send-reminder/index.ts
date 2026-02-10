// Supabase Edge Function: send-reminder
// Designed to be invoked via a cron job (e.g., every 5 minutes).
// Checks for upcoming events and sends push reminders.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (_req: Request) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const now = new Date();
    let sentCount = 0;

    // Look for events starting in the next 60 minutes
    const windowEnd = new Date(now.getTime() + 60 * 60 * 1000);

    const { data: events, error: eventsError } = await supabase
      .from('fc_events')
      .select('*')
      .gte('start_time', now.toISOString())
      .lte('start_time', windowEnd.toISOString());

    if (eventsError || !events?.length) {
      return new Response(
        JSON.stringify({ message: 'No upcoming events', sent: 0 }),
        { status: 200 }
      );
    }

    // Get all users with push tokens
    const { data: users } = await supabase
      .from('fc_users')
      .select('id, name, expo_push_token')
      .not('expo_push_token', 'is', null);

    if (!users?.length) {
      return new Response(
        JSON.stringify({ message: 'No users with push tokens', sent: 0 }),
        { status: 200 }
      );
    }

    for (const event of events) {
      const eventStart = new Date(event.start_time);
      const reminderMinutes: number[] = event.reminder_minutes ?? [30];

      for (const minutes of reminderMinutes) {
        const reminderTime = new Date(
          eventStart.getTime() - minutes * 60 * 1000
        );

        // Only send if reminder time is within +-3 minutes of now
        const diff = Math.abs(reminderTime.getTime() - now.getTime());
        if (diff > 3 * 60 * 1000) continue;

        // Check if we already sent this reminder
        const { data: existing } = await supabase
          .from('fc_notification_log')
          .select('id')
          .eq('event_id', event.id)
          .eq('type', `reminder_${minutes}`)
          .limit(1);

        if (existing && existing.length > 0) continue;

        const eventTime = eventStart.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        });

        // Send to all users
        for (const user of users) {
          if (!user.expo_push_token) continue;

          await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: user.expo_push_token,
              title: `Coming up: ${event.title}`,
              body:
                minutes === 0
                  ? `Starting now at ${eventTime}`
                  : `In ${minutes} minutes at ${eventTime}`,
              data: { eventId: event.id },
              sound: 'default',
            }),
          });

          // Log
          await supabase.from('fc_notification_log').insert({
            event_id: event.id,
            user_id: user.id,
            scheduled_for: reminderTime.toISOString(),
            sent_at: new Date().toISOString(),
            type: `reminder_${minutes}`,
          });

          sentCount++;
        }
      }
    }

    return new Response(
      JSON.stringify({
        message: `Processed ${events.length} events, sent ${sentCount} reminders`,
        sent: sentCount,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error('Error in send-reminder:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
    });
  }
});

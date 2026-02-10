// Supabase Edge Function: send-event-notification
// Triggered when a new event is created or updated.
// Sends a push notification to the OTHER user.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface EventPayload {
  type: 'INSERT' | 'UPDATE';
  record: {
    id: string;
    title: string;
    start_time: string;
    created_by: string;
  };
}

serve(async (req: Request) => {
  try {
    const payload: EventPayload = await req.json();
    const { record, type } = payload;

    if (!record?.created_by || !record?.title) {
      return new Response(JSON.stringify({ message: 'Missing event data' }), {
        status: 400,
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get all users except the one who created/updated the event
    const { data: users, error: usersError } = await supabase
      .from('fc_users')
      .select('id, name, expo_push_token')
      .neq('id', record.created_by);

    if (usersError || !users?.length) {
      return new Response(
        JSON.stringify({ message: 'No users to notify' }),
        { status: 200 }
      );
    }

    // Get creator name
    const { data: creator } = await supabase
      .from('fc_users')
      .select('name')
      .eq('id', record.created_by)
      .single();

    const creatorName = creator?.name ?? 'Someone';
    const action = type === 'INSERT' ? 'added' : 'updated';
    const eventDate = new Date(record.start_time).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    // Send push to each recipient
    const pushPromises = users
      .filter((u: any) => u.expo_push_token)
      .map((u: any) =>
        fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: u.expo_push_token,
            title: `${creatorName} ${action} an event`,
            body: `${record.title} — ${eventDate}`,
            data: { eventId: record.id },
            sound: 'default',
          }),
        })
      );

    await Promise.all(pushPromises);

    // Log the notification
    for (const u of users) {
      await supabase.from('fc_notification_log').insert({
        event_id: record.id,
        user_id: u.id,
        scheduled_for: new Date().toISOString(),
        sent_at: new Date().toISOString(),
        type: 'event_change',
      });
    }

    return new Response(
      JSON.stringify({ message: `Notified ${users.length} user(s)` }),
      { status: 200 }
    );
  } catch (err) {
    console.error('Error in send-event-notification:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
    });
  }
});

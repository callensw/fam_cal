-- Family Calendar Schema Migration
-- Run this against your existing Supabase instance.
-- All tables are prefixed with fc_ to avoid conflicts.

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE fc_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO fc_categories (name, color, icon, sort_order) VALUES
  ('Baby',       '#B8A9D0', 'baby-bottle',  1),
  ('Work',       '#2A9D8F', 'briefcase',    2),
  ('Date Night', '#E07A7A', 'wine',         3),
  ('House',      '#8FAE7E', 'house',        4),
  ('Bills',      '#D4A843', 'dollar-sign',  5),
  ('Family',     '#9B72CF', 'people',       6);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE fc_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  expo_push_token TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- EVENTS
-- ============================================================
CREATE TABLE fc_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  all_day BOOLEAN NOT NULL DEFAULT FALSE,
  category_id UUID REFERENCES fc_categories(id),
  created_by UUID REFERENCES fc_users(id),
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  recurrence_rule JSONB,
  reminder_minutes INTEGER[] DEFAULT '{30}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fc_events_start ON fc_events(start_time);
CREATE INDEX idx_fc_events_created_by ON fc_events(created_by);

-- ============================================================
-- GROCERY ITEMS
-- ============================================================
CREATE TABLE fc_grocery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  checked BOOLEAN NOT NULL DEFAULT FALSE,
  added_by UUID REFERENCES fc_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  checked_at TIMESTAMPTZ
);

-- ============================================================
-- TODOS
-- ============================================================
CREATE TABLE fc_todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  due_date DATE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  assigned_to UUID REFERENCES fc_users(id),
  created_by UUID REFERENCES fc_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATION LOG
-- ============================================================
CREATE TABLE fc_notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES fc_events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES fc_users(id),
  scheduled_for TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ,
  type TEXT NOT NULL DEFAULT 'reminder'
);

CREATE INDEX idx_fc_notification_log_scheduled ON fc_notification_log(scheduled_for)
  WHERE sent_at IS NULL;

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION fc_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_fc_events_updated_at
  BEFORE UPDATE ON fc_events
  FOR EACH ROW EXECUTE FUNCTION fc_set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE fc_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE fc_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE fc_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE fc_grocery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE fc_todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fc_notification_log ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can do everything (private app, just 2 users)
CREATE POLICY "Authenticated full access" ON fc_users
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access" ON fc_events
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access" ON fc_categories
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access" ON fc_grocery_items
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access" ON fc_todos
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated full access" ON fc_notification_log
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- REALTIME
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE fc_events;
ALTER PUBLICATION supabase_realtime ADD TABLE fc_grocery_items;
ALTER PUBLICATION supabase_realtime ADD TABLE fc_todos;

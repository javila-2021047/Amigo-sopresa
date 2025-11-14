-- Create events table (each secret friend event)
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Amigo Secreto',
  admin_password TEXT NOT NULL DEFAULT 'admin123',
  general_password TEXT,
  draw_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  personal_password TEXT,
  assigned_to UUID REFERENCES participants(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create gifts table (3 gifts per participant)
CREATE TABLE IF NOT EXISTS gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  gift_name TEXT NOT NULL,
  image_url TEXT,
  gift_order INTEGER NOT NULL CHECK (gift_order BETWEEN 1 AND 3),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_participants_event ON participants(event_id);
CREATE INDEX IF NOT EXISTS idx_gifts_participant ON gifts(participant_id);

-- Insert default event
INSERT INTO events (name, admin_password) 
VALUES ('Amigo Secreto 2024', 'admin123')
ON CONFLICT DO NOTHING;

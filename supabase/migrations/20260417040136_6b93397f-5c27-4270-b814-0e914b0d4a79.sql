-- =======================
-- Enums
-- =======================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- =======================
-- Timestamp helper
-- =======================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =======================
-- Profiles
-- =======================
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =======================
-- User roles
-- =======================
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to safely check roles in RLS policies
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =======================
-- Auto-create profile + default role on signup
-- =======================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'phone', '')
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =======================
-- Events
-- =======================
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT NOT NULL,
  location TEXT NOT NULL,
  city TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  description TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  sold INTEGER NOT NULL DEFAULT 0 CHECK (sold >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_events_event_date ON public.events(event_date);
CREATE INDEX idx_events_category ON public.events(category);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events are viewable by everyone"
  ON public.events FOR SELECT USING (true);

CREATE POLICY "Admins can insert events"
  ON public.events FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update events"
  ON public.events FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete events"
  ON public.events FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =======================
-- Bookings
-- =======================
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  tickets INTEGER NOT NULL CHECK (tickets > 0 AND tickets <= 10),
  total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX idx_bookings_event_id ON public.bookings(event_id);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create their own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- =======================
-- Atomic booking function (checks availability and increments sold)
-- =======================
CREATE OR REPLACE FUNCTION public.book_event(
  _event_id UUID,
  _guest_name TEXT,
  _guest_email TEXT,
  _guest_phone TEXT,
  _tickets INTEGER
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id UUID := auth.uid();
  _event RECORD;
  _booking_id UUID;
  _total NUMERIC(10, 2);
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _tickets < 1 OR _tickets > 10 THEN
    RAISE EXCEPTION 'Invalid ticket count';
  END IF;

  -- Lock the event row to avoid overselling
  SELECT * INTO _event FROM public.events WHERE id = _event_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Event not found';
  END IF;

  IF (_event.capacity - _event.sold) < _tickets THEN
    RAISE EXCEPTION 'Not enough tickets available';
  END IF;

  _total := _event.price * _tickets;

  INSERT INTO public.bookings (
    user_id, event_id, guest_name, guest_email, guest_phone, tickets, total
  ) VALUES (
    _user_id, _event_id, _guest_name, _guest_email, _guest_phone, _tickets, _total
  )
  RETURNING id INTO _booking_id;

  UPDATE public.events SET sold = sold + _tickets WHERE id = _event_id;

  RETURN _booking_id;
END;
$$;

-- =======================
-- Seed initial events
-- =======================
INSERT INTO public.events (slug, title, category, event_date, event_time, location, city, price, image_url, description, capacity, sold) VALUES
('midnight-symphony', 'Midnight Symphony', 'Music', '2026-05-18', '20:00', 'The Ember Hall', 'Brooklyn, NY', 65, '/src/assets/event-music.jpg', 'An immersive orchestral experience under amber stage lights. The Midnight Symphony reimagines classical pieces with modern electronic textures, performed by a 40-piece ensemble in the historic Ember Hall.', 1200, 847),
('future-stack-2026', 'Future Stack 2026', 'Tech', '2026-06-04', '09:30', 'Convene Center', 'Austin, TX', 249, '/src/assets/event-tech.jpg', 'Three days of talks, workshops, and demos from the people building the next generation of developer tools. Limited badges available — bring your laptop.', 800, 612),
('harvest-table', 'Harvest Table: Chef''s Series', 'Food', '2026-05-02', '19:00', 'Maison Lune', 'San Francisco, CA', 180, '/src/assets/event-food.jpg', 'A nine-course tasting menu by chef Amélie Rousseau, paired with biodynamic wines. Intimate setting, candlelit, twenty-four guests only.', 24, 19),
('after-image', 'After Image — Gallery Opening', 'Art', '2026-04-26', '18:30', 'North Wing Gallery', 'Chicago, IL', 0, '/src/assets/event-art.jpg', 'Opening night of the After Image collection — twelve contemporary artists exploring memory, surface, and time. Complimentary entry, RSVP required.', 300, 187),
('skyline-derby', 'Skyline Derby Final', 'Sports', '2026-07-12', '16:00', 'Crescent Stadium', 'Miami, FL', 95, '/src/assets/event-sports.jpg', 'The grand final under the coral Miami sky. Two undefeated teams, one trophy. Fireworks show after the match.', 25000, 18420),
('late-night-laughs', 'Late Night Laughs', 'Comedy', '2026-05-09', '22:00', 'The Velvet Room', 'Los Angeles, CA', 45, '/src/assets/event-comedy.jpg', 'Five comedians, one mic, zero filter. A late-night showcase featuring rising stars and surprise headliners. 18+.', 220, 198);
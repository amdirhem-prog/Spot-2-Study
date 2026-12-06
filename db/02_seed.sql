-- Spot 2 Study seed data: Specification 2 categories and Chico study locations.
-- Run after 01_schema.sql. Safe to re-run: existing rows are skipped.
-- Hours, noise levels, Wi-Fi and amenities are entered manually (Specification 2) and are
-- best estimates from public listings as of December 2026; correct them as needed.
-- noise_level uses quiet / moderate / loud until TASK-LIST Open Question 1 is answered.

insert into public.categories (category_name, description) values
  ('library', 'Public and campus libraries'),
  ('coffee shop', 'Cafes and coffee shops'),
  ('park', 'Parks and outdoor public spaces'),
  ('on-campus', 'Locations on the Chico State campus')
on conflict (category_name) do nothing;

insert into public.study_locations
  (name, address, operating_hours, noise_level, wifi_available, amenities, description, status, closure_reason)
select v.name, v.address, v.operating_hours, v.noise_level, v.wifi_available, v.amenities, v.description, v.status, v.closure_reason
from (values
  ('Meriam Library',
   '400 W First St, Chico, CA 95929',
   'Mon-Thu 7:30 AM-11:45 PM; Fri 7:30 AM-5:45 PM; Sat 12:00 PM-4:45 PM; Sun 12:00 PM-11:45 PM',
   'quiet', true,
   'Seating, outlets, computer labs, group study rooms, restrooms',
   'Chico State''s main library with quiet floors and group study space.',
   'open', null),
  ('Bell Memorial Union (BMU)',
   '400 W First St, Chico, CA 95929',
   'Mon-Thu 7:00 AM-8:00 PM; Fri 7:00 AM-5:00 PM; Sat 10:00 AM-4:00 PM; Sun closed',
   'loud', true,
   'Seating, outlets, food court, restrooms',
   'Chico State student union with open lounge seating.',
   'open', null),
  ('Selvester''s Cafe by the Creek',
   '400 W First St, Chico, CA 95929',
   'Mon-Fri 8:00 AM-8:00 PM; Sat-Sun closed',
   'moderate', true,
   'Seating, outlets, cafe, creekside view',
   'Campus cafe along Big Chico Creek; the default campus study hall location.',
   'open', null),
  ('Butte County Library, Chico Branch',
   '1108 Sherman Ave, Chico, CA 95926',
   'Mon-Tue 10:00 AM-6:00 PM; Wed 12:00 PM-8:00 PM; Thu 10:00 AM-6:00 PM; Fri-Sat 10:00 AM-5:00 PM; Sun closed',
   'quiet', true,
   'Seating, outlets, public computers, restrooms',
   'Chico''s public library branch.',
   'closed', 'Closed for renovations. A temporary satellite location is open at 196 Memorial Way, Chico.'),
  ('Naked Lounge',
   '118 W 2nd St, Chico, CA 95928',
   'Mon-Fri 7:00 AM-4:00 PM; Sat-Sun 8:00 AM-4:00 PM',
   'moderate', true,
   'Seating, lounge chairs, outdoor seating, coffee and tea',
   'Downtown coffee and tea house with lounge seating.',
   'open', null),
  ('City Plaza',
   '418 Main St, Chico, CA 95928',
   'Daily 5:00 AM-2:00 AM',
   'moderate', true,
   'Outdoor seating, public restrooms, fountain',
   'Downtown public park with free public Wi-Fi.',
   'open', null),
  ('Bidwell Park One-Mile Recreation Area',
   '300 South Park Drive, Chico, CA 95928',
   'Daily 5:00 AM-11:00 PM',
   'quiet', false,
   'Outdoor seating, picnic tables, restrooms',
   'Shaded picnic area in Lower Bidwell Park near downtown.',
   'open', null)
) as v(name, address, operating_hours, noise_level, wifi_available, amenities, description, status, closure_reason)
where not exists (select 1 from public.study_locations s where s.name = v.name);

insert into public.location_categories (location_id, category_id)
select s.location_id, c.category_id
from (values
  ('Meriam Library', 'library'),
  ('Meriam Library', 'on-campus'),
  ('Bell Memorial Union (BMU)', 'on-campus'),
  ('Selvester''s Cafe by the Creek', 'coffee shop'),
  ('Selvester''s Cafe by the Creek', 'on-campus'),
  ('Butte County Library, Chico Branch', 'library'),
  ('Naked Lounge', 'coffee shop'),
  ('City Plaza', 'park'),
  ('Bidwell Park One-Mile Recreation Area', 'park')
) as v(location_name, category_name)
join public.study_locations s on s.name = v.location_name
join public.categories c on c.category_name = v.category_name
on conflict (location_id, category_id) do nothing;

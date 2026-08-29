-- Optional demo data. Run AFTER schema.sql, and AFTER creating at least one
-- real user for each role via Supabase Auth (sign up through /api/v1/auth/signup),
-- since profiles.id must reference a real auth.users row.
--
-- Replace the UUIDs below with real ids from `select id, email from auth.users;`
-- then run this in the SQL editor (it uses service-role privileges implicitly).

-- Example assessments (no FK dependency, safe to run anytime):
insert into public.assessments (title, skill_tag, phase1_duration_mins, phase2_duration_mins, questions, test_cases)
values
  ('DSA Fundamentals', 'DSA', 7, 45,
   '[{"id":1,"question":"Time complexity of binary search?","options":["O(1)","O(log n)","O(n)","O(n log n)"],"answer":1}]'::jsonb,
   '[{"input":"[1,2,3,4,5],3","expected":"2"}]'::jsonb),
  ('DBMS Core Concepts', 'DBMS', 5, 30,
   '[{"id":1,"question":"Which normal form removes transitive dependency?","options":["1NF","2NF","3NF","BCNF"],"answer":2}]'::jsonb,
   '[]'::jsonb),
  ('Frontend Basics', 'FRONTEND', 5, 30,
   '[{"id":1,"question":"What does CSS stand for?","options":["Cascading Style Sheets","Creative Style Sheets","Computer Style Sheets","Colorful Style Sheets"],"answer":0}]'::jsonb,
   '[]'::jsonb)
on conflict do nothing;

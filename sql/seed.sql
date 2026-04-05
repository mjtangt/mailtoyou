INSERT INTO domains (domain, is_active) VALUES
  ('localhost', TRUE),
  ('127.0.0.1', TRUE),
  ('cpu.edu.kg', TRUE),
  ('do4.tech', TRUE),
  ('kkb.qzz.io', TRUE),
  ('shaole.me', TRUE),
  ('tmail.bio', TRUE)
ON CONFLICT DO NOTHING;

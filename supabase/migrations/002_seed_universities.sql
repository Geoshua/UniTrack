-- Insert sample universities
INSERT INTO universities (name, location, country, website_url, acceptance_rate, tuition_in_state, tuition_out_state, ranking_national, description) VALUES
('Harvard University', 'Cambridge, MA', 'USA', 'https://www.harvard.edu', 3.4, 59076, 59076, 1, 'Private Ivy League research university established in 1636'),
('Stanford University', 'Stanford, CA', 'USA', 'https://www.stanford.edu', 3.9, 61731, 61731, 2, 'Private research university known for technology and innovation'),
('Massachusetts Institute of Technology', 'Cambridge, MA', 'USA', 'https://www.mit.edu', 4.1, 59750, 59750, 3, 'Private research university specializing in technology and engineering'),
('University of California, Berkeley', 'Berkeley, CA', 'USA', 'https://www.berkeley.edu', 14.3, 15444, 48465, 4, 'Public research university and flagship of the UC system'),
('Yale University', 'New Haven, CT', 'USA', 'https://www.yale.edu', 4.6, 64700, 64700, 5, 'Private Ivy League research university founded in 1701'),
('Princeton University', 'Princeton, NJ', 'USA', 'https://www.princeton.edu', 4.0, 59710, 59710, 6, 'Private Ivy League research university established in 1746'),
('University of Pennsylvania', 'Philadelphia, PA', 'USA', 'https://www.upenn.edu', 5.9, 63452, 63452, 7, 'Private Ivy League research university with strong business programs'),
('California Institute of Technology', 'Pasadena, CA', 'USA', 'https://www.caltech.edu', 2.7, 63255, 63255, 8, 'Private research university specializing in science and engineering'),
('Duke University', 'Durham, NC', 'USA', 'https://www.duke.edu', 6.2, 66172, 66172, 9, 'Private research university known for academics and athletics'),
('University of Chicago', 'Chicago, IL', 'USA', 'https://www.uchicago.edu', 5.4, 64965, 64965, 10, 'Private research university famous for economics and social sciences');

-- Insert sample programs
INSERT INTO programs (university_id, name, degree_type, duration_years, description, requirements) VALUES
((SELECT id FROM universities WHERE name = 'Harvard University'), 'Computer Science', 'Bachelor''s', 4, 'Comprehensive computer science program', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Harvard University'), 'Economics', 'Bachelor''s', 4, 'Economics program with strong quantitative focus', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Stanford University'), 'Computer Science', 'Bachelor''s', 4, 'Leading CS program in Silicon Valley', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Massachusetts Institute of Technology'), 'Electrical Engineering', 'Bachelor''s', 4, 'World-renowned engineering program', ARRAY['SAT/ACT', 'Math Subject Tests', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'University of California, Berkeley'), 'Computer Science', 'Bachelor''s', 4, 'Top public CS program', ARRAY['SAT/ACT', 'UC Essays', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Yale University'), 'Political Science', 'Bachelor''s', 4, 'Prestigious liberal arts program', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Princeton University'), 'Mathematics', 'Bachelor''s', 4, 'Rigorous mathematics program', ARRAY['SAT/ACT', 'Math Subject Tests', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'University of Pennsylvania'), 'Business Administration', 'Bachelor''s', 4, 'Wharton School undergraduate program', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript', 'Interview']),
((SELECT id FROM universities WHERE name = 'California Institute of Technology'), 'Physics', 'Bachelor''s', 4, 'Intensive physics and applied sciences', ARRAY['SAT/ACT', 'SAT Subject Tests', 'Essays', 'Recommendations', 'Transcript']),
((SELECT id FROM universities WHERE name = 'Duke University'), 'Biomedical Engineering', 'Bachelor''s', 4, 'Top-ranked biomedical engineering program', ARRAY['SAT/ACT', 'Essays', 'Recommendations', 'Transcript']);
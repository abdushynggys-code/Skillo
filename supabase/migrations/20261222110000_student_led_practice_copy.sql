-- Keep the shared Practice records usable without teacher assignments.
update public.vocabulary
set word = 'project', translation = 'das Projekt',
    definition = 'A planned piece of work with a goal you choose.',
    example = 'My English project explores stories from my neighbourhood.'
where id = 'v2' and user_id is null;

update public.reading_questions
set explanation = 'At first he needed help. On his second visit he became a helper. You can explain this change in your own words.'
where id = 'r1q3' and user_id is null;

update public.reading_questions
set answer = 'Mila''s comment about the drawing',
    options = array['A question about the weather', 'Mila''s comment about the drawing',
                    'The teacher''s instructions', 'An argument about a chair']
where id = 'r2q2' and user_id is null;

update public.writing_assignments
set title = 'What would you choose to learn next?',
    instructions = 'Write 120-150 words about a skill or topic you want to explore. Explain your choice with two reasons and one example, then finish with a conclusion.'
where id = 'w1' and user_id is null;

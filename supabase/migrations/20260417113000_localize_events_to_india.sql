UPDATE public.events
SET
  location = CASE slug
    WHEN 'midnight-symphony' THEN 'Royal Opera House'
    WHEN 'future-stack-2026' THEN 'Bharat Mandapam Convention Centre'
    WHEN 'harvest-table' THEN 'The Leela Palace'
    WHEN 'after-image' THEN 'NGMA'
    WHEN 'skyline-derby' THEN 'Narendra Modi Stadium'
    WHEN 'late-night-laughs' THEN 'The Habitat'
    ELSE location
  END,
  city = CASE slug
    WHEN 'midnight-symphony' THEN 'Mumbai, Maharashtra'
    WHEN 'future-stack-2026' THEN 'New Delhi, Delhi'
    WHEN 'harvest-table' THEN 'Bengaluru, Karnataka'
    WHEN 'after-image' THEN 'New Delhi, Delhi'
    WHEN 'skyline-derby' THEN 'Ahmedabad, Gujarat'
    WHEN 'late-night-laughs' THEN 'Mumbai, Maharashtra'
    ELSE city
  END,
  price = CASE slug
    WHEN 'midnight-symphony' THEN 4999
    WHEN 'future-stack-2026' THEN 12999
    WHEN 'harvest-table' THEN 8999
    WHEN 'after-image' THEN 0
    WHEN 'skyline-derby' THEN 6999
    WHEN 'late-night-laughs' THEN 3499
    ELSE price
  END,
  description = CASE slug
    WHEN 'midnight-symphony' THEN 'An immersive orchestral experience under amber stage lights. The Midnight Symphony reimagines classical pieces with modern electronic textures, performed by a 40-piece ensemble at Mumbai''s historic Royal Opera House.'
    WHEN 'future-stack-2026' THEN 'Three days of talks, workshops, and demos from the people building the next generation of developer tools. Limited badges available — bring your laptop to New Delhi.'
    WHEN 'harvest-table' THEN 'A nine-course tasting menu by chef Amélie Rousseau, paired with biodynamic wines. Intimate setting, candlelit, twenty-four guests only, inside The Leela Palace.'
    WHEN 'after-image' THEN 'Opening night of the After Image collection — twelve contemporary artists exploring memory, surface, and time. Complimentary entry at NGMA, RSVP required.'
    WHEN 'skyline-derby' THEN 'The grand final under the Ahmedabad sky. Two undefeated teams, one trophy. Fireworks show after the match.'
    WHEN 'late-night-laughs' THEN 'Five comedians, one mic, zero filter. A late-night showcase featuring rising stars and surprise headliners in Mumbai. 18+.'
    ELSE description
  END
WHERE slug IN (
  'midnight-symphony',
  'future-stack-2026',
  'harvest-table',
  'after-image',
  'skyline-derby',
  'late-night-laughs'
);

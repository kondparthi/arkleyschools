/**
 * Program information shared by the homepage and Admissions page.
 * Keep ages approximate; families should confirm the right starting point
 * with the school because children develop at different rates.
 */
export const PROGRAMS = [
  {
    name: 'Playgroup',
    ages: 'Around 1.5 – 2.5 years',
    body: 'First steps away from home, taken gently. Sensory play, songs, movement, and individual attention in a small, calm group.',
  },
  {
    name: 'Nursery',
    ages: 'Around 2.5 – 3.5 years',
    body: 'Language blossoms and independence takes root through practical life work, early materials, stories, and daily time outdoors.',
  },
  {
    name: 'LKG / PP1',
    ages: 'Around 3.5 – 4.5 years',
    body: 'Deeper concentration with early literacy and numeracy through hands-on materials, projects, and rich conversation.',
  },
  {
    name: 'UKG / PP2',
    ages: 'Around 4.5 – 5.5 years',
    body: 'A confident bridge to formal school, with reading, writing, and number work grounded in understanding.',
  },
  {
    name: 'Grade 1',
    ages: 'Primary years',
    body: 'Reading, writing, and number work continue with the same calm, hands-on approach as children grow in independence.',
  },
  {
    name: 'Grade 2',
    ages: 'Primary years',
    body: 'Our highest grade at present, with steady routines, meaningful practice, and close attention to each child.',
  },
] as const;

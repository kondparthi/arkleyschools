/**
 * Verified school facts shared across pages. Keep this file as the single
 * source of truth so grades and activities stay consistent everywhere.
 * Do not add phone numbers, emails, hours, fees, or schedules here until
 * the school confirms them.
 */

/** Current grades offered, lowest to highest. Grade 2 is the highest grade. */
export const GRADES = [
  'Playgroup',
  'Nursery',
  'LKG / PP1',
  'UKG / PP2',
  'Grade 1',
  'Grade 2',
] as const;

/**
 * Activities offered as part of the Arkley Schools experience for enrolled
 * children. These are school activities, not standalone public classes.
 */
export const ACTIVITIES = [
  {
    name: 'Yoga',
    blurb:
      'Simple, age-appropriate yoga gives children time to stretch, balance, and breathe, bringing a calm rhythm to busy days.',
  },
  {
    name: 'Meditation',
    blurb:
      'Short, guided quiet moments help children notice their breath, settle their attention, and enjoy a little stillness.',
  },
  {
    name: 'Zumba',
    blurb:
      'Happy, high-energy movement to music. Children jump, dance, and let their energy out together.',
  },
  {
    name: 'Dance',
    blurb:
      'Rhythm, coordination, and expression. Children learn to move with music and grow more confident in their own bodies.',
  },
  {
    name: 'Abacus',
    blurb:
      'Hands-on practice with the abacus gives children a concrete, playful way to explore numbers and mental arithmetic.',
  },
  {
    name: 'Chess',
    blurb:
      'Chess invites children to slow down, think ahead, and enjoy a good challenge across the board.',
  },
  {
    name: 'Tuitions',
    blurb:
      'Focused academic support that reinforces what children learn in class, in the same familiar, encouraging setting.',
  },
] as const;

/** Verified campus address, Madeenaguda, Hyderabad. */
export const MADEENAGUDA_ADDRESS_LINES = [
  'Plot No. 187, Survey # 23, Vishali Nagar',
  'Manjeera Pipeline Rd, beside Vijetha Super Market, beside CARPOSERV, Lane',
  'Madeenaguda, Hyderabad, Telangana 500043, India',
] as const;

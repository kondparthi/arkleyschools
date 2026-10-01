/**
 * Verified school facts shared across pages. Keep this file as the single
 * source of truth so grades, activities, and contact details stay consistent
 * everywhere. Do not add emails, hours, fees, or schedules here until the
 * school confirms them.
 */

/** School phone number, confirmed by the school. */
export const SCHOOL_PHONE_TEL = '+919063551185';
export const SCHOOL_PHONE_DISPLAY = '+91 90635 51185';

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

/**
 * Structured form of the campus address, for schema.org blocks. Keep in sync
 * with MADEENAGUDA_ADDRESS_LINES above.
 */
export const MADEENAGUDA_POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress:
    'Plot No. 187, Survey # 23, Vishali Nagar, Manjeera Pipeline Rd, beside Vijetha Super Market, Madeenaguda',
  addressLocality: 'Hyderabad',
  addressRegion: 'Telangana',
  postalCode: '500043',
  addressCountry: 'IN',
} as const;

/**
 * Neighbourhoods Arkley draws families from, for the `areaServed` property on
 * School schema. There is one campus, in Madeenaguda; everything else here is
 * catchment, not a branch.
 */
export const AREA_SERVED = [
  'Madeenaguda',
  'Miyapur',
  'Hafeezpet',
  'Chandanagar',
  'Bachupally',
  'Nizampet',
  'Serilingampally',
] as const;

/**
 * Catchment pages under /locations/. `campus: true` marks the page for the
 * real school site; the rest are catchment pages for families travelling in,
 * and must never imply a branch in that neighbourhood.
 *
 * `alternateSpellings` exist because search traffic is genuinely split across
 * them (directories and competing schools index "Madinaguda" as often as
 * "Madeenaguda"). They belong in body copy, never in a duplicate page.
 */
export const LOCATION_PAGES = [
  {
    slug: 'madeenaguda',
    name: 'Madeenaguda',
    campus: true,
    alternateSpellings: ['Madinaguda', 'Madhinaguda'],
    navLabel: 'Madeenaguda, Hyderabad',
  },
  {
    slug: 'miyapur',
    name: 'Miyapur',
    campus: false,
    alternateSpellings: ['Miyapur'],
    navLabel: 'Miyapur',
  },
  {
    slug: 'hafeezpet',
    name: 'Hafeezpet',
    campus: false,
    alternateSpellings: ['Hafeezpet', 'Hafizpet'],
    navLabel: 'Hafeezpet',
  },
  {
    slug: 'chandanagar',
    name: 'Chandanagar',
    campus: false,
    alternateSpellings: ['Chandanagar', 'Chanda Nagar'],
    navLabel: 'Chandanagar',
  },
  {
    slug: 'bachupally',
    name: 'Bachupally',
    campus: false,
    alternateSpellings: ['Bachupalli', 'Bachupally'],
    navLabel: 'Bachupally',
  },
  {
    slug: 'nizampet',
    name: 'Nizampet',
    campus: false,
    alternateSpellings: ['Nizampet'],
    navLabel: 'Nizampet',
  },
  {
    slug: 'serilingampally',
    name: 'Serilingampally',
    campus: false,
    alternateSpellings: ['Serilingampally', 'Serilingampalle'],
    navLabel: 'Serilingampally',
  },
] as const;

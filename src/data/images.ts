/**
 * SITE IMAGES: every photo on the redesigned pages comes from this one file.
 *
 * Rule: each photo is used in ONE place only. Every entry below has its own
 * file, and no entry is used on more than one spot of the site.
 *
 * To change a photo: put the file in /public/images/school/ and update the
 * matching `src` below. Keep each file name unique.
 */
export interface SiteImage {
  src: string;
  alt: string;
  /** Optional backup image if `src` fails to load (not used for local photos). */
  fallback?: string;
}

const img = (file: string, alt: string): SiteImage => ({
  src: `/images/school/${file}`,
  alt,
});

export const IMAGES = {
  /* ---------- HOMEPAGE ---------- */

  /* Hero collage */
  heroMain: img('1.png', 'Young children playing and learning together with colourful materials'),
  heroSmall1: img('2.png', 'A child painting with bright colours'),
  heroSmall2: img('3.png', 'A child building with wooden blocks'),

  /* Programs & Age Groups cards */
  playgroup: img('16.png', 'A toddler exploring sensory toys'),
  nursery: img('4.png', 'A young child drawing at a table'),
  lkg: img('5.png', 'A child concentrating on an art activity'),
  ukg: img('6.png', 'Children learning together in a classroom'),
  grade1: img('7.png', 'Primary school children working with their teacher'),
  grade2: img('8.png', 'Primary school children reading and writing'),
  homeDaycareCard: img('9.png', 'A caregiver playing with toddlers in a warm daycare room'),

  /* Daycare at Arkley section */
  daycarePlay: img('10.png', 'Toddlers enjoying purposeful play'),
  daycareRest: img('11.png', 'A calm, cosy rest corner for little ones'),

  /* Why Arkley */
  whyArkley: img('12.png', 'An educator guiding a young child with learning materials'),

  /* Our Approach cards */
  approachPlay: img('13.png', 'Children learning through play'),
  approachCreative: img('14.png', 'Children creating artwork together'),
  approachSocial: img('15.png', 'Children sharing and playing together'),

  /* "Every day" gallery */
  gallery1: img('17.png', 'Children listening to a story'),
  gallery2: img('18.png', 'Children making art together'),
  gallery3: img('19.png', 'Children playing outdoors in the garden'),
  gallery4: img('20.png', 'Little ones exploring at daycare'),
  gallery5: img('21.png', 'A child enjoying music time'),
  gallery6: img('22.png', 'Friends playing together at school'),

  /* Closing "Come and experience Arkley" banner */
  homeCta: img('23.png', 'Children playing together at Arkley'),

  /* ---------- APPROACH PAGE ---------- */
  pageApproach: img('24.png', 'Children absorbed in hands-on learning'),
  approachEnvironment: img('25.png', 'A child exploring learning materials with a teacher at Arkley'),

  /* ---------- ADMISSIONS PAGE ---------- */
  pageAdmissions: img('26.png', 'A happy child at school'),
  admPlaygroup: img('27.png', 'Playgroup children at play'),
  admNursery: img('28.png', 'Nursery children learning together'),
  admLkg: img('29.png', 'LKG children working with materials'),
  admUkg: img('30.png', 'UKG children reading and writing'),
  admGrade1: img('31.png', 'Grade 1 children in class'),
  admGrade2: img('32.png', 'Grade 2 children learning together'),
  admDaycare: img('33.png', 'Children resting and playing at daycare'),

  /* ---------- OTHER PAGE HEROES ---------- */
  pageContact: img('34.png', 'Children playing together at school'),
  pageDaycare: img('35.png', 'A caring daycare environment for young children'),
  pageDaycareMadeenaguda: img('36.png', 'Daycare in Madeenaguda'),
  pageActivities: img('37.png', 'Children enjoying school activities'),
  pageLife: img('38.png', 'A day at Arkley'),

  /* ---------- OTHER PAGES (one photo per spot) ---------- */

  /* about.astro */
  about1: img('39.png', 'Children listening to a story with their teacher at Arkley'),
  about2: img('40.png', 'Children enjoying music and movement with a teacher at Arkley'),

  /* life-at-arkley.astro */
  lifeAtArkley1: img('41.png', 'A child exploring learning materials with a teacher'),
  lifeAtArkley2: img('42.png', 'Children painting with a teacher in the classroom'),
  lifeAtArkley3: img('43.png', 'Children listening to a story together in the classroom'),
  lifeAtArkley4: img('44.png', 'Children exploring music together in the classroom'),

  /* activities.astro */
  activities1: img('45.png', 'Children moving to music with a teacher in an Arkley classroom'),

  /* daycare.astro */
  daycare1: img('46.png', 'A young child exploring learning materials with an educator'),
  daycare2: img('47.png', 'A young child exploring learning materials with an educator'),
  daycare3: img('48.png', 'Young children listening to a story together in the classroom'),
  daycare4: img('49.png', 'Children creating with paint alongside an educator'),
  daycare5: img('50.png', 'Children listening to a story together in an Arkley classroom'),

  /* daycare-in-madeenaguda.astro */
  daycareInMadeenaguda1: img('51.png', 'Children learning with a teacher in an Arkley classroom'),

  /* admissions.astro */
  admissions1: img('52.png', 'Children painting with a teacher in an Arkley classroom'),

  /* preschool-in-hyderabad.astro */
  preschoolInHyderabad1: img('53.png', 'A child working with hands-on learning materials at Arkley Schools'),

  /* locations/bachupally.astro */
  locBachupally1: img('54.png', 'A child absorbed in a book at Arkley Schools'),

  /* locations/chandanagar.astro */
  locChandanagar1: img('55.png', 'Children listening and participating during story time at Arkley Schools'),
  locChandanagar2: img('56.png', 'Children using paint and real art materials with an Arkley educator'),

  /* locations/hafeezpet.astro */
  locHafeezpet1: img('57.png', 'Children listening to a story together in an Arkley classroom'),
  locHafeezpet2: img('58.png', 'Children painting with a teacher in an Arkley classroom'),

  /* locations/madeenaguda.astro */
  locMadeenaguda1: img('59.png', 'Children listening to a story together in an Arkley classroom'),
  locMadeenaguda2: img('60.png', 'Children painting with a teacher in an Arkley classroom'),

  /* locations/miyapur.astro */
  locMiyapur1: img('61.png', 'A child working with hands-on learning materials at Arkley Schools'),
  locMiyapur2: img('62.png', 'A child reading independently in an Arkley classroom'),

  /* locations/nizampet.astro */
  locNizampet1: img('63.png', 'A child working with hands-on materials at Arkley Schools in Madeenaguda'),
  locNizampet2: img('64.png', 'A child reading independently during a screen-free school day at Arkley'),

  /* locations/serilingampally.astro */
  locSerilingampally1: img('65.png', 'A child using hands-on learning materials at Arkley Schools in Madeenaguda'),
  locSerilingampally2: img('66.png', 'A child reading independently during the school day at Arkley Schools'),
  locSerilingampally3: img('67.png', 'Children listening and talking together during story time at Arkley Schools'),

  /* about.astro */
  pageAbout: img('68.png', 'Arkley Schools, a nurturing place to grow'),

  /* preschool-in-hyderabad.astro */
  pagePreschoolHyderabad: img('69.png', 'Preschool children learning at Arkley Schools'),

  /* locations/index.astro */
  pageLocations: img('70.png', 'Arkley Schools campus in Madeenaguda'),

  /* blog/index.astro */
  pageBlog: img('71.png', 'Parents and children reading together'),
} satisfies Record<string, SiteImage>;

/** Homepage "Every day" gallery (6 unique photos). */
export const GALLERY: SiteImage[] = [
  IMAGES.gallery1,
  IMAGES.gallery2,
  IMAGES.gallery3,
  IMAGES.gallery4,
  IMAGES.gallery5,
  IMAGES.gallery6,
];

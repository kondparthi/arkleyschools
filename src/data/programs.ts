/**
 * Program information shared by the homepage and Admissions page.
 * Keep ages approximate; families should confirm the right starting point
 * with the school because children develop at different rates.
 * Copy follows the client's "Arkley Website Content" document.
 */
import { IMAGES, type SiteImage } from './images';

export const PROGRAMS = [
  {
    name: 'Playgroup',
    ages: 'Around 1.5 – 2.5 years',
    body: 'A gentle beginning. Sensory play, songs, movement and individual attention help little ones settle into their first experiences away from home.',
    image: IMAGES.playgroup,
    admissionsImage: IMAGES.admPlaygroup,
    tone: 'sun',
  },
  {
    name: 'Nursery',
    ages: 'Around 2.5 – 3.5 years',
    body: 'Language, independence and discovery take centre stage through stories, practical life activities, hands-on materials and outdoor play.',
    image: IMAGES.nursery,
    admissionsImage: IMAGES.admNursery,
    tone: 'mint',
  },
  {
    name: 'LKG / PP1',
    ages: 'Around 3.5 – 4.5 years',
    body: 'Growing concentration, early literacy and numeracy emerge through purposeful activities, projects and meaningful conversations.',
    image: IMAGES.lkg,
    admissionsImage: IMAGES.admLkg,
    tone: 'sky',
  },
  {
    name: 'UKG / PP2',
    ages: 'Around 4.5 – 5.5 years',
    body: 'A confident step towards formal schooling, with reading, writing and number concepts rooted in understanding.',
    image: IMAGES.ukg,
    admissionsImage: IMAGES.admUkg,
    tone: 'berry',
  },
  {
    name: 'Grade 1',
    ages: 'Primary years',
    body: 'Children deepen their academic foundations while developing independence, curiosity and a love for learning.',
    image: IMAGES.grade1,
    admissionsImage: IMAGES.admGrade1,
    tone: 'lilac',
  },
  {
    name: 'Grade 2',
    ages: 'Primary years',
    body: 'Our highest grade at present. Children build on their skills through meaningful practice, steady routines and individual guidance.',
    image: IMAGES.grade2,
    admissionsImage: IMAGES.admGrade2,
    tone: 'clay',
  },
] as const satisfies ReadonlyArray<{
  name: string;
  ages: string;
  body: string;
  image: SiteImage;
  admissionsImage: SiteImage;
  tone: string;
}>;

export const DAYCARE_PROGRAM = {
  name: 'Daycare',
  ages: 'Care beyond school hours',
  body: 'A warm, reassuring space for children beyond classroom hours. Thoughtful routines, purposeful play, rest and caring supervision make the extended day a natural continuation of the Arkley experience.',
  image: IMAGES.homeDaycareCard,
  admissionsImage: IMAGES.admDaycare,
} as const;

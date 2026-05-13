/**
 * Editorial team authors.
 *
 * Each public-facing author has a slug (used in URLs), a display name,
 * a short role line, a long bio, expertise areas, social links and an avatar.
 *
 * Bylines on reviews/guides/blog reference these by slug.
 *
 * Slugs MUST stay stable: they appear in /authors/<slug>/ URLs and in
 * Person schema across the site. Changing one breaks links.
 */

export interface AuthorSocial {
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  shortBio: string;
  longBio: string;
  credentials: string[];
  expertise: string[];
  yearsExperience: number;
  photo: string;
  email: string;
  social: AuthorSocial;
  joinedYear: number;
}

export const AUTHORS: Record<string, Author> = {
  'maxim-gilyadov': {
    slug: 'maxim-gilyadov',
    name: 'Maxim Gilyadov',
    role: 'Founder & Editor-in-Chief',
    shortBio:
      'Ed-tech founder. Operates See Guru, a one-on-one English tutoring platform with human teachers, and launched LearnEnglish.Life to publish honest comparisons of every platform on the market.',
    longBio: `Maxim founded See Guru, a one-on-one English tutoring platform that connects adult learners with certified
human teachers over Zoom, before launching LearnEnglish.Life. Running See Guru gave him a front-row seat to
how every other tutoring platform on the market operates: their pricing tricks, their retention games, their
genuine strengths, and the corners they cut.

He started LearnEnglish.Life in 2024 because every "best English tutor" article he could find online was either
a thinly-veiled affiliate funnel or a press-release rewrite. The mission of the site is the opposite: open real
accounts on every platform we cover, pay with a real card, sit through the lessons, and document what actually
happens, including the parts the platforms would prefer you did not read.

Maxim edits every review before it goes live, owns the tutoring marketplace desk personally, and writes most of
our comparisons and exam-prep coverage. The full editorial methodology is documented in our
[editorial standards](/editorial-standards/).`,
    credentials: [
      'Founder, See Guru (one-on-one English tutoring marketplace)',
      'Operator of multiple ed-tech platforms since 2019',
      'Tested over 50 English learning platforms hands-on with real accounts',
    ],
    expertise: [
      'One-on-one tutoring platforms',
      'Platform comparisons and pricing analysis',
      'Exam prep platforms (IELTS, TOEFL, Duolingo English Test)',
      'Ed-tech product evaluation',
    ],
    yearsExperience: 7,
    photo: '/authors/avatar-maxim-gilyadov.svg',
    email: 'maxim@learnenglish.life',
    social: {
      linkedin: 'https://www.linkedin.com/in/maxim-gilyadov-7ab90b8/',
    },
    joinedYear: 2024,
  },

  'mykhailo-l': {
    slug: 'mykhailo-l',
    name: 'Mykhailo L.',
    role: 'Senior Reviewer, Apps & Self-Study',
    shortBio:
      'Long-time English learner and language-tech researcher. Runs the apps and self-study desk: tests every major language learning app for a full week before any review goes live.',
    longBio: `Mykhailo joined LearnEnglish.Life as a Senior Reviewer to own the apps and self-study desk. He is a long-time
English learner (B1 to C1 himself, with Ukrainian and Russian as first languages) and a careful, methodical
tester of language-learning software.

For every app review on the site, Mykhailo buys at least the cheapest paid tier, commits to a minimum of one
full week of daily use, and tracks what he can actually produce at the end of the week versus what the
marketing materials promise. He is also the person who documents the upsell paths: which apps push you toward
yearly subscriptions before you have finished the trial, which ones quietly raise prices on renewal, and which
ones really are worth keeping.

Mykhailo handles Duolingo, Babbel, Rosetta Stone, Busuu, ELSA Speak, Pimsleur, Memrise, Mondly, FluentU and
the comparisons between them. He also writes most of our budget-focused and free-resources coverage.`,
    credentials: [
      'Long-time independent reviewer of language-learning software',
      'Reads research in second language acquisition and applied linguistics',
      'Tests every reviewed app for a minimum of one full week before publication',
    ],
    expertise: [
      'Language learning apps',
      'Self-study programs',
      'Free vs paid resources',
      'Spaced-repetition systems and vocabulary tools',
    ],
    yearsExperience: 5,
    photo: '/authors/avatar-mykhailo-l.svg',
    email: 'mykhailo@learnenglish.life',
    social: {
      linkedin: 'https://www.linkedin.com/in/mykhailo-l-261a231b2/',
    },
    joinedYear: 2024,
  },
};

export const AUTHOR_LIST: Author[] = Object.values(AUTHORS);

/**
 * Look up an author by slug. Accepts old slugs (emma-collins, mia-rodriguez, tom-fischer)
 * and silently re-points them to the current owner of that desk, so old pages and incoming
 * links keep working until they are updated.
 */
const LEGACY_SLUGS: Record<string, string> = {
  'maxim-gilyadov': 'maxim-gilyadov',
  'maxim-gilyadov': 'maxim-gilyadov',
  'mykhailo-l': 'mykhailo-l',
};

export function getAuthor(slug: string): Author {
  const resolved = LEGACY_SLUGS[slug] ?? slug;
  return AUTHORS[resolved] ?? AUTHORS['maxim-gilyadov'];
}

/**
 * Map a content category to the author who owns it. Used when a page does not
 * explicitly set an author so the byline still reflects the right desk.
 */
export function getAuthorForCategory(category: 'tutoring' | 'apps' | 'exam' | 'business' | 'general'): Author {
  switch (category) {
    case 'apps':
      return AUTHORS['mykhailo-l'];
    case 'tutoring':
    case 'exam':
    case 'business':
    case 'general':
    default:
      return AUTHORS['maxim-gilyadov'];
  }
}

export const site = {
  owner: 'Ashley Dodson',
  role: 'Staff+ Engineer – Agent Infrastructure & AI Platforms',
  org: 'Zero Gravity Industries',
  githubUrl: 'https://github.com/Einlanzerous' as string | null,
  linkedinUrl: 'https://www.linkedin.com/in/ashley-dodson-ba3bb230/' as string | null,
  /** Where the Work page lives; the Dispatches host links back to it. */
  portfolioOrigin: 'https://portfolio.zerogravity.industries',
  /**
   * The posts' own hostname. Null until the Cloudflare custom domain exists:
   * posts are then served at /dispatches/<slug> on whatever host this is.
   * Set, the Work page links across to it and posts live at <origin>/<slug>.
   */
  dispatchesOrigin: null as string | null,
  /** A post's view count is drawn once it reaches this; below it the meta line carries no number. */
  viewsThreshold: 25,
  aboutUrl: null as string | null,
  resumeUrl: null as string | null,
  ssoUrl: null as string | null,
}

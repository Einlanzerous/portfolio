export const site = {
  owner: 'Ashley Dodson',
  role: 'Staff+ Engineer – Agent Infrastructure & AI Platforms',
  org: 'Zero Gravity Industries',
  githubUrl: 'https://github.com/Einlanzerous' as string | null,
  linkedinUrl: 'https://www.linkedin.com/in/ashley-dodson-ba3bb230/' as string | null,
  /** Where the Work page lives; the Dispatches host links back to it. */
  portfolioOrigin: 'https://portfolio.zerogravity.industries',
  /**
   * The posts' own hostname: posts live at <origin>/<slug>, and the Work page
   * on the portfolio hostname links across to it. Everywhere else (localhost,
   * workers.dev) the same bundle serves posts at /dispatches/<slug>.
   * Must match the route in wrangler.toml. Null turns the hostname off.
   */
  dispatchesOrigin: 'https://dispatches.zerogravity.industries' as string | null,
  /** A post's view count is drawn once it reaches this; below it the meta line carries no number. */
  viewsThreshold: 25,
  aboutUrl: null as string | null,
  resumeUrl: null as string | null,
  ssoUrl: null as string | null,
}

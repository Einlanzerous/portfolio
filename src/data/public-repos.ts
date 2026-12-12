// GitHub repos confirmed public (`gh repo view Einlanzerous/<name> --json visibility`, FOLIO-52).
// Add a name here only after checking; switchyard, satlink, genzo, plimsoll and project-eidolon are private.
// Shared by the systems and posts guard tests: a link to any other repository under the owner's account fails.
export const PUBLIC_REPOS: ReadonlySet<string> = new Set(['drydock', 'signet', 'construct-server', 'argosy', 'placard', 'lyceum', 'catenary', 'chronicle', 'cta-watch'])

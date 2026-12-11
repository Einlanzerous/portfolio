// Slugs with a flat one-colour mark in public/marks/<slug>-{black,white}.svg
// (from Placard; proper support is SERV-444). A site link for any other system
// falls back to a globe. The guard test checks both files exist.
export const markSlugs: ReadonlySet<string> = new Set(['switchyard', 'argosy', 'lyceum', 'catenary', 'chronicle', 'placard'])

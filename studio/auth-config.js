// Public settings for signing in to the studio. A provider with no client ID is left out of the
// page, so the studio works without sign-in until these are filled in (README "doIT Studio").
// Client IDs are public: they are in the address a visitor is sent to. The secrets are not here.
export const AUTH = {
  apiBase: 'https://api.doit4u.in',
  // Google Cloud Console > APIs & Services > Credentials > OAuth client ID > Web application.
  // Authorised redirect URIs: https://doit4u.in/studio/ (and http://localhost:8080/studio/ to test).
  googleClientId: '948021022082-5cborl1ep7drcdjbs9ltp320igvhspki.apps.googleusercontent.com',
  // GitHub > Settings > Developer settings > OAuth Apps. Callback URL: https://doit4u.in/studio/
  githubClientId: 'Ov23liQ53uSSOTYmfO5F'
}

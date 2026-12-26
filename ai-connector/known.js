/* AI Connector: the AIs StoreyBook can vouch for by name. DATA ONLY. An AI that is not here still connects (it is asked for the 8-letter code and starts as read only);
   being here means one thing: we read the maker's own page and saw that this return address, or this identity document, is theirs.
     name     what the person is told
     returns  return addresses, matched whole
     identity addresses of the maker's identity document
     program  the return address only passes the sign-in on to a program on the person's own computer (or shows a code to copy into it), and nothing proves which: asked about as such a program is
     page     the maker's page where we read it, and when. "checked" says that the ADDRESS was checked. It does not say that the AI was tried with StoreyBook: none has been */
export const KNOWN = [
  { name: 'Claude', returns: ['https://claude.ai/api/mcp/auth_callback'], identity: [], page: 'https://claude.com/docs/connectors/building/authentication', checked: '2026-12-24' },
  { name: 'ChatGPT', returns: ['https://chatgpt.com/connector_platform_oauth_redirect'], identity: ['https://chatgpt.com/oauth/client.json'], page: 'https://developers.openai.com/plugins/build/auth', checked: '2026-12-24' },
  { name: 'Google Antigravity', returns: ['https://antigravity.google/oauth-callback'], identity: [], program: true, page: 'https://antigravity.google/docs/mcp', checked: '2026-12-24' },
  { name: 'VS Code', returns: ['https://vscode.dev/redirect'], identity: ['https://vscode.dev/oauth/client-metadata.json'], program: true, page: 'https://code.visualstudio.com/api/extension-guides/ai/mcp', checked: '2026-12-23' },
];

/* AI Connector, the link Worker: see README.md. It answers nothing itself; the Pages Functions reach the Link objects through a binding */
export { Link } from './link.js';
export default { fetch: () => new Response('Not found', { status: 404 }) };

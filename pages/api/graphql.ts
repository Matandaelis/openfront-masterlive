import { keystoneContext } from '../../features/keystone/context';
import { createYoga } from "graphql-yoga";
import processRequest from "graphql-upload/processRequest.js";
import { type NextApiRequest, type NextApiResponse } from 'next';

export const config = {
  api: {
    bodyParser: false,
  },
};

const yoga = createYoga({
  renderGraphiQL: () => {
    return `
      <!DOCTYPE html>
      <html lang="en">
        <body style="margin: 0; overflow-x: hidden; overflow-y: hidden">
        <div id="sandbox" style="height:100vh; width:100vw;"></div>
        <script src="https://embeddable-sandbox.cdn.apollographql.com/_latest/embeddable-sandbox.umd.production.min.js"></script>
        <script>
        new window.EmbeddedSandbox({
          target: "#sandbox",
          initialEndpoint: window.location.href,
          hideCookieToggle: false,
          initialState: {
            includeCookies: true
          }
        });
        </script>
        </body>
      </html>`;
  },
  graphqlEndpoint: "/api/graphql",
  schema: keystoneContext.graphql.schema,
  context: ({ req, res }) => {
    return keystoneContext.withRequest(req, res);
  },
  multipart: false,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const contentType = req.headers["content-type"];
  if (contentType?.startsWith("multipart/form-data")) {
    req.body = await processRequest(req, res);
  }

  return await yoga(req, res);
}
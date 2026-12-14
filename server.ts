import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { initSocketServer } from "./app/lib/socket/server";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url || "", true);
    handle(req, res, parsedUrl);
  });

  // Initialize Socket.io on the same HTTP server
  initSocketServer(httpServer);

  httpServer.listen(port, () => {
    console.log(
      `> BookBridge ready on http://${hostname}:${port} (${dev ? "development" : "production"})`
    );
    console.log(`> Socket.io server running on the same port`);
  });
});

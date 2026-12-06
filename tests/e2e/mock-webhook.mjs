// Stand-in for the club's form delivery endpoint, used only by the e2e tests.
import { createServer } from "node:http";

let received = [];
createServer((req, res) => {
  if (req.method === "GET" && req.url === "/count") {
    res.setHeader("content-type", "application/json");
    return res.end(JSON.stringify({ count: received.length, ids: received.map((r) => r.submissionId) }));
  }
  if (req.method === "POST" && req.url === "/reset") {
    received = [];
    return res.end("ok");
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const data = JSON.parse(body || "{}");
    if (String(data.message).includes("FAIL")) {
      res.statusCode = 500;
      return res.end("fail");
    }
    received.push(data);
    // A small delay makes repeated clicks overlap with the request.
    setTimeout(() => res.end("ok"), 600);
  });
}).listen(3109, "127.0.0.1");

// A stand-in for Claude, for tests on this Mac. It answers like the real service, and picks a reply from words in the text.
import { createServer } from "node:http";
const VIEW = {
  is_team_updates: true,
  people: [{ name: "Mia", role: "" }, { name: "Leo", role: "Designer" }],
  needs_you: [{ title: "Pick the price", who: "Leo", since: "Wed", next: "Reply $3 or $4 a month" }],
  items: [
    { who: "Mia", status: "done", day: "Mon", text: "Login fix is live" },
    { who: "Mia", status: "review", day: "Thu", text: "New home screen is with Apple" },
    { who: "Leo", status: "blocked", day: "Fri", text: "Waiting for the photographer <img src=x onerror=alert(1)>" },
    { who: "Leo", status: "planned", day: "", text: "Design the price screen" },
  ],
};
export const seen = [];
createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d)).on("end", async () => {
    if (req.url === "/seen") return res.end(JSON.stringify(seen));
    const ask = JSON.parse(body), text = ask.messages[0].content;
    seen.push({ model: ask.model, max_tokens: ask.max_tokens, effort: ask.output_config?.effort, fallbacks: ask.fallbacks, beta: req.headers["anthropic-beta"], chars: text.length, tail: text.slice(-40) });
    if (text.includes("TEST-ERROR")) { res.writeHead(500, { "content-type": "application/json" }); return res.end('{"type":"error","error":{"type":"api_error","message":"no"}}'); }
    const slow = text.includes("TEST-SLOW") ? 8000 : 700;
    await new Promise((r) => setTimeout(r, slow));
    const stop = text.includes("TEST-REFUSE") ? "refusal" : text.includes("TEST-HUGE") ? "max_tokens" : "end_turn";
    const out = text.includes("TEST-RECIPE") ? { is_team_updates: false, people: [], needs_you: [], items: [] } : VIEW;
    res.writeHead(200, { "content-type": "text/event-stream" });
    const send = (e) => res.write(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
    send({ type: "message_start", message: { id: "msg_1", type: "message", role: "assistant", model: ask.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
    send({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
    send({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: JSON.stringify(out) } });
    send({ type: "content_block_stop", index: 0 });
    send({ type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 9 } });
    send({ type: "message_stop" });
    res.end();
  });
}).listen(8787, "127.0.0.1");

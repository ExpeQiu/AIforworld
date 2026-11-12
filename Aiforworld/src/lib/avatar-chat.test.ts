import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedOrigin, replyToAvatar } from "./avatar-chat.ts";

test("Mock 回复包含当前路径", async () => {
  const result = await replyToAvatar(
    { utterance: "你好", site: "aiforworld", path: "/articles/x", title: "一篇" },
    { mockMode: "true", baseUrl: "https://super.example/chat" },
  );
  assert.equal(result.status, 200);
  assert.equal(result.upstream, "mock");
  assert.match(result.reply, /\/articles\/x/);
});

test("没有上游地址时继续 Mock", async () => {
  const result = await replyToAvatar(
    { utterance: "你好", site: "aiforworld", path: "/hub", title: "枢纽" },
    { mockMode: "false", baseUrl: "  " },
  );
  assert.match(result.reply, /\/hub/);
});

test("有上游地址时原样转发并带回回复", async () => {
  let seenUrl = "";
  let seenAuth = "";
  let seenBody = "";
  const result = await replyToAvatar(
    { utterance: "记一笔", site: "resume", path: "/timeline", title: "时间轴" },
    { mockMode: "false", baseUrl: "https://super.example/chat", token: "secret" },
    async (url, init) => {
      seenUrl = String(url);
      seenAuth = new Headers(init?.headers).get("authorization") || "";
      seenBody = String(init?.body);
      return new Response(JSON.stringify({ reply: "已记下" }), { status: 200 });
    },
  );
  assert.equal(seenUrl, "https://super.example/chat");
  assert.equal(seenAuth, "Bearer secret");
  assert.deepEqual(JSON.parse(seenBody), {
    utterance: "记一笔",
    site: "resume",
    path: "/timeline",
    title: "时间轴",
  });
  assert.equal(result.reply, "已记下");
  assert.equal(result.upstream, "200");
});

test("来源白名单包含六个公网站和本地端口", () => {
  assert.equal(isAllowedOrigin("https://pd.aiforworld.cn"), true);
  assert.equal(isAllowedOrigin("http://127.0.0.1:4323"), true);
  assert.equal(isAllowedOrigin("https://evil.example"), false);
  assert.equal(isAllowedOrigin(null), true);
});

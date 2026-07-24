import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";

test("개발 서버의 루트 주소는 게임 화면을 반환한다", async (t) => {
  const port = 18000 + (process.pid % 1000);
  const server = spawn(process.execPath, ["dev-server.mjs"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });

  t.after(() => server.kill());

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("서버 시작 시간 초과")), 3000);
    server.once("error", reject);
    server.stdout.on("data", (chunk) => {
      if (!chunk.toString().includes("프로토타입 서버")) return;
      clearTimeout(timeout);
      resolve();
    });
  });

  const response = await fetch(`http://127.0.0.1:${port}/`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /오재숙/);
});

test("개발 서버는 자바스크립트 모듈을 올바른 형식으로 반환한다", async (t) => {
  const port = 19000 + (process.pid % 1000);
  const server = spawn(process.execPath, ["dev-server.mjs"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });

  t.after(() => server.kill());

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("서버 시작 시간 초과")), 3000);
    server.once("error", reject);
    server.stdout.on("data", (chunk) => {
      if (!chunk.toString().includes("프로토타입 서버")) return;
      clearTimeout(timeout);
      resolve();
    });
  });

  const response = await fetch(`http://127.0.0.1:${port}/scripts/game-logic.mjs`);

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /^text\/javascript/);
});

const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = "http://127.0.0.1:5000";

test("API health check returns success and connected database", async () => {
  const response = await fetch(`${BASE_URL}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.database, "connected");
});

test("Protected API rejects unauthenticated requests", async () => {
  const response = await fetch(`${BASE_URL}/api/test-endpoint-that-does-not-exist`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("Registration rejects an invalid name", async () => {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": "http://localhost:5173" },
    body: JSON.stringify({
      name: "A",
      email: "test-validation@example.com",
      password: "TestPassword123"
    })
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test("Login rejects invalid credentials", async () => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": "http://localhost:5173" },
    body: JSON.stringify({
      email: "nonexistent-stockpulse-test@example.com",
      password: "WrongPassword123"
    })
  });

  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});


test("Account endpoint rejects requests without a session", async () => {
  const response = await fetch(`${BASE_URL}/api/auth/me`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

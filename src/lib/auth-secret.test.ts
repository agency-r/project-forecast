import { afterEach, describe, expect, it } from "vitest";
import { readSession, sessionSecret, signSession } from "./auth";

const originalNodeEnv = process.env.NODE_ENV;
const originalSecret = process.env.SESSION_SECRET;
const env = process.env as Record<string, string | undefined>;

afterEach(() => {
  env.NODE_ENV = originalNodeEnv;
  if (originalSecret === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = originalSecret;
});

describe("session secret on production without env", () => {
  it("does not throw while reading a session, and refuses to mint one", () => {
    env.NODE_ENV = "production";
    delete process.env.SESSION_SECRET;
    expect(sessionSecret()).toBeNull();
    expect(readSession(null)).toBeNull();
    expect(readSession("not-a-session")).toBeNull();
    expect(() => signSession("user-1")).toThrow(/SESSION_SECRET is not configured/);
  });

  it("uses SESSION_SECRET when it is set", () => {
    env.NODE_ENV = "production";
    process.env.SESSION_SECRET = "production-secret";
    const token = signSession("user-1", Date.now());
    expect(readSession(token)?.uid).toBe("user-1");
  });
});

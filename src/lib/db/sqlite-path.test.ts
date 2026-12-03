import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createSqliteFile, resolveSqlitePath, SERVERLESS_SQLITE_PATH } from "./index";

describe("SQLite path on a read-only app directory", () => {
  const scratch: string[] = [];

  afterEach(() => {
    for (const path of scratch.splice(0)) rmSync(path, { recursive: true, force: true });
  });

  it("uses /tmp on Vercel when SQLITE_PATH is unset", () => {
    expect(resolveSqlitePath({ VERCEL: "1" }, "/var/task", () => false)).toBe(SERVERLESS_SQLITE_PATH);
    expect(SERVERLESS_SQLITE_PATH).toBe("/tmp/project-forecast/data.sqlite");
  });

  it("keeps an explicit SQLITE_PATH, including on Vercel", () => {
    expect(resolveSqlitePath({ VERCEL: "1", SQLITE_PATH: "/data/custom.sqlite" }, "/var/task")).toBe(
      "/data/custom.sqlite",
    );
  });

  it("uses data/dev.sqlite when that directory is writable", () => {
    expect(resolveSqlitePath({}, "/work", () => true)).toBe(join("/work", "data", "dev.sqlite"));
  });

  it("falls back to /tmp when the default data directory cannot be created", () => {
    const cwd = "/var/task";
    expect(resolveSqlitePath({}, cwd, () => false)).toBe(SERVERLESS_SQLITE_PATH);
    expect(resolveSqlitePath({ VERCEL: "1" }, cwd, () => {
      throw new Error("probe should not run on Vercel");
    })).toBe(SERVERLESS_SQLITE_PATH);
  });

  it("treats a file named data as not writable and still opens a /tmp database", async () => {
    const root = mkdtempSync(join(tmpdir(), "pf-ro-"));
    scratch.push(root);
    writeFileSync(join(root, "data"), "not a directory");
    expect(resolveSqlitePath({}, root)).toBe(SERVERLESS_SQLITE_PATH);
    const file = join(tmpdir(), `pf-writable-${Date.now()}.sqlite`);
    scratch.push(file);
    const db = createSqliteFile(file);
    const row = await db.get<{ n: number }>("select count(*) as n from users");
    expect(Number(row?.n ?? 0)).toBe(0);
  });
});

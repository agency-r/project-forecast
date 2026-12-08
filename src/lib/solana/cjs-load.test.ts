import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

describe("pm-AMM stack under Node require", () => {
  it("loads anchor and the SDK without an ESM-only uuid", () => {
    const require = createRequire(import.meta.url);
    const fromRpc = createRequire(require.resolve("rpc-websockets"));
    const uuid = fromRpc("uuid") as { v4: () => string };
    expect(typeof uuid.v4).toBe("function");
    expect(uuid.v4()).toMatch(/^[0-9a-f-]{36}$/i);

    const anchor = require("@anchor-lang/core") as { BN: new (value: string) => { toString: () => string } };
    expect(typeof anchor.BN).toBe("function");
    expect(new anchor.BN("1").toString()).toBe("1");

    const sdk = require("@pm-amm/sdk") as { PmAmmClient: { readOnly: unknown } };
    expect(typeof sdk.PmAmmClient.readOnly).toBe("function");

    const rootWeb3 = require.resolve("@solana/web3.js");
    const anchorWeb3 = createRequire(require.resolve("@anchor-lang/core")).resolve("@solana/web3.js");
    const sdkWeb3 = createRequire(require.resolve("@pm-amm/sdk")).resolve("@solana/web3.js");
    expect(anchorWeb3).toBe(rootWeb3);
    expect(sdkWeb3).toBe(rootWeb3);
  });
});

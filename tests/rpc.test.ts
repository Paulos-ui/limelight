import { afterEach, expect, test, vi } from "vitest";
import { steadyFetch } from "../lib/rpc";

afterEach(() => vi.unstubAllGlobals());

const failure = (code: string) => Object.assign(new TypeError("fetch failed"), { cause: { code } });

test("tries again when the connection never opened", async () => {
  const fetch = vi.fn().mockRejectedValueOnce(failure("UND_ERR_CONNECT_TIMEOUT")).mockResolvedValue(new Response("ok"));
  vi.stubGlobal("fetch", fetch);
  expect(await (await steadyFetch("https://example.com")).text()).toBe("ok");
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("does not resend when the request may already have arrived", async () => {
  const fetch = vi.fn().mockRejectedValue(failure("UND_ERR_SOCKET"));
  vi.stubGlobal("fetch", fetch);
  await expect(steadyFetch("https://example.com")).rejects.toThrow("fetch failed");
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("gives up after five attempts", async () => {
  const fetch = vi.fn().mockRejectedValue(failure("ECONNREFUSED"));
  vi.stubGlobal("fetch", fetch);
  await expect(steadyFetch("https://example.com")).rejects.toThrow("fetch failed");
  expect(fetch).toHaveBeenCalledTimes(5);
});

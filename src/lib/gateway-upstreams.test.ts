import test from "node:test";
import assert from "node:assert/strict";
import { environmentModelUpstreams } from "./env-model-upstreams.ts";

test("resolves optional EdgeOne, Modelgo and NVIDIA credentials server-side", () => {
  const providers = environmentModelUpstreams(
    (name) =>
      ({
        MAKERS_MODELS_KEY: "edgeone-test",
        MODELGO_API_KEY: "modelgo-test",
        NVIDIA_API_KEY: "nvidia-test",
      })[name],
  );

  assert.deepEqual(
    providers.map((upstream) => upstream.name),
    ["edgeone", "modelgo", "nvidia"],
  );
  assert.deepEqual(
    providers.map((upstream) => upstream.baseUrl),
    [
      "https://ai-gateway.edgeone.link/v1",
      "https://api.modelgo.ai/v1",
      "https://integrate.api.nvidia.com/v1",
    ],
  );
  assert.equal(providers[0]?.headers.Authorization, "Bearer edgeone-test");
});

test("omits unconfigured optional model providers", () => {
  assert.deepEqual(
    environmentModelUpstreams(() => undefined),
    [],
  );
});

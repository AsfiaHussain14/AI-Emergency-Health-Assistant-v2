import test from "node:test";
import assert from "node:assert/strict";
import { validateQuery, urgentResult, analyzeWithGemini } from "../analysis.js";
import { validUsername, validPassword, hashPassword, verifyPassword, newToken, hashToken } from "../auth.js";

test("query input validation", () => {
  assert.equal(validateQuery("fictional example"), true);
  assert.equal(validateQuery("   "), false);
  assert.equal(validateQuery({}), false);
  assert.equal(validateQuery("x".repeat(801)), false);
});
test("urgent alerts use the immediate rule", () => {
  assert.equal(urgentResult("difficulty breathing").kind, "urgent");
  assert.equal(urgentResult("general educational example"), null);
});
test("Gemini uses server-side key, stateless request and extracts text", async () => {
  const outcome = await analyzeWithGemini("fictional example", {
    apiKey: "test-only", model: "test-model",
    fetchImpl: async (url, init) => {
      assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/interactions");
      assert.equal(init.headers["x-goog-api-key"], "test-only");
      assert.equal(JSON.parse(init.body).store, false);
      assert.equal(JSON.parse(init.body).input, "fictional example");
      return {ok:true, json: async () => ({status:"completed",steps:[{type:"model_output",content:[{type:"text",text:"Educational response."}]}]})};
    }
  });
  assert.equal(outcome.kind, "educational");
  assert.match(outcome.result, /Educational response/);
});
test("Gemini safely rejects errors or empty replies", async () => {
  await assert.rejects(analyzeWithGemini("fictional example", {apiKey:"",model:"test",fetchImpl:async()=>{}}));
  await assert.rejects(analyzeWithGemini("fictional example", {apiKey:"test",model:"test",fetchImpl:async()=>({ok:false})}));
});
test("password and token helpers", async () => {
  assert.equal(validUsername("demo_user"), true);
  assert.equal(validUsername("a b"), false);
  assert.equal(validPassword("short"), false);
  const hash = await hashPassword("example-password-123");
  assert.equal(await verifyPassword("example-password-123",hash),true);
  assert.equal(await verifyPassword("different-password",hash),false);
  assert.notEqual(hash, "example-password-123");
  const token = newToken();
  assert.equal(token.length,64);
  assert.notEqual(token,hashToken(token));
});

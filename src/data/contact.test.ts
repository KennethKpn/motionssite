import assert from "node:assert/strict";
import test from "node:test";
import { createContactMailto } from "./contact";

test("creates a mailto draft with the sender details and message", () => {
  const uri = new URL(
    createContactMailto(
      {
        name: "  Awa  ",
        email: "awa@example.com",
        message: "  Parlons de mon application.  ",
      },
      "kenneth@example.com"
    )
  );

  assert.equal(uri.protocol, "mailto:");
  assert.equal(uri.pathname, "kenneth@example.com");

  const params = new URLSearchParams(uri.search);
  assert.equal(
    params.get("subject"),
    "Prise de contact — Portfolio de KPANOU Kenneth"
  );

  const body = params.get("body") ?? "";
  assert.match(body, /Parlons de mon application\./);
  assert.match(body, /Nom : Awa/);
  assert.match(body, /Adresse e-mail : awa@example\.com/);
});

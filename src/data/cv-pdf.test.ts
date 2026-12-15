import assert from "node:assert/strict";
import test from "node:test";
import { Buffer } from "node:buffer";
import { makePdf } from "../../api/cv";

test("the portfolio CV endpoint generates a valid, one-page PDF", () => {
  const pdf = makePdf();
  assert.ok(Buffer.isBuffer(pdf));
  const source = pdf.toString("latin1");

  assert.equal(source.slice(0, 8), "%PDF-1.7");
  assert.match(source, /\/Count 1/);
  assert.match(source, /\/BaseFont \/Helvetica/);
  assert.match(source, /\/BaseFont \/Helvetica-Bold/);
  assert.match(source, /KPANOU/);
  assert.match(source, /EPITNET/);
  assert.match(source, /Devconnect/);
  assert.match(source, /ESGIS/);
  assert.match(source, /%%EOF/);
  assert.ok(pdf.length > 7000 && pdf.length < 50000);
});

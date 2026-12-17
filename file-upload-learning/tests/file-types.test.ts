import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanOriginalFilename,
  hasValidSignature,
  isAllowedUpload,
  storedExtensionFor,
} from "../src/lib/file-types";


test("accepts a JPEG when MIME and extension agree", () => {
  assert.equal(isAllowedUpload("portrait.jpeg", "image/jpeg"), true);
});
test("rejects wrong extension / MIME combination", () => {
  assert.equal(isAllowedUpload("malware.exe", "image/png"), false);
  assert.equal(isAllowedUpload("notes.txt", "text/plain"), false);
});
test("stored extension comes from allowlisted MIME, not filename", () => {
  assert.equal(storedExtensionFor("image/jpeg"), ".jpg");
});
test("recognizes PNG magic bytes", () => {
  assert.equal(hasValidSignature(Uint8Array.from([137,80,78,71,13,10,26,10]), "image/png"), true);
  assert.equal(hasValidSignature(new TextEncoder().encode("fake png"), "image/png"), false);
});
test("recognizes PDF magic bytes", () => {
  assert.equal(hasValidSignature(new TextEncoder().encode("%PDF-1.7"), "application/pdf"), true);
});
test("does not trust path separators in original names", () => {
  assert.equal(cleanOriginalFilename("../../reports/file.pdf"), "file.pdf");
  assert.equal(cleanOriginalFilename("C:\\temp\\notes.pdf"), "notes.pdf");
});

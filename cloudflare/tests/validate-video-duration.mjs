import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workerSource = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const moduleUrl = "data:text/javascript;base64," + Buffer.from(
  workerSource + "\nexport { validateIsoBmffVideoDuration };"
).toString("base64");
const { validateIsoBmffVideoDuration } = await import(moduleUrl);

function box(type, payload) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(8 + payload.length, 0);
  header.write(type, 4, 4, "ascii");
  return Buffer.concat([header, payload]);
}

function makeMp4(seconds, { includeMovieHeader = true } = {}) {
  const ftyp = box("ftyp", Buffer.from("isom\0\0\0\0", "binary"));
  const parts = [];
  if (includeMovieHeader) {
    const mvhd = Buffer.alloc(20);
    mvhd.writeUInt8(0, 0);       // version 0
    mvhd.writeUInt32BE(1000, 12);
    mvhd.writeUInt32BE(Math.round(seconds * 1000), 16);
    parts.push(box("mvhd", mvhd));
  }
  return new File([ftyp, box("moov", Buffer.concat(parts))], "sample.mp4", {
    type: "video/mp4"
  });
}

assert.equal(await validateIsoBmffVideoDuration(makeMp4(60)), 60);
await assert.rejects(
  () => validateIsoBmffVideoDuration(makeMp4(60.01)),
  /must not exceed 60 seconds/
);
await assert.rejects(
  () => validateIsoBmffVideoDuration(makeMp4(0, { includeMovieHeader: false })),
  /duration metadata is missing/
);
await assert.rejects(
  () => validateIsoBmffVideoDuration(new File(["not an MP4"], "fake.mp4", { type: "video/mp4" })),
  /Invalid MP4\/MOV container/
);

console.log("Server-side MP4/MOV duration tests passed (60s accepted; >60s and invalid metadata rejected).");

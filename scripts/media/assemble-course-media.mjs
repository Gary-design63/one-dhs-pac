import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

// The same six sets of media supply both review applications. Reconstruct
// the original bytes before Next runs, keeping repository parts out of public/.
const root = "course-media";
const manifest = JSON.parse(await readFile(join(root, "index.json"), "utf8"));
let total = 0;
for (const { key, parts, files } of manifest) {
  if (!/^[a-z0-9-]+\/[a-zA-Z0-9.-]+$/.test(key) || key.includes(".."))
    throw new Error("Invalid course media key");
  const data = Buffer.concat(await Promise.all(Array.from({length:parts}, (_, i) =>
    readFile(join(root, key + ".part" + (i+1))))));
  let pos = 0;
  for (const { path, bytes, sha256 } of files) {
    if (!/^[a-z0-9-]+\/(Audio|media)\/[a-zA-Z0-9.-]+$/.test(path) || path.includes(".."))
      throw new Error("Invalid course media path");
    const file = data.subarray(pos, pos+bytes);
    if (file.length !== bytes || createHash("sha256").update(file).digest("hex") !== sha256)
      throw new Error("Course media failed its integrity check: " + path);
    const dest = join("public", "learning", path);
    await mkdir(dirname(dest), {recursive:true});
    await writeFile(dest, file);
    pos += bytes;
    total++;
  }
  if (pos !== data.length) throw new Error("Extra data in course media: " + key);
}
console.log("Reassembled and verified " + total + " course media files.");

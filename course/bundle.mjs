import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const css = execFileSync(
  "node_modules/.bin/tailwindcss",
  ["-i", "style.css", "--content", "app.jsx,labs.jsx", "--minify"],
  { encoding: "utf8" },
);
const notebook = fs.readFileSync("notebook.css", "utf8");
const fonts = fs
  .readFileSync("node_modules/@fontsource-variable/geist/index.css", "utf8")
  .split("/* geist-vietnamese")[1]
  .split("*/")
  .slice(1)
  .join("*/")
  .replace(
    /url\(\.\/files\/(.*?)\)/g,
    (_, f) =>
      "url(data:font/woff2;base64," +
      fs
        .readFileSync("node_modules/@fontsource-variable/geist/files/" + f)
        .toString("base64") +
      ")",
  );
const js = (
  await build({
    entryPoints: ["app.jsx"],
    bundle: true,
    minify: true,
    write: false,
    legalComments: "inline",
    define: { "process.env.NODE_ENV": '"production"' },
  })
).outputFiles[0].text;
const licenses = [
  "@fontsource-variable/geist",
  "@radix-ui/react-icons",
  "react",
  "react-dom",
  "framer-motion",
]
  .map((pkg) => {
    let dir = "node_modules/" + pkg + "/",
      f = fs.readdirSync(dir).find((x) => /^license/i.test(x));
    return pkg + "\n" + fs.readFileSync(dir + f, "utf8");
  })
  .join("\n");
fs.writeFileSync(
  "reader.html",
  '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Applied AI Lab · 30 ngày thực hành</title><style>' +
    fonts +
    css +
    notebook +
    '</style></head><body><div id="root">Đang mở bài học…</div><script type="application/json" id="pack">__PACK_JSON__</script><script>' +
    js.replaceAll("</script", "<\\/script") +
    "</script><!--" +
    licenses +
    "--></body></html>",
);
execFileSync("python3", ["-m", "course.build"], { cwd: ".." });
fs.copyFileSync("index.html", "../docs/index.html");

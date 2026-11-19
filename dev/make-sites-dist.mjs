import { readFileSync, writeFileSync, renameSync } from "node:fs";
import path from "node:path";

const dist = path.resolve(process.argv[2] || "sites-dist");
const routes = ["/screen", "/fraud", "/chat", "/doc"];

renameSync(path.join(dist, "index.html"), path.join(dist, "home.html"));

const loader = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><script>
(function () {
  var p = location.pathname.replace(/\\/+$/, "") || "/";
  var file = ${JSON.stringify(routes)}.indexOf(p) !== -1 ? p + ".html" : "/home.html";
  var x = new XMLHttpRequest();
  x.open("GET", file, false);
  x.send();
  document.open();
  document.write(x.responseText);
  document.close();
})();
</script></head><body></body></html>
`;
writeFileSync(path.join(dist, "index.html"), loader);
console.log("sites-dist loader written, routes:", routes.join(", "));
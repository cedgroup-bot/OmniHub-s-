import { readFileSync, readdirSync } from "node:fs";
import { join, extname } from "node:path";

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies };
const adDependency = /admob|google-mobile-ads|facebook-audience-network|applovin|unity-ads|ironsource|startapp|vungle|chartboost|adcolony|inmobi|mopub|pangle/i;
const blockedSource = [
  /googleads\\.g\\.doubleclick\\.net/i,
  /googlesyndication\\.com/i,
  /facebook\\.com\\/audiencenetwork/i,
  /applovin\\.com/i,
  /unityads\\.unity3d\\.com/i,
  /ironsrc\\.com/i,
  /\b(admob|adview|adunit|adsbygoogle|googletagservices)\b/i
];
const failures = [];
for (const name of Object.keys(deps)) {
  if (adDependency.test(name)) failures.push("Advertising dependency: " + name);
}
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if ([".js", ".mjs", ".html", ".css"].includes(extname(entry.name))) {
      const source = readFileSync(path, "utf8");
      for (const pattern of blockedSource) {
        if (pattern.test(source)) failures.push("Advertising integration marker found in " + path);
      }
    }
  }
}
walk(join(root, "src"));
const html = readFileSync(join(root, "index.html"), "utf8");
for (const pattern of blockedSource) {
  if (pattern.test(html)) failures.push("Advertising integration marker found in index.html");
}
if (failures.length) {
  console.error("OmniHub ad-free check failed:");
  for (const failure of failures) console.error(" - " + failure);
  process.exit(1);
}
console.log("OmniHub ad-free check passed: no known ad SDKs or ad-network integrations found.");

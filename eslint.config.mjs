import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    // The drawn character is a finished asset, so it is kept exactly as delivered.
    "components/mascot/doc-buddy.js",
  ]),
]);

export default eslintConfig;

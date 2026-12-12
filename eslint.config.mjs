import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
   ...nextVitals,
   js.configs.recommended,
   {
      rules: {
         "react/no-unescaped-entities": "warn",
         "no-unused-vars": "off",
         // TypeScript already reports real redeclarations; the core rule misfires on overloads
         "no-redeclare": "off",
         // new React Compiler-oriented rule in eslint-plugin-react-hooks v7; surfaced, not blocking
         "react-hooks/set-state-in-effect": "warn",
      },
   },
   globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

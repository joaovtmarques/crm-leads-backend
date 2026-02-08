/* eslint-disable */
const js = require("@eslint/js");
const tseslint = require("typescript-eslint");

module.exports = [
  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: "./tsconfig.eslint.json",
        tsconfigRootDir: __dirname,
        sourceType: "module",
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off", // <-- AQUI
      semi: ["error", "always"],
      quotes: ["error", "double"],
      "comma-dangle": "off",
      "no-trailing-spaces": "error",
    },
  },

  {
    files: ["eslint.config.cjs"],
    rules: {
      "no-undef": "off",
    },
  },
];

/* eslint-disable */
const js = require("@eslint/js");
const tseslint = require("typescript-eslint");

module.exports = [
  {
    files: ["eslint.config.cjs"],
    languageOptions: {
      env: {
        node: true,
      },
    },
    rules: {
      "no-undef": "off",
      "@typescript-eslint/no-unused-vars": "off",
    },
  },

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
      semi: ["error", "always"],
      quotes: ["error", "double"],
      "comma-dangle": ["error", "always-multiline"],
      "no-trailing-spaces": "error",
    },
  },
];

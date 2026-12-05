# TypeScript

## `scripts`

```json
"dev": "tsx watch index.ts",
"build": "tsc",
"start": "node dist/index.js"
```

**What it does:** Defines the commands used to run, compile, and start the project.

**Parameters:**

| Param   | Type   | Description                                                        |
| ------- | ------ | ------------------------------------------------------------------ |
| `dev`   | string | Runs `tsx watch` on `index.ts` and restarts on file changes.       |
| `build` | string | Runs the TypeScript compiler with the project `tsconfig.json`.     |
| `start` | string | Runs the compiled entry file `dist/index.js` with Node.js.         |

**In this code:** The `dev` script names `index.ts`, but the source entry file in this project is `src/index.ts`.

---

## `devDependencies`

```json
"@types/express": "^5.0.6",
"@types/node": "^26.6.11",
"tsx": "^4.23.15",
"typescript": "^7.0.2"
```

**What it does:** Lists the packages needed to compile and run the TypeScript code during development.

**Parameters:**

| Param            | Type   | Description                                                    |
| ---------------- | ------ | -------------------------------------------------------------- |
| `@types/express` | string | Type definitions for `express`, including `Request` and `Response`. |
| `@types/node`    | string | Type definitions for Node.js built-in modules and globals.     |
| `tsx`            | string | Runs TypeScript files directly and watches for changes.        |
| `typescript`     | string | Provides the `tsc` compiler used by the `build` script.        |

**In this code:** These packages give the editor and `tsc` the Express and Node.js types, and provide the tools used by the npm scripts.

---

## `compilerOptions`

```json
"rootDir": "./src",
"outDir": "./dist",
"module": "es6",
"target": "esnext",
"types": [],
"sourceMap": true,
"declaration": true,
"declarationMap": true,
"noUncheckedIndexedAccess": true,
"exactOptionalPropertyTypes": true,
"strict": true,
"jsx": "react-jsx",
"verbatimModuleSyntax": true,
"isolatedModules": true,
"noUncheckedSideEffectImports": true,
"moduleDetection": "force",
"skipLibCheck": true
```

**What it does:** Tells `tsc` where to read and write files, which JavaScript version to output, and which type checks to enable.

**Parameters:**

| Param                        | Type    | Description                                                             |
| ---------------------------- | ------- | ----------------------------------------------------------------------- |
| `rootDir`                    | string  | Sets `./src` as the root of the input files.                            |
| `outDir`                     | string  | Writes compiled files to `./dist`.                                      |
| `module`                     | string  | Emits ES module syntax.                                                 |
| `target`                     | string  | Emits modern JavaScript without downleveling.                           |
| `types`                      | array   | Empty array, so type packages are not included automatically.           |
| `sourceMap`                  | boolean | Emits `.map` files for debugging.                                       |
| `declaration`                | boolean | Emits `.d.ts` type declaration files.                                   |
| `declarationMap`             | boolean | Emits maps for the declaration files.                                   |
| `noUncheckedIndexedAccess`   | boolean | Adds `undefined` to values read by index.                               |
| `exactOptionalPropertyTypes` | boolean | Keeps optional properties from accepting `undefined` unless allowed.    |
| `strict`                     | boolean | Enables all strict type checking options.                               |
| `jsx`                        | string  | Sets the JSX transform to `react-jsx`.                                  |
| `verbatimModuleSyntax`       | boolean | Keeps `import type` and value imports separate in the output.           |
| `isolatedModules`            | boolean | Makes each file safe to compile on its own.                             |
| `noUncheckedSideEffectImports` | boolean | Reports side-effect imports that cannot be resolved.                  |
| `moduleDetection`            | string  | Treats every file as a module.                                          |
| `skipLibCheck`               | boolean | Skips type checking of declaration files.                               |

**In this code:** `tsc` uses these options when the `build` script runs, and the editor uses them to show type errors.

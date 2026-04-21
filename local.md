Here’s a **complete, practical setup guide** for turning **Visual Studio Code + GitHub Copilot** into a **production-grade AI development workflow** with:

* agent pre-prompt & post-prompt strategy
* linting + formatting enforcement
* testing automation
* Sonar quality gates
* pre-commit hooks
* Copilot **Ask vs Agent vs inline workflows**
* recommended team-level structure (especially useful given your 6+ years full-stack experience)

This mirrors what strong engineering teams use in modern repos.

---

# 1️⃣ Copilot Modes in VS Code (Ask vs Agent vs Inline)

Copilot now works in **3 primary interaction styles**:

## A) Inline Mode (fastest coding)

Used when typing directly inside code.

Example:

```ts
// create a retry wrapper for axios requests
```

Copilot generates code immediately.

Best for:

* utilities
* functions
* refactoring snippets
* DTOs
* tests

---

## B) Ask Mode (context-aware Q&A)

Open:

```
Cmd/Ctrl + Shift + I
```

Example:

```
Explain why this NestJS interceptor fails with async providers
```

Best for:

* debugging
* explanation
* architecture clarification
* refactor suggestions
* API usage guidance

Think:

**Ask Mode = senior teammate**

---

## C) Agent Mode (autonomous workflow executor)

Agent Mode can:

* read repo
* modify files
* run commands
* update tests
* fix lint errors
* refactor modules

Example:

```
Refactor auth module to use JWT strategy with refresh token rotation
```

Agent edits multiple files automatically.

Think:

**Agent Mode = junior developer executing tasks**

---

# 2️⃣ Pre-Prompt Strategy (Most Important Setup)

A **pre-prompt** defines how Copilot behaves across the repo.

Create:

```
.github/copilot-instructions.md
```

Example:

```md
You are working in a production-grade TypeScript monorepo.

Rules:

- Follow ESLint rules strictly
- Use functional patterns over class-based when possible
- Prefer async/await instead of promises chaining
- Avoid any type unless absolutely required
- Write unit tests for new logic
- Prefer dependency injection
- Use repository pattern for DB access
- Maintain separation of controller/service layers
```

This dramatically improves output quality.

---

# 3️⃣ Post-Prompt Strategy (Auto quality enforcement)

Post prompts validate results after generation.

Example:

```
After writing code:

- check lint errors
- ensure tests exist
- confirm typing correctness
- confirm no console.log
```

Use inside agent instructions:

```
Fix lint issues if present
```

---

# 4️⃣ VSCode Settings for Copilot Power Users

Open:

```
settings.json
```

Recommended:

```json
{
  "github.copilot.enable": true,
  "github.copilot.inlineSuggest.enable": true,
  "github.copilot.editor.enableCodeActions": true,
  "github.copilot.chat.codeGeneration.useInstructionFiles": true
}
```

Enables repo-aware instructions.

---

# 5️⃣ Linting Setup (Essential for AI workflow)

Example stack:

### Typescript

```
eslint
prettier
typescript-eslint
```

Install:

```bash
npm install -D eslint prettier eslint-config-prettier eslint-plugin-prettier
```

Example config:

`.eslintrc.json`

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ]
}
```

---

# 6️⃣ Pre-Commit Hook Setup (Auto checks before commit)

Install:

```
husky
lint-staged
```

```bash
npm install husky lint-staged --save-dev
```

Enable:

```bash
npx husky install
```

Add hook:

```
npx husky add .husky/pre-commit
```

Example:

```bash
npx lint-staged
```

---

### lint-staged config

`package.json`

```json
"lint-staged": {
  "*.{ts,js}": [
    "eslint --fix",
    "prettier --write"
  ]
}
```

Now commits fail if code is bad.

---

# 7️⃣ Testing Automation Setup

Use:

```
jest
```

Install:

```bash
npm install -D jest ts-jest @types/jest
```

Example config:

```
jest.config.ts
```

```ts
export default {
  preset: "ts-jest",
  testEnvironment: "node"
};
```

Add precommit test check:

```
npm test
```

inside husky:

```bash
npm test
```

---

# 8️⃣ Sonar Quality Gate Setup

Use:

SonarQube or
SonarCloud

Install scanner:

```bash
npm install -D sonar-scanner
```

Add:

```
sonar-project.properties
```

Example:

```
sonar.projectKey=my-project
sonar.sources=src
sonar.tests=test
sonar.javascript.lcov.reportPaths=coverage/lcov.info
```

Run:

```bash
npx sonar-scanner
```

---

# 9️⃣ Pre-Commit Pipeline Example (Production Standard)

Example workflow:

```
developer writes code
↓
copilot suggests
↓
eslint runs
↓
prettier runs
↓
jest runs
↓
sonar runs
↓
commit allowed
```

---

# 🔟 Recommended Repo Automation Structure

```
project-root
 ├── .github
 │    └── copilot-instructions.md
 ├── .husky
 │    └── pre-commit
 ├── src
 ├── tests
 ├── .eslintrc.json
 ├── prettier.config.js
 ├── jest.config.ts
 ├── sonar-project.properties
```

---

# 1️⃣1️⃣ Copilot Agent Best Practices (Senior-Level Usage)

Use prompts like:

```
Refactor this module to follow SOLID principles
```

```
Generate unit tests with edge cases
```

```
Improve performance bottlenecks
```

```
Convert callbacks to async await
```

---

# 1️⃣2️⃣ Advanced Agent Automation Example

Power prompt:

```
Scan repository

Fix:
- lint issues
- missing tests
- typing errors
- unused imports
- console logs

Then generate report
```

Agent handles everything.

---

# 1️⃣3️⃣ Team-Level Copilot Governance Setup (High-Impact)

Inside repo:

```
.github/
 ├── copilot-instructions.md
 ├── pull_request_template.md
 ├── workflows/
```

Example PR template:

```
Checklist:

[ ] tests added
[ ] lint passes
[ ] sonar passes
[ ] no console logs
```

AI follows this automatically.

---

# 1️⃣4️⃣ Real Senior Engineer Workflow Using Copilot Agent

Typical loop:

```
design feature
↓
agent scaffold module
↓
write logic inline
↓
agent generate tests
↓
agent fix lint
↓
commit
```

Extremely fast.

---

# 1️⃣5️⃣ If You're Using Node + React + Angular + NestJS Stack

I can generate a **ready-to-use enterprise copilot-optimized repo template** for your stack with:

* ESLint
* Prettier
* Husky
* Jest
* Sonar
* commit hooks
* Copilot instruction file
* CI pipeline template

Just tell me which stack combination you want as your **primary template repo** (example: NestJS + React + PostgreSQL + AWS).

// @env bun

import { afterEach, describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

// Every Git write here happens in a disposable fixture repository, never in this checkout.
const SOURCE = join(import.meta.dir, "..")
const baseEnv: Record<string, string> = {}
for (const [name, value] of Object.entries(process.env)) {
  if (value !== undefined && !name.startsWith("GIT_") && name !== "BASE") baseEnv[name] = value
}

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function temporaryRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "verify-scope-"))
  roots.push(root)
  return root
}

function run(cwd: string, command: string, args: string[], env: Record<string, string> = {}) {
  return spawnSync(command, args, { cwd, encoding: "utf8", env: { ...baseEnv, ...env } })
}

function write(root: string, path: string, content: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

// The real wrapper with stub checks that log which one ran.
function wrapperFixture(): string {
  const root = temporaryRoot()
  mkdirSync(join(root, "scripts"))
  cpSync(join(SOURCE, "scripts", "verify-scope.sh"), join(root, "scripts", "verify-scope.sh"))
  write(root, "scripts/verify.sh", 'echo "full-verify" >> calls.log\n')
  write(
    root,
    "scripts/project-starter.ts",
    'import { appendFileSync } from "node:fs"\nappendFileSync("calls.log", `starter ${Bun.argv.slice(2).join(" ")}\\n`)\n',
  )
  return root
}

function stubSelector(root: string, output: string, exitCode = 0): void {
  write(
    root,
    "scripts/ci-scope.mjs",
    `import { writeFileSync } from "node:fs"
writeFileSync("selector.json", JSON.stringify(process.argv.slice(2)))
console.log(${JSON.stringify(output)})
process.exitCode = ${exitCode}
`,
  )
}

function calls(root: string): string {
  const path = join(root, "calls.log")
  return existsSync(path) ? readFileSync(path, "utf8").trim() : ""
}

function route(root: string, mode: string, env: Record<string, string> = {}) {
  return run(root, "bash", ["scripts/verify-scope.sh", mode], env)
}

describe("verify-scope wrapper", () => {
  test.each([
    ["ci", "docs", "starter verify --docs"],
    ["ci", "full", "full-verify"],
    ["ci", "", "full-verify"],
    ["ci", "docs extra", "full-verify"],
    ["local", "docs", "starter verify --docs"],
    ["local", "full", "full-verify"],
    ["staged", "docs", "starter verify --docs"],
    ["staged", "full", "starter verify"],
    ["staged", "", "starter verify"],
  ])("%s with selector output %p runs %p", (mode, output, expected) => {
    const root = wrapperFixture()
    stubSelector(root, output)
    const result = route(root, mode, { BASE: "abc" })
    expect(result.status, result.stderr).toBe(0)
    expect(calls(root)).toBe(expected)
  })

  test("passes the base and staged arguments through", () => {
    const root = wrapperFixture()
    stubSelector(root, "full")
    const selectorArgs = () => JSON.parse(readFileSync(join(root, "selector.json"), "utf8"))
    route(root, "ci", { BASE: "abc" })
    expect(selectorArgs()).toEqual(["--base", "abc"])
    route(root, "ci")
    expect(selectorArgs()).toEqual(["--base", ""])
    route(root, "staged")
    expect(selectorArgs()).toEqual(["--staged"])
  })

  test("fails when the selector fails, is missing, or the mode is unknown", () => {
    const root = wrapperFixture()
    expect(route(root, "ci").status).not.toBe(0)
    stubSelector(root, "docs", 1)
    expect(route(root, "ci").status).not.toBe(0)
    expect(route(root, "staged").status).not.toBe(0)
    expect(route(root, "other").status).toBe(2)
    expect(calls(root)).toBe("")
  })

  test("a failing check fails the wrapper", () => {
    const root = wrapperFixture()
    stubSelector(root, "full")
    write(root, "scripts/verify.sh", "exit 3\n")
    expect(route(root, "ci").status).toBe(3)
  })
})

describe("verify-scope with the real selector", () => {
  function gitFixture() {
    const root = wrapperFixture()
    cpSync(join(SOURCE, "scripts", "ci-scope.mjs"), join(root, "scripts", "ci-scope.mjs"))
    const git = (...args: string[]): string => {
      const result = run(root, "git", args)
      expect(result.status, result.stderr).toBe(0)
      return result.stdout.trim()
    }
    git("init", "-b", "main")
    git("config", "user.name", "Verify scope fixture")
    git("config", "user.email", "fixture@example.invalid")
    write(root, "docs/guide.md", "# Guide\n")
    write(root, "skills/example/SKILL.md", "# Example\n")
    git("add", "docs", "scripts", "skills")
    git("commit", "-m", "seed")
    return { root, git, base: git("rev-parse", "HEAD") }
  }

  test.each([
    ["docs/guide.md", "starter verify --docs", "starter verify --docs"],
    ["skills/example/SKILL.md", "full-verify", "starter verify"],
    ["scripts/verify.sh", "full-verify", "starter verify"],
  ])("routes a change to %s", (path, ciChecks, stagedChecks) => {
    const { root, git, base } = gitFixture()
    appendFileSync(join(root, path), "\n# More\n")
    git("add", path)
    expect(route(root, "staged").status).toBe(0)
    expect(calls(root)).toBe(stagedChecks)
    rmSync(join(root, "calls.log"))
    git("commit", "-m", "change")
    expect(route(root, "ci", { BASE: base }).status).toBe(0)
    expect(calls(root)).toBe(ciChecks)
  })

  test("an empty, zero or unknown base runs the full checks", () => {
    const { root } = gitFixture()
    for (const base of ["", "0".repeat(40), "not-a-commit"]) {
      expect(route(root, "ci", { BASE: base }).status).toBe(0)
      expect(calls(root)).toBe("full-verify")
      rmSync(join(root, "calls.log"))
    }
  })

  test("a whitespace error in a document fails", () => {
    const { root, git } = gitFixture()
    appendFileSync(join(root, "docs/guide.md"), "\ntrailing spaces   \n")
    git("add", "docs/guide.md")
    expect(route(root, "staged").status).not.toBe(0)
    expect(calls(root)).toBe("")
  })
})

describe("starter verify --docs", () => {
  function copyCheckout(): string {
    const root = join(temporaryRoot(), "project")
    cpSync(SOURCE, root, {
      recursive: true,
      filter: (source) =>
        !source
          .slice(SOURCE.length)
          .split(/[/\\]/)
          .some((part) => [".git", "node_modules"].includes(part)),
    })
    return root
  }
  const verify = (root: string, ...options: string[]) =>
    run(root, "bun", ["scripts/project-starter.ts", "verify", ...options])

  test("skips script syntax, which the plain command still checks", () => {
    const root = copyCheckout()
    write(root, "scripts/broken.sh", "if true; then\n")
    const docs = verify(root, "--docs")
    expect(docs.status, docs.stderr).toBe(0)
    const full = verify(root)
    expect(full.status).toBe(1)
    expect(full.stderr).toContain("scripts/broken.sh failed bash syntax validation")
  })

  test("still checks links, manifests, action pins and release age", () => {
    const root = copyCheckout()
    write(root, "docs/broken.md", "# Broken\n\n[missing](nowhere.md)\n")
    write(root, ".starter/baseline.json", "{}\n")
    write(root, ".github/workflows/unpinned.yml", "uses: example/action@v1\n")
    write(root, "bunfig.toml", "")
    const result = verify(root, "--docs")
    expect(result.status).toBe(1)
    expect(result.stderr).toContain("broken local link: nowhere.md")
    expect(result.stderr).toContain(".starter/baseline.json owned_paths must be an array")
    expect(result.stderr).toContain("action is not pinned")
    expect(result.stderr).toContain("minimumReleaseAge")
  })
})

test("the local hook routes starter verification and always scans for secrets", () => {
  const hooks = readFileSync(join(SOURCE, "prek.toml"), "utf8").split("[[repos.hooks]]")
  const hook = (id: string) => hooks.find((block) => block.includes(`id = "${id}"`)) ?? ""
  expect(hook("starter-verify")).toContain('entry = "bash scripts/verify-scope.sh staged"')
  expect(hook("gitleaks-staged")).toContain('entry = "bash scripts/hooks/gitleaks-staged"')
  for (const id of ["starter-verify", "gitleaks-staged"]) {
    expect(hook(id)).toContain("always_run = true")
  }
})

describe("guardrails workflow", () => {
  const workflow = readFileSync(join(SOURCE, ".github", "workflows", "guardrails.yml"), "utf8")
  const [guardrails = "", secrets = ""] = workflow.split("\n  secrets:\n")

  test("keeps both required jobs and never skips the workflow", () => {
    expect(guardrails).toContain("\n    name: guardrails\n")
    expect(secrets).toContain("    name: secrets\n")
    expect(workflow).not.toMatch(/^\s*(?:paths|paths-ignore|if|continue-on-error):/m)
  })

  test("routes guardrails with full history and leaves the secret scan alone", () => {
    expect(guardrails).toContain("fetch-depth: 0")
    expect(guardrails).toContain(
      "BASE: ${{ github.event.pull_request.base.sha || github.event.before }}",
    )
    expect(guardrails).toContain("run: bash scripts/verify-scope.sh ci")
    expect(secrets).not.toContain("verify-scope")
    expect(secrets).toContain("betterleaks git")
  })

  test("a later push cannot cancel the checks of an earlier one", () => {
    expect(guardrails).toContain(
      "group: guardrails-${{ github.workflow }}-${{ github.event_name == 'pull_request' && github.ref || github.run_id }}",
    )
  })
})

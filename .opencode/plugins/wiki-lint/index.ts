// Turn-end lint gate for OpenCode: the counterpart of the Claude Code / Codex Stop hook.
// Runs scripts/hooks/agent-stop-lint.sh when a turn succeeds and hands violations back once.
// Plain object instead of Plugin.define (an identity function) so the repo needs no dependency.
import { execFile } from "node:child_process"
import path from "node:path"

const SOURCE = "wiki-lint"

function runGate(directory: string): Promise<{ code: number; report: string }> {
  const script = path.join(directory, "scripts/hooks/agent-stop-lint.sh")
  return new Promise((resolve) => {
    const child = execFile(
      "sh",
      [script],
      { cwd: directory, env: { ...process.env, CLAUDE_PROJECT_DIR: directory }, timeout: 120_000 },
      (error, _stdout, stderr) => {
        const code = error ? (typeof error.code === "number" ? error.code : 1) : 0
        resolve({ code, report: stderr.trim() })
      },
    )
    child.stdin?.end()
  })
}

export default {
  id: SOURCE,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async setup(ctx: any) {
    // 1 = violations handed back once, 2 = gave up and left a notice
    const state = new Map<string, number>()
    const running = new Set<string>()

    // A prompt from anyone else starts a new round.
    await ctx.session.hook(
      "prompt",
      (event: { sessionID: string; metadata?: { source?: string } }) => {
        if (event.metadata?.source !== SOURCE) state.delete(event.sessionID)
      },
    )

    const check = async (sessionID: string) => {
      const session = await ctx.session.get({ sessionID })
      // Subagents are covered by their parent's turn end.
      if (session.parentID || session.location.directory !== ctx.location.directory) return
      const { code, report } = await runGate(ctx.location.directory)
      if (code !== 2) {
        if (code === 0) state.delete(sessionID)
        else console.warn(`wiki-lint: gate failed to run (${code}) ${report}`)
        return
      }
      const round = state.get(sessionID) ?? 0
      if (round === 0) {
        state.set(sessionID, 1)
        await ctx.session.prompt({
          sessionID,
          text: `[wiki-lint] ${report}`,
          metadata: { source: SOURCE },
          delivery: "queue",
        })
      } else if (round === 1) {
        state.set(sessionID, 2)
        await ctx.session.synthetic({
          sessionID,
          text: `[wiki-lint] lint:wiki / check 위반이 남아 있습니다.\n${report}`,
          description: "wiki lint / check 위반 남음",
          metadata: { source: SOURCE },
          resume: false,
        })
      }
    }

    const controller = new AbortController()
    void (async () => {
      for await (const event of ctx.event.subscribe({
        types: ["session.execution.succeeded"],
        signal: controller.signal,
      })) {
        const sessionID: string = event.data.sessionID
        if (running.has(sessionID)) continue
        running.add(sessionID)
        void check(sessionID)
          .catch((error) => console.warn(`wiki-lint: ${error}`))
          .finally(() => running.delete(sessionID))
      }
    })().catch((error) => {
      if (!controller.signal.aborted) console.warn(`wiki-lint: ${error}`)
    })

    return () => controller.abort()
  },
}

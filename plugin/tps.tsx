/** @jsxImportSource @opentui/solid */
import type { AssistantMessage } from "@kilocode/sdk/v2"
import type { TuiPlugin, TuiPluginApi, TuiPluginModule } from "@kilocode/plugin/tui"
import { createMemo } from "solid-js"

interface TpsRecord {
  ts: number
  outputTokens: number
  elapsed: number
}

const FIVE_MIN = 5 * 60 * 1000
const FIFTEEN_MIN = 15 * 60 * 1000
function computeTps(records: TpsRecord[], now: number): { current: string; avg5: string; avg15: string } | null {
  if (records.length === 0) return null
  const last = records[records.length - 1]!
  const current = last.elapsed > 0 ? last.outputTokens / (last.elapsed / 1000) : 0

  const rec5 = records.filter((r) => r.ts >= now - FIVE_MIN)
  const sum5 = rec5.reduce((s, r) => s + r.outputTokens, 0)
  const span5 = rec5.reduce((s, r) => s + r.elapsed, 0) / 1000
  const avg5 = span5 > 0 ? sum5 / span5 : 0

  const sum15 = records.reduce((s, r) => s + r.outputTokens, 0)
  const span15 = records.reduce((s, r) => s + r.elapsed, 0) / 1000
  const avg15 = span15 > 0 ? sum15 / span15 : 0

  const fmt = (v: number) => (v >= 100 ? Math.round(v).toString() : v.toFixed(1))
  return { current: fmt(current), avg5: fmt(avg5), avg15: fmt(avg15) }
}

function View(props: { api: TuiPluginApi; session_id: string }) {
  const theme = () => props.api.theme.current
  const tpsText = createMemo(() => {
    const now = Date.now()
    const cutoff = now - FIFTEEN_MIN
    const messages = props.api.state.session.messages(props.session_id)

    const records: TpsRecord[] = messages
      .filter((item): item is AssistantMessage => item.role === "assistant")
      .map((item) => {
        const end = item.time.completed ?? 0
        const start = item.time.created
        const elapsed = end > start ? end - start : 0
        return {
          ts: end,
          outputTokens: item.tokens.output,
          elapsed,
        }
      })
      .filter((r) => r.ts >= cutoff && r.outputTokens > 0 && r.elapsed > 0)

    const tps = computeTps(records, now)
    return tps ? `TPS ${tps.current} · 5m ${tps.avg5} · 15m ${tps.avg15}` : null
  })

  return (
    <box flexDirection="row" gap={1}>
      <text fg={theme().textMuted}>{tpsText() ?? "TPS waiting for assistant output..."}</text>
    </box>
  )
}

const tui: TuiPlugin = async (api) => {
  api.slots.register({
    order: 150,
    slots: {
      sidebar_content(_ctx, props) {
        return <View api={api} session_id={props.session_id} />
      },
    },
  })
}

export default { id: "kilo:sidebar-tps", tui } satisfies TuiPluginModule

import { del, get, set } from 'idb-keyval'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { FLOWS, answeredPath, prune } from './data/flows'
import type { AnswerValue, Answers, FlowId } from './data/types'

/** 網頁版把答案存在這台裝置的 IndexedDB，不會傳到任何伺服器 */
const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name)) ?? null,
  setItem: async (name, value) => set(name, value),
  removeItem: async (name) => del(name),
}

export type FontSize = 'large' | 'xlarge'

interface State {
  fontSize: FontSize
  answers: Record<FlowId, Answers>
  setFontSize: (s: FontSize) => void
  answer: (flow: FlowId, id: string, value: AnswerValue) => void
  back: (flow: FlowId) => void
  reset: (flow: FlowId) => void
  clearAll: () => void
}

const empty = (): Record<FlowId, Answers> => ({ ltc: {}, carer: {}, disability: {}, barthel: {} })

export const useStore = create<State>()(
  persist(
    (setState) => ({
      fontSize: 'large',
      answers: empty(),
      setFontSize: (fontSize) => setState({ fontSize }),
      answer: (flow, id, value) =>
        setState((s) => ({
          answers: { ...s.answers, [flow]: prune(FLOWS[flow], { ...s.answers[flow], [id]: value }) },
        })),
      back: (flow) =>
        setState((s) => {
          const a = prune(FLOWS[flow], s.answers[flow])
          const path = answeredPath(FLOWS[flow], a)
          const last = path[path.length - 1]
          if (!last) return s
          const rest = { ...a }
          delete rest[last]
          return { answers: { ...s.answers, [flow]: rest } }
        }),
      reset: (flow) => setState((s) => ({ answers: { ...s.answers, [flow]: {} } })),
      clearAll: () => setState({ answers: empty() }),
    }),
    {
      name: 'ltc-helper',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: (s) => ({ fontSize: s.fontSize, answers: s.answers }),
    },
  ),
)

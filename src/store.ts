import { del, get, set } from 'idb-keyval'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { FLOWS, answeredPath, prune } from './data/flows'
import type { AnswerValue, Answers, FlowId } from './data/types'
import type { Income, Level } from './data/cost'

/** 網頁版把答案存在這台裝置的 IndexedDB，不會傳到任何伺服器 */
const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name)) ?? null,
  setItem: async (name, value) => set(name, value),
  removeItem: async (name) => del(name),
}

export type FontSize = 'large' | 'xlarge'

/** 費用試算的輸入 */
export interface CostInput {
  level: Level
  income?: Income
  remote: boolean
  foreignCarer?: boolean
  county: string
  remoteTown: boolean
  tripPrice: number
  trips: number
  /** 輔具：3 年內要買或租的件數 */
  aidsItems: Record<string, number>
  /** 買的價錢比補助上限多出來的錢 */
  aidsExtra: number
  /** 第二組：智慧科技輔具租金總額 */
  aidsSmart: number
  /** 輔具：第一組 4 萬或第二組 6 萬（115 年 7 月起） */
  aidsGroup: 1 | 2
  /** 照顧及專業服務：每月次數 */
  care: Record<string, number>
  /** 喘息服務：每年次數 */
  respite: Record<string, number>
}

export const defaultCost = (): CostInput => ({
  level: 4,
  remote: false,
  county: '',
  remoteTown: false,
  tripPrice: 0,
  trips: 0,
  aidsItems: {},
  aidsExtra: 0,
  aidsSmart: 0,
  aidsGroup: 1,
  care: {},
  respite: {},
})

/** 存下來的一次結果；只存答案，打開時用目前的規定重新判斷 */
export interface SavedResult {
  id: string
  flow: FlowId
  savedAt: string
  answers: Answers
}

/** 答案都照題目順序存，所以可以直接比對 */
export const sameAnswers = (a: Answers, b: Answers) => JSON.stringify(a) === JSON.stringify(b)

interface State {
  fontSize: FontSize
  answers: Record<FlowId, Answers>
  saved: SavedResult[]
  cost: CostInput
  setCost: (patch: Partial<CostInput>) => void
  resetCost: () => void
  setFontSize: (s: FontSize) => void
  answer: (flow: FlowId, id: string, value: AnswerValue) => void
  setAnswers: (flow: FlowId, answers: Answers) => void
  back: (flow: FlowId) => void
  reset: (flow: FlowId) => void
  saveResult: (flow: FlowId) => void
  removeSaved: (id: string) => void
  clearAll: () => void
}

const empty = (): Record<FlowId, Answers> => ({ ltc: {}, carer: {}, disability: {}, barthel: {}, facility: {} })

export const useStore = create<State>()(
  persist(
    (setState) => ({
      fontSize: 'large',
      answers: empty(),
      saved: [],
      cost: defaultCost(),
      setCost: (patch) => setState((s) => ({ cost: { ...s.cost, ...patch } })),
      resetCost: () => setState({ cost: defaultCost() }),
      setFontSize: (fontSize) => setState({ fontSize }),
      answer: (flow, id, value) =>
        setState((s) => ({
          answers: { ...s.answers, [flow]: prune(FLOWS[flow], { ...s.answers[flow], [id]: value }) },
        })),
      setAnswers: (flow, answers) => setState((s) => ({ answers: { ...s.answers, [flow]: prune(FLOWS[flow], answers) } })),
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
      saveResult: (flow) =>
        setState((s) => {
          const answers = prune(FLOWS[flow], s.answers[flow])
          if (s.saved.some((x) => x.flow === flow && sameAnswers(x.answers, answers))) return s
          const now = new Date()
          return { saved: [{ id: `${now.getTime()}`, flow, savedAt: now.toISOString(), answers }, ...s.saved] }
        }),
      removeSaved: (id) => setState((s) => ({ saved: s.saved.filter((x) => x.id !== id) })),
      clearAll: () => setState({ answers: empty(), saved: [], cost: defaultCost() }),
    }),
    {
      name: 'ltc-helper',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: (s) => ({ fontSize: s.fontSize, answers: s.answers, saved: s.saved, cost: s.cost }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        return { ...current, ...p, answers: { ...empty(), ...p.answers }, cost: { ...defaultCost(), ...p.cost } }
      },
    },
  ),
)

export type YesNo = 'yes' | 'no' | 'unsure'
export type AnswerValue = YesNo | string | number
export type Answers = Record<string, AnswerValue | undefined>

export interface ChoiceOption {
  value: string
  label: string
  /** 小字補充 */
  hint?: string
}

export interface Question {
  id: string
  text: string
  /** 問題下方的白話說明 */
  hint?: string
  kind: 'yesno' | 'choice' | 'number'
  /** 是/否題是否顯示「不確定」 */
  allowUnsure?: boolean
  options?: ChoiceOption[]
  unit?: string
  min?: number
  max?: number
  placeholder?: string
}

export interface Flow {
  id: FlowId
  title: string
  questions: Record<string, Question>
  /** 依目前的答案，回傳下一題的 id；全部答完回傳 null */
  next: (a: Answers) => string | null
}

export type FlowId = 'ltc' | 'carer' | 'disability' | 'barthel' | 'facility'

export interface Source {
  title: string
  url: string
}

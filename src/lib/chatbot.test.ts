import { describe, expect, it } from 'vitest'
import { AUTHORITIES } from '../data/authorities'
import { getAllExams } from '../data/exams'
import { makeT } from '../i18n'
import { answerQuestion } from './chatbot'

const exams = getAllExams()
const ask = (q: string, lang: 'en' | 'ta' = 'en') => answerQuestion(q, { exams, authorities: AUTHORITIES, lang, t: makeT(lang) })

describe('ExamBuddy', () => {
  it('refuses to handle passwords / OTPs', () => {
    expect(ask('my otp is 123456').text).toMatch(/never share/i)
  })
  it('lists open applications with detail links', () => {
    const r = ask('Which applications are open now?')
    expect(r.links.length).toBeGreaterThan(0)
    expect(r.links.every((l) => l.to?.startsWith('/exams/'))).toBe(true)
  })
  it('gives the published deadline and the caution for a named exam', () => {
    const r = ask('last date for Bank Clerical')
    expect(r.text).toMatch(/Published last date/)
  })
  it('says information is unavailable instead of inventing it', () => {
    const r = ask('documents for Group 4 Services')
    expect(r.text).toMatch(/not available in our records/i)
  })
  it('answers in Tamil', () => {
    const r = ask('வயது தளர்வு என்றால் என்ன?', 'ta')
    expect(r.text).toMatch(/வயது தளர்வு/)
  })
  it('never offers a clickable link for placeholder sample sources', () => {
    const r = ask('official link for Bank Clerical')
    expect(r.links.every((l) => !l.href)).toBe(true)
  })
  it('handles unknown queries gracefully', () => {
    expect(ask('qqqzzz').text).toMatch(/could not find/i)
  })
})

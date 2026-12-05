import { describe, expect, it } from 'vitest'
import { hasMessage } from '../i18n/index.js'
import { CHAPTERS, chaptersBefore, DOMAINS, getSkill, SKILLS, SUBJECTS } from './taxonomy.js'

describe('taxonomia', () => {
  it('are id-uri unice pentru skill-uri și capitole', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length)
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length)
  })

  it('fiecare skill aparține unui domeniu existent, iar fiecare domeniu unei materii', () => {
    const domainIds = new Set(DOMAINS.map((d) => d.id))
    const subjectIds = new Set(SUBJECTS.map((s) => s.id))
    for (const skill of SKILLS) expect(domainIds.has(skill.domain)).toBe(true)
    for (const domain of DOMAINS) expect(subjectIds.has(domain.subject)).toBe(true)
  })

  it('are etichete în română pentru tot', () => {
    for (const s of SUBJECTS) expect(hasMessage(`subject.${s.id}`)).toBe(true)
    for (const d of DOMAINS) expect(hasMessage(`domain.${d.id}`)).toBe(true)
    for (const c of CHAPTERS) expect(hasMessage(`chapter.${c.id}`)).toBe(true)
    for (const s of SKILLS) expect(hasMessage(`skill.${s.id}`), s.id).toBe(true)
  })

  it('chaptersBefore întoarce capitolele anterioare, în ordine', () => {
    expect(chaptersBefore('g2.to100')).toEqual([])
    expect(chaptersBefore('g2.borrow').map((c) => c.id)).toEqual(['g2.to100', 'g2.to1000'])
  })

  it('getSkill aruncă eroare pentru un skill necunoscut', () => {
    expect(getSkill('math.g2.add100.carry').chapter).toBe('g2.to100')
    expect(() => getSkill('math.g9.nimic')).toThrow()
  })
})

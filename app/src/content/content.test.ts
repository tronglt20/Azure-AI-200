import { describe, expect, it } from 'vitest'
import { flows } from './flows'
import { linkById, links } from './links'
import { serviceById, services } from './services'

describe('nội dung bản đồ', () => {
  it('không trùng id', () => {
    expect(serviceById.size).toBe(services.length)
    expect(linkById.size).toBe(links.length)
  })

  it('mọi đường nối trỏ đến dịch vụ có thật', () => {
    for (const l of links) {
      expect(serviceById.has(l.from), `${l.id}: ${l.from}`).toBe(true)
      expect(serviceById.has(l.to), `${l.id}: ${l.to}`).toBe(true)
    }
  })

  it('mọi bước dùng đường nối có thật và mở một đầu của đường đó', () => {
    for (const flow of flows)
      for (const step of flow.steps) {
        const link = linkById.get(step.link)
        expect(link, `${flow.id}: ${step.link}`).toBeDefined()
        expect([link!.from, link!.to], `${flow.id}: ${step.link}`).toContain(step.focus)
      }
  })

  it('domain 1 có đủ bẫy, CLI và C#', () => {
    for (const s of services.filter((s) => s.domain === 'containers')) {
      expect(s.traps.length, s.id).toBeGreaterThanOrEqual(3)
      expect(s.cli, s.id).toBeTruthy()
      expect(s.csharp, s.id).toBeTruthy()
    }
  })

  it('dịch vụ trong đề chưa đủ nội dung phải ghi tuần học', () => {
    for (const s of services.filter((s) => s.domain && !s.cli)) expect(s.week, s.id).toBeTypeOf('number')
  })
})

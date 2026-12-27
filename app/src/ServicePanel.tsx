import { useState } from 'react'
import { domains } from './content/domains'
import { links } from './content/links'
import { serviceById } from './content/services'
import type { Service } from './content/types'
import { RichText } from './RichText'

interface Props {
  service: Service
  understood: boolean
  onToggleUnderstood: () => void
  onSelect: (id: string) => void
}

export function ServicePanel({ service, understood, onToggleUnderstood, onSelect }: Props) {
  const related = links.filter((l) => l.from === service.id || l.to === service.id)
  const domain = service.domain && domains[service.domain]

  return (
    <article className="panel" data-domain={service.domain ?? 'none'}>
      <header>
        <p className="domain">{domain ? `${domain.name}, ${domain.weight} đề thi` : 'Thành phần phụ, không nằm riêng trong đề'}</p>
        <h2>{service.name}</h2>
        <p>
          <RichText text={service.what} />
        </p>
      </header>

      <section className="ticket">
        <h3>Nếu đây là bếp nhà hàng</h3>
        <p>{service.kitchen}</p>
      </section>

      <section>
        <h3>Liên kết</h3>
        <ul className="related">
          {related.map((l) => {
            const outgoing = l.from === service.id
            const other = serviceById.get(outgoing ? l.to : l.from)!
            return (
              <li key={l.id}>
                <button type="button" data-domain={other.domain ?? 'none'} onClick={() => onSelect(other.id)}>
                  {outgoing ? 'Đến' : 'Từ'} {other.name}
                </button>
                <span>{l.why}</span>
              </li>
            )
          })}
        </ul>
      </section>

      {service.traps.length > 0 && (
        <section>
          <h3>Bẫy trong đề</h3>
          <ul className="traps">
            {service.traps.map((t) => (
              <li key={t}>
                <RichText text={t} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {service.cli && <Code title="Lệnh Azure CLI" code={service.cli} />}
      {service.csharp && <Code title="Ví dụ C#" code={service.csharp} />}
      {service.week && <p className="later">Nội dung chi tiết sẽ được thêm khi học đến tuần {service.week}.</p>}

      <AskBox key={service.id} service={service} />

      {service.domain && (
        <button type="button" className="understood" aria-pressed={understood} onClick={onToggleUnderstood}>
          {understood ? 'Đã hiểu ✓' : 'Đánh dấu đã hiểu'}
        </button>
      )}
    </article>
  )
}

function Code({ title, code }: { title: string; code: string }) {
  return (
    <details>
      <summary>{title}</summary>
      <CopyButton text={code} label="Copy" />
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </details>
  )
}

/** Soạn sẵn câu hỏi kèm ngữ cảnh để dán vào chat với Claude. App không gọi API nào. */
function AskBox({ service }: { service: Service }) {
  const [question, setQuestion] = useState('')
  const asked = question.trim() || `Giải thích thêm về ${service.name}, kèm một tình huống kiểu đề thi.`
  const text = `Mình đang xem ${service.name} (${service.role}) trong app Bản đồ AI-200.\n\nCâu hỏi: ${asked}`

  return (
    <section className="ask">
      <label htmlFor="question">Hỏi Claude về {service.name}</label>
      <textarea
        id="question"
        rows={2}
        value={question}
        placeholder="Ví dụ: khi nào không nên dùng nó?"
        onChange={(e) => setQuestion(e.target.value)}
      />
      <CopyButton text={text} label="Copy câu hỏi" />
      <small>Dán vào chat với Claude để nhận câu trả lời.</small>
    </section>
  )
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'done' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('done')
    } catch {
      setStatus('failed')
    }
    setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">
        {status === 'done' ? 'Đã copy' : status === 'failed' ? 'Trình duyệt chặn copy' : label}
      </span>
    </button>
  )
}

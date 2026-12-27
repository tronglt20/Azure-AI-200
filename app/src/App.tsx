import { useEffect, useRef, useState } from 'react'
import { domains } from './content/domains'
import { flows } from './content/flows'
import { serviceById, services } from './content/services'
import { useProgress } from './progress'
import { RichText } from './RichText'
import { ServiceMap } from './ServiceMap'
import { ServicePanel } from './ServicePanel'

const examServices = services.filter((s) => s.domain)

export function App() {
  const [selected, setSelected] = useState('containerapps')
  const [position, setPosition] = useState<{ flow: string; step: number } | null>(null)
  const { understood, toggle } = useProgress()
  const side = useRef<HTMLElement>(null)

  const flow = flows.find((f) => f.id === position?.flow)
  const step = position && flow?.steps[position.step]

  useEffect(() => {
    side.current?.scrollTo({ top: 0 })
  }, [selected])

  function goTo(flowId: string, index: number) {
    const target = flows.find((f) => f.id === flowId)!.steps[index]
    setPosition({ flow: flowId, step: index })
    setSelected(target.focus)
  }

  function select(id: string) {
    // Bấm sang dịch vụ khác thì rời luồng để thấy mọi liên kết của dịch vụ đó.
    if (id !== selected) setPosition(null)
    setSelected(id)
  }

  const done = examServices.filter((s) => understood.has(s.id)).length

  return (
    <div className="app">
      <header className="top">
        <h1>Bản đồ AI-200</h1>
        <p>Một chatbot hỏi đáp tài liệu, chạy bằng các dịch vụ có trong đề thi.</p>
        <div className="progress">
          <progress value={done} max={examServices.length} aria-label="Tiến độ" />
          <span>
            Đã hiểu {done}/{examServices.length}
          </span>
        </div>
      </header>

      <nav className="flows" aria-label="Các luồng">
        <button type="button" aria-pressed={!flow} onClick={() => setPosition(null)}>
          Khám phá tự do
        </button>
        {flows.map((f) => (
          <button key={f.id} type="button" aria-pressed={f.id === flow?.id} onClick={() => goTo(f.id, 0)}>
            {f.name}
          </button>
        ))}
      </nav>

      <main className="map">
        <div className="viewport">
          <div className="canvas">
            <ServiceMap
              selected={selected}
              activeLink={step ? step.link : null}
              understood={understood}
              onSelect={select}
            />
          </div>
        </div>
        <div className="stepper" aria-live="polite">
          {flow && position && step ? (
            <>
              <button type="button" disabled={position.step === 0} onClick={() => goTo(flow.id, position.step - 1)}>
                Trước
              </button>
              <p>
                <b>
                  Bước {position.step + 1}/{flow.steps.length}
                </b>{' '}
                <RichText text={step.text} />
              </p>
              <button
                type="button"
                className="next"
                onClick={() => (position.step + 1 < flow.steps.length ? goTo(flow.id, position.step + 1) : setPosition(null))}
              >
                {position.step + 1 < flow.steps.length ? 'Tiếp' : 'Xong'}
              </button>
            </>
          ) : (
            <ul className="legend">
              {Object.entries(domains).map(([id, d]) => (
                <li key={id} data-domain={id}>
                  {d.name}
                </li>
              ))}
              <li className="hint">Bấm một dịch vụ để xem giải thích, hoặc chọn một luồng ở trên để đi từng bước.</li>
            </ul>
          )}
        </div>
      </main>

      <aside ref={side} aria-label="Giải thích">
        <ServicePanel
          service={serviceById.get(selected)!}
          understood={understood.has(selected)}
          onToggleUnderstood={() => toggle(selected)}
          onSelect={select}
        />
      </aside>
    </div>
  )
}

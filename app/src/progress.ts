import { useEffect, useState } from 'react'

const KEY = 'ai200.understood'

function load(): Set<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [])
  } catch {
    return new Set()
  }
}

/** Các dịch vụ đã đánh dấu "đã hiểu", lưu trong trình duyệt. */
export function useProgress() {
  const [understood, setUnderstood] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...understood]))
    } catch {
      // Trình duyệt chặn localStorage: vẫn dùng được, chỉ không nhớ sau khi đóng.
    }
  }, [understood])

  const toggle = (id: string) =>
    setUnderstood((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return { understood, toggle }
}

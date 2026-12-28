export type Domain = 'containers' | 'data' | 'messaging' | 'ops'

export interface Service {
  id: string
  name: string
  /** Vai trò trong chatbot, hiện ngay dưới tên trên sơ đồ. */
  role: string
  /** null: thành phần phụ, không nằm trong đề AI-200. */
  domain: Domain | null
  position: { x: number; y: number }
  what: string
  kitchen: string
  traps: string[]
  cli?: string
  csharp?: string
  /** Tuần học trong lộ trình, dùng cho dịch vụ chưa có nội dung đầy đủ. */
  week?: number
}

export type Side = 'top' | 'right' | 'bottom' | 'left'

export interface Link {
  id: string
  from: string
  to: string
  fromSide: Side
  toSide: Side
  /** Nhãn ngắn trên đường nối. */
  label: string
  /** Đặt nhãn sát một đầu khi nhiều đường gặp nhau. Mặc định ở giữa. */
  labelAt?: 'from' | 'to'
  /** Vì sao hai dịch vụ nối với nhau. */
  why: string
}

export interface Step {
  link: string
  /** Dịch vụ được mở ở khung bên cạnh khi tới bước này. */
  focus: string
  text: string
}

export interface Flow {
  id: string
  name: string
  steps: Step[]
}

import type { Domain } from './types'

export const domains: Record<Domain, { name: string; weight: string }> = {
  containers: { name: 'Containers', weight: '20–25%' },
  data: { name: 'Data cho AI', weight: '25–30%' },
  messaging: { name: 'Kết nối dịch vụ', weight: '20–25%' },
  ops: { name: 'Bảo mật và giám sát', weight: '20–25%' },
}

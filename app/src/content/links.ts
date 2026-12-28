import type { Link } from './types'

export const links: Link[] = [
  { id: 'user-web', from: 'user', to: 'appservice', fromSide: 'right', toSide: 'left', label: 'mở trang', why: 'Nhân viên mở trang chatbot chạy trên App Service.' },
  { id: 'web-api', from: 'appservice', to: 'containerapps', fromSide: 'right', toSide: 'left', label: 'gửi câu hỏi', why: 'Trang web gửi câu hỏi đến chat API trên Container Apps.' },
  { id: 'web-blob', from: 'appservice', to: 'blob', fromSide: 'bottom', toSide: 'top', label: 'gửi file', why: 'File nhân viên gửi lên được lưu vào Blob Storage.' },

  { id: 'acr-web', from: 'acr', to: 'appservice', fromSide: 'bottom', toSide: 'top', label: 'kéo image', why: 'App Service kéo image của trang web từ ACR.' },
  { id: 'acr-api', from: 'acr', to: 'containerapps', fromSide: 'right', toSide: 'left', labelAt: 'from', label: 'kéo image', why: 'Container Apps kéo image của API và worker từ ACR.' },
  { id: 'acr-aks', from: 'acr', to: 'aks', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'kéo image', why: 'AKS kéo image của model embedding từ ACR, cần quyền AcrPull.' },

  { id: 'api-redis', from: 'containerapps', to: 'redis', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'đã hỏi chưa?', why: 'API xem câu hỏi này đã có câu trả lời trong cache chưa.' },
  { id: 'api-aks', from: 'containerapps', to: 'aks', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'đổi thành vector', why: 'API và worker gọi model embedding trên AKS để đổi chữ thành vector.' },
  { id: 'api-postgres', from: 'containerapps', to: 'postgres', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'tìm và lưu vector', why: 'API tìm các đoạn tài liệu gần nghĩa nhất. Worker lưu đoạn mới vào đây.' },
  { id: 'api-llm', from: 'containerapps', to: 'llm', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'câu hỏi + tài liệu', why: 'API gửi câu hỏi kèm các đoạn tài liệu tìm được cho model.' },
  { id: 'api-cosmos', from: 'containerapps', to: 'cosmos', fromSide: 'right', toSide: 'left', labelAt: 'to', label: 'lưu hội thoại', why: 'API lưu câu hỏi và câu trả lời để lần sau nối tiếp cuộc trò chuyện.' },

  { id: 'blob-eventgrid', from: 'blob', to: 'eventgrid', fromSide: 'bottom', toSide: 'top', label: 'có file mới', why: 'Blob Storage phát sự kiện mỗi khi có file mới.' },
  { id: 'eventgrid-functions', from: 'eventgrid', to: 'functions', fromSide: 'right', toSide: 'left', label: 'gọi function', why: 'Event Grid chuyển sự kiện đến function đã đăng ký.' },
  { id: 'functions-servicebus', from: 'functions', to: 'servicebus', fromSide: 'right', toSide: 'left', label: 'thêm việc', why: 'Function kiểm tra file rồi đưa một việc cần làm vào queue.' },
  { id: 'servicebus-keda', from: 'servicebus', to: 'keda', fromSide: 'left', toSide: 'right', labelAt: 'to', label: 'độ dài queue', why: 'KEDA theo dõi số message đang chờ trong queue.' },
  { id: 'keda-api', from: 'keda', to: 'containerapps', fromSide: 'top', toSide: 'bottom', label: 'thêm replica', why: 'KEDA tăng hoặc giảm số replica của worker trên Container Apps.' },
  { id: 'servicebus-api', from: 'servicebus', to: 'containerapps', fromSide: 'left', toSide: 'right', labelAt: 'from', label: 'nhận việc', why: 'Worker trên Container Apps lấy từng message ra xử lý.' },

  { id: 'keyvault-api', from: 'keyvault', to: 'containerapps', fromSide: 'left', toSide: 'left', labelAt: 'from', label: 'secret', why: 'App lấy secret bằng managed identity, không lưu mật khẩu trong code.' },
  { id: 'appconfig-api', from: 'appconfig', to: 'containerapps', fromSide: 'bottom', toSide: 'top', label: 'cấu hình', why: 'App đọc cấu hình và feature flag dùng chung.' },
  { id: 'api-otel', from: 'containerapps', to: 'otel', fromSide: 'left', toSide: 'right', labelAt: 'to', label: 'trace, log', why: 'App gửi trace, metric và log qua OpenTelemetry SDK.' },
  { id: 'otel-kql', from: 'otel', to: 'kql', fromSide: 'top', toSide: 'bottom', label: 'lưu để tra cứu', why: 'Dữ liệu giám sát được đưa về Azure Monitor để truy vấn bằng KQL.' },
]

export const linkById = new Map(links.map((l) => [l.id, l]))

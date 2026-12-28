import type { Flow } from './types'

export const flows: Flow[] = [
  {
    id: 'ask',
    name: 'Hỏi một câu',
    steps: [
      { link: 'user-web', focus: 'appservice', text: 'Nhân viên mở trang chatbot và gõ "Nghỉ ốm cần giấy tờ gì?".' },
      { link: 'web-api', focus: 'containerapps', text: 'Trang web gửi câu hỏi đến chat API. Nếu API đang ở 0 replica, request đầu tiên phải chờ container khởi động.' },
      { link: 'api-redis', focus: 'redis', text: 'API xem cache trước. Câu này đã có câu trả lời thì trả về ngay và dừng ở đây.' },
      { link: 'api-aks', focus: 'aks', text: 'Chưa có trong cache. API nhờ model embedding đổi câu hỏi thành vector.' },
      { link: 'api-postgres', focus: 'postgres', text: 'API tìm vài đoạn tài liệu có vector gần câu hỏi nhất, ví dụ "Chính sách nghỉ bệnh".' },
      { link: 'api-llm', focus: 'llm', text: 'API gửi câu hỏi kèm các đoạn đó cho model. Model trả lời dựa trên tài liệu của công ty. Đây là RAG.' },
      { link: 'api-cosmos', focus: 'cosmos', text: 'API lưu cuộc trò chuyện để lần hỏi sau có ngữ cảnh, rồi trả câu trả lời về trang web.' },
    ],
  },
  {
    id: 'upload',
    name: 'Thêm tài liệu',
    steps: [
      { link: 'web-blob', focus: 'blob', text: 'Nhân viên gửi file PDF. File gốc được lưu vào Blob Storage và trang web báo "đã nhận" ngay.' },
      { link: 'blob-eventgrid', focus: 'eventgrid', text: 'Blob Storage phát sự kiện "có file mới" qua Event Grid.' },
      { link: 'eventgrid-functions', focus: 'functions', text: 'Event Grid gọi một function. Function kiểm tra loại file và kích thước.' },
      { link: 'functions-servicebus', focus: 'servicebus', text: 'File hợp lệ. Function đưa một việc vào queue. Dù worker đang tắt, việc này không bị mất.' },
      { link: 'servicebus-keda', focus: 'keda', text: 'KEDA thấy queue có việc trong khi worker đang ở 0 replica.' },
      { link: 'keda-api', focus: 'keda', text: 'KEDA bật worker lên. Càng nhiều việc chờ thì càng nhiều replica.' },
      { link: 'servicebus-api', focus: 'containerapps', text: 'Worker nhận việc, đọc file và cắt thành từng đoạn ngắn.' },
      { link: 'api-aks', focus: 'aks', text: 'Mỗi đoạn được đổi thành vector.' },
      { link: 'api-postgres', focus: 'postgres', text: 'Vector và nội dung được lưu lại. Từ giờ chatbot trả lời được về tài liệu này, và worker dần về 0.' },
    ],
  },
  {
    id: 'deploy',
    name: 'Đưa bản mới lên',
    steps: [
      { link: 'acr-web', focus: 'appservice', text: 'Image của trang web nằm sẵn trong ACR. App Service kéo bản mới vào slot staging, thử xong thì swap sang production.' },
      { link: 'acr-api', focus: 'containerapps', text: 'Container Apps tạo revision mới và nhận trước 10% traffic. Ổn thì tăng dần lên 100%.' },
      { link: 'acr-aks', focus: 'aks', text: 'Trên AKS, bạn đổi image trong manifest rồi `kubectl apply`. Kubernetes thay từng pod một để không gián đoạn.' },
    ],
  },
  {
    id: 'operate',
    name: 'Vận hành an toàn',
    steps: [
      { link: 'keyvault-api', focus: 'keyvault', text: 'Lúc khởi động, app lấy secret từ Key Vault bằng managed identity.' },
      { link: 'appconfig-api', focus: 'appconfig', text: 'App đọc cấu hình chung. Muốn bật tính năng mới thì đổi feature flag, không cần deploy lại.' },
      { link: 'api-otel', focus: 'otel', text: 'Có người báo chatbot chậm. OpenTelemetry đã ghi lại từng bước của request đó.' },
      { link: 'otel-kql', focus: 'kql', text: 'Bạn viết một query KQL và thấy bước tìm vector chiếm phần lớn thời gian.' },
    ],
  },
]

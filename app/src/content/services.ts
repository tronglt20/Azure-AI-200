import type { Service } from './types'

export const services: Service[] = [
  // ---- Thành phần phụ ----
  {
    id: 'user',
    name: 'Nhân viên',
    role: 'Hỏi và gửi tài liệu',
    domain: null,
    position: { x: 0, y: 260 },
    what: 'Người dùng chatbot. Họ mở trang web để hỏi về tài liệu nội bộ, hoặc gửi thêm tài liệu mới.',
    kitchen: 'Khách của nhà hàng: gọi món và chờ món ra bàn.',
    traps: [],
  },
  {
    id: 'blob',
    name: 'Blob Storage',
    role: 'Chứa file gốc',
    domain: null,
    position: { x: 275, y: 430 },
    what: 'Nơi lưu file PDF, Word mà nhân viên gửi lên. Study guide AI-200 không tách nó thành mục riêng, nhưng nó hay đứng đầu các luồng sự kiện.',
    kitchen: 'Cửa nhận hàng: nguyên liệu tươi về đến đây trước khi được sơ chế.',
    traps: [],
  },
  {
    id: 'llm',
    name: 'Model AI',
    role: 'Viết câu trả lời',
    domain: null,
    position: { x: 880, y: 460 },
    what: 'Model ngôn ngữ nhận câu hỏi kèm các đoạn tài liệu liên quan rồi viết câu trả lời. AI-200 tập trung vào phần hạ tầng quanh model, không phải việc train model.',
    kitchen: 'Bếp trưởng: giỏi nấu, nhưng chỉ nấu đúng món của quán khi được đưa đúng nguyên liệu.',
    traps: [],
  },

  // ---- Domain 1: Containers ----
  {
    id: 'acr',
    name: 'Container Registry',
    role: 'Kho image (ACR)',
    domain: 'containers',
    position: { x: 275, y: 55 },
    what: 'Azure Container Registry là kho riêng để lưu container image, giống Docker Hub nhưng private. App Service, Container Apps và AKS đều kéo image từ đây về chạy. ACR còn tự build image trên cloud bằng ACR Tasks.',
    kitchen: 'Tủ công thức chuẩn của chuỗi nhà hàng. Bếp nào cũng lấy đúng một công thức, đúng một phiên bản, nên món ra ở đâu cũng giống nhau.',
    traps: [
      '`az acr build` build image ngay trên Azure, máy bạn không cần cài Docker. Đề hay cho tình huống "máy build không có Docker" để hỏi ý này.',
      'ACR Tasks có thể tự build lại khi có commit mới, khi base image được cập nhật, hoặc theo lịch.',
      'Quyền để kéo image là `AcrPull`. Nên gán cho managed identity, không bật tài khoản admin của registry.',
      'Geo-replication chỉ có ở gói Premium.',
      'Tag như `latest` có thể bị ghi đè. Muốn chắc chắn chạy đúng một bản thì dùng digest `@sha256:…`.',
    ],
    cli: `# Tạo registry
az acr create -g rg-ai200 -n myacr --sku Basic

# Build trên cloud rồi lưu luôn vào registry
az acr build -r myacr -t chat-api:v1 .

# Tự build lại mỗi khi có commit vào main
az acr task create -r myacr -n build-chat-api \\
  --image "chat-api:{{.Run.ID}}" \\
  --context https://github.com/<user>/<repo>.git#main \\
  --file Dockerfile --git-access-token <token>

# Xem các tag đang có
az acr repository show-tags -n myacr --repository chat-api`,
    csharp: `// dotnet add package Azure.Containers.ContainerRegistry
// dotnet add package Azure.Identity
var client = new ContainerRegistryClient(
    new Uri("https://myacr.azurecr.io"),
    new DefaultAzureCredential());

await foreach (string repo in client.GetRepositoryNamesAsync())
    Console.WriteLine(repo);`,
  },
  {
    id: 'appservice',
    name: 'App Service',
    role: 'Chạy trang web',
    domain: 'containers',
    position: { x: 275, y: 260 },
    what: 'Nơi chạy web app hoặc API trên một App Service plan, tức một nhóm máy luôn bật. Bạn trả tiền theo plan, dù có người dùng hay không. Hợp với trang web chạy đều cả ngày.',
    kitchen: 'Thuê mặt bằng theo tháng. Vắng khách vẫn trả tiền nhà. Đông hơn thì đổi mặt bằng lớn (scale up) hoặc mở thêm mặt bằng giống vậy (scale out).',
    traps: [
      'Deployment slot để thử bản mới rồi swap cần plan từ Standard trở lên. Free và Basic không có.',
      'Container lắng nghe port khác 80 thì đặt app setting `WEBSITES_PORT`.',
      'App setting đi vào container dưới dạng biến môi trường. Với .NET trên Linux, cấp con viết bằng hai dấu gạch dưới: `Db__Password`.',
      'Secret nên để trong Key Vault và tham chiếu bằng `@Microsoft.KeyVault(SecretUri=…)`, app cần managed identity có quyền đọc.',
      'Đánh dấu "deployment slot setting" thì giá trị đó ở lại slot khi swap, không đi theo app.',
    ],
    cli: `# Plan từ Standard để dùng được slot
az appservice plan create -g rg-ai200 -n plan-web --is-linux --sku S1

az webapp create -g rg-ai200 -p plan-web -n chat-web \\
  --container-image-name myacr.azurecr.io/chat-web:v1

# Biến môi trường và secret
az webapp config appsettings set -g rg-ai200 -n chat-web --settings \\
  WEBSITES_PORT=8080 \\
  "Db__Password=@Microsoft.KeyVault(SecretUri=https://kv.vault.azure.net/secrets/db/)"

# Thử ở staging rồi đổi chỗ với production
az webapp deployment slot create -g rg-ai200 -n chat-web --slot staging
az webapp deployment slot swap -g rg-ai200 -n chat-web --slot staging`,
    csharp: `var builder = WebApplication.CreateBuilder(args);

// App setting "Db__Password" trên App Service
// được .NET đọc thành "Db:Password"
var password = builder.Configuration["Db:Password"];

var app = builder.Build();
app.MapGet("/", () => "Chatbot đang chạy");
app.Run();`,
  },
  {
    id: 'containerapps',
    name: 'Container Apps',
    role: 'Chat API và worker',
    domain: 'containers',
    position: { x: 550, y: 260 },
    what: 'Chạy container mà không phải quản lý server hay cluster. Azure tự thêm và bớt bản chạy (replica) theo tải, có thể về 0 khi rảnh. Trong chatbot này nó chạy hai app: API trả lời câu hỏi và worker xử lý tài liệu mới.',
    kitchen: 'Bếp thuê theo giờ. Đông đơn thì mở thêm bếp, hết đơn thì đóng cả bếp và không tốn tiền. Chủ tòa nhà lo điện, gas, bảo trì.',
    traps: [
      'Đề có "scale to zero", "event-driven" hoặc "không muốn quản lý cluster" thì thường là Container Apps.',
      'Mỗi lần đổi image hoặc cấu hình scale là có revision mới. Chia traffic theo % giữa các revision cần chế độ `multiple`.',
      'Đổi secret không tạo revision mới. Phải restart revision hoặc deploy lại thì app mới thấy giá trị mới.',
      'Tắt ingress, để min replica là 0 và không có scale rule thì app về 0 rồi không có gì bật nó lên lại.',
      'Min replica là 0 tiết kiệm tiền nhưng request đầu tiên bị chậm (cold start). Cần luôn nhanh thì đặt từ 1.',
    ],
    cli: `az containerapp env create -g rg-ai200 -n env-ai200 -l southeastasia

az containerapp create -g rg-ai200 -n chat-api --environment env-ai200 \\
  --image myacr.azurecr.io/chat-api:v1 --registry-server myacr.azurecr.io \\
  --target-port 8080 --ingress external \\
  --min-replicas 0 --max-replicas 10

# Đưa bản mới ra cho 10% người dùng
az containerapp revision set-mode -g rg-ai200 -n chat-api --mode multiple
az containerapp ingress traffic set -g rg-ai200 -n chat-api \\
  --revision-weight chat-api--v1=90 chat-api--v2=10

# Xem log khi có lỗi
az containerapp logs show -g rg-ai200 -n chat-api --follow`,
    csharp: `// Worker: nhận việc từ Service Bus, chạy trong Container Apps
await using var client = new ServiceBusClient(
    "mybus.servicebus.windows.net", new DefaultAzureCredential());
await using var processor = client.CreateProcessor("documents");

processor.ProcessMessageAsync += async args =>
{
    await IndexDocumentAsync(args.Message.Body.ToString());
    await args.CompleteMessageAsync(args.Message);
};
processor.ProcessErrorAsync += args =>
{
    Console.Error.WriteLine(args.Exception);
    return Task.CompletedTask;
};

await processor.StartProcessingAsync();
await Task.Delay(Timeout.Infinite);`,
  },
  {
    id: 'keda',
    name: 'KEDA',
    role: 'Tự scale theo sự kiện',
    domain: 'containers',
    position: { x: 550, y: 430 },
    what: 'Kubernetes Event-driven Autoscaling. KEDA không chạy container. Nó theo dõi một nguồn việc, ví dụ số message trong queue, rồi quyết định cần bao nhiêu replica. Container Apps có sẵn KEDA, còn AKS phải bật thêm.',
    kitchen: 'Quản lý ca đứng nhìn dãy phiếu đang chờ. Mỗi đầu bếp lo được 20 phiếu, có 100 phiếu thì gọi 5 người. Hết phiếu thì cho về hết.',
    traps: [
      'Scale theo CPU hoặc memory không về 0 được. HTTP và nguồn sự kiện như queue thì được.',
      'Worker chờ gọi model có CPU rất thấp dù queue đang dồn. Scale theo độ dài queue mới đúng.',
      '`messageCount=20` nghĩa là mỗi replica lo khoảng 20 message. 100 message cần khoảng 5 replica, và không vượt quá max replica.',
      'Với scale rule kiểu này, Container Apps kiểm tra mỗi 30 giây và chờ 300 giây trước khi bỏ replica cuối cùng để về 0.',
    ],
    cli: `# Container Apps: khai báo scale rule theo Service Bus
az containerapp create -g rg-ai200 -n doc-worker --environment env-ai200 \\
  --image myacr.azurecr.io/doc-worker:v1 \\
  --min-replicas 0 --max-replicas 5 \\
  --secrets "sb-conn=<connection-string>" \\
  --scale-rule-name documents-queue \\
  --scale-rule-type azure-servicebus \\
  --scale-rule-metadata "queueName=documents" "namespace=mybus" "messageCount=20" \\
  --scale-rule-auth "connection=sb-conn"

# AKS: bật KEDA như một add-on
az aks update -g rg-ai200 -n aks-ai200 --enable-keda`,
    csharp: `// Khi KEDA giảm replica, container nhận tín hiệu dừng.
// Cho worker thời gian làm xong việc đang dở.
builder.Services.Configure<HostOptions>(o =>
    o.ShutdownTimeout = TimeSpan.FromSeconds(25));

public class Worker(ServiceBusProcessor processor) : IHostedService
{
    public Task StartAsync(CancellationToken ct) =>
        processor.StartProcessingAsync(ct);

    // Ngừng nhận message mới, chờ message hiện tại xong
    public Task StopAsync(CancellationToken ct) =>
        processor.StopProcessingAsync(ct);
}`,
  },
  {
    id: 'aks',
    name: 'AKS',
    role: 'Chạy model embedding',
    domain: 'containers',
    position: { x: 880, y: 345 },
    what: 'Azure Kubernetes Service là Kubernetes do Azure quản lý một phần: Azure lo control plane, bạn lo các node và ứng dụng. Bạn mô tả ứng dụng bằng manifest YAML và điều khiển bằng `kubectl`. Ở đây nó chạy một model embedding cần loại máy riêng.',
    kitchen: 'Tự vận hành cả bếp trung tâm: tự chọn thiết bị, tự đặt quy trình, tự lo bảo trì. Làm được mọi thứ, đổi lại nhiều việc phải lo hơn.',
    traps: [
      'Chỉ chọn AKS khi đề nêu rõ nhu cầu về Kubernetes API, `kubectl`, manifest có sẵn, hoặc cài công cụ riêng vào cluster.',
      '`ImagePullBackOff`: sai tên image, hoặc cluster chưa có quyền kéo từ ACR. Sửa quyền bằng `--attach-acr`.',
      '`CrashLoopBackOff`: image đã kéo về nhưng app liên tục bị tắt. Xem `kubectl logs <pod> --previous`.',
      'Readiness probe fail thì pod ngừng nhận traffic. Liveness probe fail thì container bị restart.',
      'Pod đứng ở `Pending` thường do node không đủ CPU hoặc memory. Xem lý do bằng `kubectl describe pod`.',
    ],
    cli: `az aks create -g rg-ai200 -n aks-ai200 --node-count 2 \\
  --attach-acr myacr --generate-ssh-keys
az aks get-credentials -g rg-ai200 -n aks-ai200

kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: embedding
spec:
  replicas: 2
  selector:
    matchLabels: { app: embedding }
  template:
    metadata:
      labels: { app: embedding }
    spec:
      containers:
        - name: embedding
          image: myacr.azurecr.io/embedding:v1
          ports: [{ containerPort: 8080 }]
          readinessProbe:
            httpGet: { path: /healthz/ready, port: 8080 }
          livenessProbe:
            httpGet: { path: /healthz/live, port: 8080 }
YAML

# Ba lệnh đầu tiên khi có sự cố
kubectl get pods
kubectl describe pod <pod>
kubectl logs <pod> --previous`,
    csharp: `// Hai endpoint cho hai loại probe
builder.Services.AddHealthChecks()
    .AddCheck<ModelLoadedCheck>("model", tags: ["ready"]);

var app = builder.Build();

// Liveness: tiến trình còn sống là đủ
app.MapHealthChecks("/healthz/live", new() { Predicate = _ => false });

// Readiness: model đã nạp xong mới nhận traffic
app.MapHealthChecks("/healthz/ready", new()
{
    Predicate = check => check.Tags.Contains("ready")
});`,
  },

  // ---- Domain 2: Data cho AI ----
  {
    id: 'cosmos',
    name: 'Cosmos DB',
    role: 'Lịch sử trò chuyện',
    domain: 'data',
    position: { x: 880, y: 0 },
    week: 7,
    what: 'Database NoSQL lưu dữ liệu dạng JSON, đọc ghi nhanh theo partition key. Có vector search và change feed, tức dòng thông báo mỗi khi có item mới hoặc vừa sửa.',
    kitchen: 'Sổ khách quen: mỗi khách một trang riêng, lật đúng trang là thấy hết các lần ghé.',
    traps: [
      'Chi phí tính bằng Request Unit (RU). Query không có partition key phải quét nhiều partition nên tốn RU hơn.',
      'Change feed ở chế độ mặc định không báo khi item bị xóa.',
    ],
  },
  {
    id: 'redis',
    name: 'Managed Redis',
    role: 'Nhớ câu trả lời gần đây',
    domain: 'data',
    position: { x: 880, y: 115 },
    week: 11,
    what: 'Bộ nhớ đệm rất nhanh nằm trong RAM. Câu hỏi đã có người hỏi thì trả lời luôn từ đây, không phải gọi model lần nữa. Redis cũng tìm được theo vector.',
    kitchen: 'Quầy giữ nóng: món hay gọi được làm sẵn, khách gọi là có ngay, để quá giờ thì bỏ.',
    traps: [
      'Đặt thời gian hết hạn (TTL) cho dữ liệu cache. Tài liệu gốc thay đổi thì phải xóa cache liên quan, nếu không người dùng nhận câu trả lời cũ.',
    ],
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    role: 'Tìm theo nghĩa (pgvector)',
    domain: 'data',
    position: { x: 880, y: 230 },
    week: 9,
    what: 'Database quan hệ quen thuộc, thêm extension pgvector để lưu embedding và tìm theo ý nghĩa. Đây là bước "tìm trước" của RAG: lấy vài đoạn tài liệu gần câu hỏi nhất để đưa cho model.',
    kitchen: 'Phụ bếp thuộc kho: nghe tên món là lấy đúng vài nguyên liệu liên quan, không bê cả kho ra.',
    traps: [
      '`<=>` của pgvector là khoảng cách cosine, càng nhỏ càng giống. `VectorDistance` với cosine của Cosmos DB trả về độ tương đồng, càng lớn càng giống.',
      'Phải cho phép extension trong tham số `azure.extensions` của server trước, rồi mới chạy `CREATE EXTENSION vector`.',
    ],
  },

  // ---- Domain 3: Kết nối dịch vụ ----
  {
    id: 'eventgrid',
    name: 'Event Grid',
    role: 'Báo có tài liệu mới',
    domain: 'messaging',
    position: { x: 275, y: 600 },
    week: 12,
    what: 'Dịch vụ phát thông báo "vừa có chuyện xảy ra" đến những nơi đã đăng ký. Có bộ lọc để mỗi nơi chỉ nhận loại sự kiện mình cần, và tự gửi lại khi bên nhận bị lỗi.',
    kitchen: 'Chuông ở cửa nhận hàng: báo cho bếp biết có hàng về, chứ không mang hàng vào.',
    traps: [
      'Event Grid báo rằng một việc đã xảy ra. Service Bus giao một việc cần làm và giữ nó cho đến khi làm xong.',
    ],
  },
  {
    id: 'functions',
    name: 'Azure Functions',
    role: 'Kiểm tra file, tạo việc',
    domain: 'messaging',
    position: { x: 550, y: 600 },
    week: 13,
    what: 'Đoạn code nhỏ chỉ chạy khi có trigger: một sự kiện, một HTTP request, hay một lịch hẹn. Binding giúp đọc và ghi dữ liệu ở dịch vụ khác mà không phải tự viết code kết nối.',
    kitchen: 'Nhân viên thời vụ: có hàng về mới gọi vào, kiểm hàng, ghi phiếu rồi về.',
    traps: [
      'Mỗi function có đúng một trigger, nhưng có thể có nhiều input và output binding.',
    ],
  },
  {
    id: 'servicebus',
    name: 'Service Bus',
    role: 'Hàng đợi xử lý tài liệu',
    domain: 'messaging',
    position: { x: 880, y: 600 },
    week: 12,
    what: 'Hàng đợi tin cậy cho các việc cần làm. Queue giao mỗi message cho một worker. Topic gửi bản sao cho nhiều subscription. Message xử lý lỗi nhiều lần được chuyển sang dead-letter queue để xem lại.',
    kitchen: 'Dãy phiếu gọi món: phiếu treo đó đến khi có đầu bếp làm xong. Phiếu làm hỏng nhiều lần được ghim riêng để quản lý xem.',
    traps: [
      'Message quá số lần giao tối đa (mặc định 10) sẽ vào dead-letter queue. Message ở đó không tự mất, bạn phải đọc và xử lý.',
      'Topic cần gói Standard trở lên. Gói Basic chỉ có queue.',
    ],
  },

  // ---- Domain 4: Bảo mật và giám sát ----
  {
    id: 'keyvault',
    name: 'Key Vault',
    role: 'Giữ secret',
    domain: 'ops',
    position: { x: 550, y: 0 },
    week: 5,
    what: 'Nơi cất mật khẩu, API key và certificate. App lấy secret lúc chạy bằng managed identity, nên không có mật khẩu nào nằm trong code hay file cấu hình.',
    kitchen: 'Két sắt của nhà hàng: chỉ người có thẻ mới mở được, và có sổ ghi ai đã mở.',
    traps: [
      'Tham chiếu không kèm version thì app dùng được giá trị mới sau khi xoay vòng secret. Ghi cứng version thì vẫn dùng giá trị cũ.',
    ],
  },
  {
    id: 'appconfig',
    name: 'App Configuration',
    role: 'Cấu hình và feature flag',
    domain: 'ops',
    position: { x: 550, y: 115 },
    week: 5,
    what: 'Nơi quản lý tập trung các cấu hình không bí mật và feature flag, dùng chung cho nhiều app. Đổi giá trị không cần deploy lại.',
    kitchen: 'Bảng thông báo trong bếp: hôm nay bán món gì, tạm ngưng món nào. Đổi bảng là cả bếp làm theo.',
    traps: [
      'Secret vẫn để ở Key Vault. App Configuration chỉ giữ đường dẫn tham chiếu đến secret đó.',
    ],
  },
  {
    id: 'otel',
    name: 'OpenTelemetry',
    role: 'Theo dấu từng request',
    domain: 'ops',
    position: { x: 0, y: 115 },
    week: 14,
    what: 'Chuẩn mở để ghi lại trace, metric và log. Mỗi request có một trace id đi qua mọi dịch vụ, nên bạn thấy được bước nào chậm.',
    kitchen: 'Mã đơn dán lên từng món: món ra trễ thì tra mã để biết kẹt ở khâu nào.',
    traps: [
      'Một trace gồm nhiều span. Context phải được truyền qua cả message queue, nếu không trace bị đứt đoạn ở đó.',
    ],
  },
  {
    id: 'kql',
    name: 'Azure Monitor + KQL',
    role: 'Tra cứu log, metric',
    domain: 'ops',
    position: { x: 0, y: 0 },
    week: 14,
    what: 'Azure Monitor gom log và metric về một chỗ. KQL là ngôn ngữ để truy vấn chúng, viết theo kiểu nối tiếp từng bước bằng dấu `|`.',
    kitchen: 'Sổ tổng kết ca: lật ra là biết hôm nay món nào ra chậm nhất, giờ nào hỏng nhiều đơn.',
    traps: [
      'Lọc bằng `where` càng sớm càng tốt, nhất là lọc theo thời gian, để query quét ít dữ liệu.',
    ],
  },
]

export const serviceById = new Map(services.map((s) => [s.id, s]))

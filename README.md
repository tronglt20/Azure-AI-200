# Azure AI-200

Repo ôn thi AI-200 (Azure AI Cloud Developer Associate): app học tương tác và các bài lab.

## App: Bản đồ AI-200

Sơ đồ tương tác của một chatbot hỏi đáp tài liệu, dựng từ các dịch vụ có trong đề thi. Bấm một dịch vụ để xem giải thích, hoặc chọn một luồng để đi từng bước.

Chạy bằng Docker, rồi mở <http://localhost:8080>:

```bash
docker compose up --build
```

Khi sửa code (cần Node 22):

```bash
cd app
npm install
npm run dev     # mở link hiện ra trong terminal
npm test        # kiểm tra nội dung: đường nối, các bước, bẫy
```

## Sửa hoặc thêm nội dung

Nội dung nằm trong `app/src/content`, tách khỏi phần giao diện:

| File | Chứa gì |
|---|---|
| `services.ts` | Dịch vụ: giải thích, ví dụ bếp nhà hàng, bẫy, lệnh CLI, ví dụ C# |
| `links.ts` | Đường nối giữa các dịch vụ và lý do |
| `flows.ts` | Các luồng đi từng bước |

Domain 1 (Containers) đã có nội dung đầy đủ. Dịch vụ khác có mô tả ngắn, `week` ghi tuần sẽ bổ sung.

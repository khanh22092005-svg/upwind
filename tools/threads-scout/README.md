# ⛵ UpWind Threads Scout & Repurpose Engine

Hệ thống tự động hóa săn lùng các bài viết viral/tương tác cao trên Threads (chủ đề IELTS, tự học, học tiếng Anh, tâm sự học sinh) và tự động tạo bài viết trích dẫn (Quote Thread) mang thương hiệu **UpWind** theo mô hình **Tâm lý học nhận thức (Cognitive Skills)**.

---

## 🚀 Các tính năng chính

1. **Auto-Scouting (Quét bài viral trên Threads)**:
   - Tự động tìm kiếm theo từ khóa mục tiêu (`học tiếng anh`, `tự học ielts`, `Study Threads`, `mất gốc`,...).
   - Cuộn trang động để thu thập hàng chục bài viết mới nhất.
   - Trích xuất: Tác giả, Topic tag, Nội dung bài viết, Lượt Thích (Likes), Bình luận (Replies), Chia sẻ lại (Reposts).
   - Chấm điểm **Engagement Score** ($Score = Likes + 3 \times Replies + 4 \times Reposts$) và tự động xếp hạng từ cao xuống thấp.

2. **Cognitive Repurposer (Định vị & Viết bài tự động)**:
   - Bóc tách nỗi đau học viên và gán nhãn thuật ngữ tư duy:
     - *Analysis Paralysis* (Tê liệt phân tích)
     - *The High Friction Trap* (Bẫy ma sát khởi động)
     - *Mock Test Addiction* (Nghiện cảm giác luyện đề)
     - *The Sophistication Trap* (Cái bẫy hào nhoáng từ vựng C1/C2)
     - *Passive-Active Asymmetry* (Khoảng vênh nhận diện và truy xuất)
     - *The Blank Slate Syndrome* (Bí ý tưởng Task 2)
   - Tự động viết **Post 1/2 (Hook + Quote)** và **Post 2/2 (Lộ trình 3 bước giải pháp thực chiến)** theo văn phong sắc sảo, tự nhiên của UpWind.

3. **Báo cáo đa định dạng**:
   - 🌐 **HTML Dashboard trực quan (`out/threads-scout/scouted_threads.html`)**: Có nút bấm 1-click sao chép nội dung và nút mở bài Threads gốc để quote ngay.
   - 📝 **Markdown Report (`out/threads-scout/scouted_threads.md`)**: Dễ đọc, dễ lưu trữ.
   - 💾 **JSON Data (`out/threads-scout/scouted_threads.json`)**: Dùng cho tích hợp API hoặc lưu trữ dài hạn.

---

## 🛠️ Hướng dẫn sử dụng

### 1. Quét mặc định các chủ đề học tập
```bash
pnpm scout
# hoặc
node tools/threads-scout/scout.mjs
```

### 2. Quét theo từ khóa tùy chỉnh
```bash
node tools/threads-scout/scout.mjs --query "ielts writing"
node tools/threads-scout/scout.mjs --query "speaking bí từ" --scrolls 4
```

### 3. Quét & chuyển đổi nhanh từ 1 link Threads cụ thể
```bash
node tools/threads-scout/scout.mjs --url "https://www.threads.com/@user/post/XXXXXX"
```

### 4. Tùy chỉnh bộ lọc tương tác
```bash
node tools/threads-scout/scout.mjs --query "tự học" --min-likes 200 --min-engagement 500
```

---

## 📂 Cấu trúc thư mục

```
tools/threads-scout/
├── scout.mjs             # CLI Runner chính
├── lib/
│   ├── parser.mjs        # Bộ tách số liệu (18K -> 18000), text và topic
│   ├── repurposer.mjs    # Bộ não phân tích Cognitive Syndrome & tạo nội dung
│   └── dashboard.mjs     # Trình tạo Dashboard HTML & báo cáo Markdown
└── README.md
```

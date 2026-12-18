/**
 * Analyzes scouted student pain points and crafts the matching UpWind Quote Post & Solution.
 */

const SYNDROME_TEMPLATES = [
  {
    id: 'analysis_paralysis',
    keywords: ['nghiên cứu', 'research', 'nhiều tài liệu', 'không nhớ', 'hiểu bài nhưng', 'quên hết', 'chưa là của mình', 'tích trữ'],
    syndrome: 'Analysis Paralysis (Tê liệt phân tích)',
    explanation: 'tình trạng bạn nạp quá nhiều tài liệu, từ vựng, ngữ pháp, bài mẫu (sample) nhưng không thể biến chúng thành kỹ năng thực tế (nói hoặc viết). Càng xem nhiều bạn càng cảm giác mình chưa đủ sẵn sàng để tự làm.',
    steps: [
      {
        title: 'Quy tắc 1:2 (1 Input – 2 Output)',
        detail: 'Đọc 1 bài báo hoặc nghe 1 podcast 5 phút, lập tức đóng lại và tự tóm tắt 3 câu bằng tiếng Anh (Active Recall). Đừng chép từ vựng vào sổ để ngắm.'
      },
      {
        title: 'Cắt giảm 80% kho tài liệu',
        detail: 'Mỗi tuần chỉ giữ lại đúng 1 tài liệu và khai thác đến cùng (phân tích cấu trúc câu, collocation và tự đặt câu áp dụng).'
      },
      {
        title: 'Chuyển từ "Sổ từ vựng" sang "Nhật ký diễn đạt"',
        detail: 'Ghi lại những khoảnh khắc bạn bị bí từ và cách bạn đã xoay sở diễn đạt vòng (circumlocution) ra sao.'
      }
    ]
  },
  {
    id: 'lost_root_overwhelmed',
    keywords: ['mất gốc', 'từ đầu', 'bắt đầu từ đâu', 'lười', 'không có định hướng', 'chẳng biết bắt đầu', 'mông lung', 'hoang mang'],
    syndrome: 'The High Friction Trap (Bẫy ma sát khởi động)',
    explanation: 'bạn muốn tự học nhưng đặt ra một kế hoạch quá cồng kềnh ngay từ ngày đầu tiên. Não bộ bị quá tải vì ma sát chuẩn bị (tìm sách, chọn lộ trình, tải tài liệu) nên tự động kích hoạt phản xạ trì hoãn.',
    steps: [
      {
        title: 'Bắt đầu bằng Micro-habits 15 phút',
        detail: 'Đừng vội đặt mục tiêu học 2 tiếng/ngày. Tuần đầu chỉ cần 15 phút vào đúng một khung giờ cố định (đọc 1 đoạn ngắn hoặc nghe 1 mẩu tin).'
      },
      {
        title: 'Học cụm từ theo bối cảnh, bỏ học ngữ pháp rời rạc',
        detail: 'Mất gốc không phải học lại toàn bộ 12 thì tiếng Anh. Hãy bắt đầu từ các cụm câu sinh hoạt hàng ngày và rèn phát âm ngắt cụm (chunking).'
      },
      {
        title: 'Loại bỏ ma sát thiết bị',
        detail: 'Đặt sẵn 1 cuốn sách trên bàn hoặc bookmark đúng 1 trang web học duy nhất. Giảm tối đa thời gian tìm kiếm để mở ra là học được ngay.'
      }
    ]
  },
  {
    id: 'mock_test_addiction',
    keywords: ['cambridge', 'giải đề', 'luyện đề', 'kẹt band', '5.5', '6.0', 'không tăng', 'dậm chân', 'làm đề', 'test reading'],
    syndrome: 'Mock Test Addiction (Nghiện cảm giác luyện đề)',
    explanation: 'bạn liên tục giải đề mới để tìm kiếm cảm giác an tâm giả tạo, nhưng thực chất chỉ đang "đo nhiệt độ" lặp đi lặp lại mà không bốc thuốc chữa đúng lỗ hổng tư duy.',
    steps: [
      {
        title: 'Quy tắc 1 đề làm 3 lần sâu',
        detail: '1 đề Cambridge mổ xẻ cặn kẽ giá trị gấp 10 lần việc giải 10 đề lướt qua rồi so đáp án.'
      },
      {
        title: 'Áp dụng Distractor Analysis (Phân tích bẫy)',
        detail: 'Đừng chỉ tìm xem tại sao đáp án đúng, hãy vạch trần tại sao 3 đáp án còn lại sai: bẫy lặp từ ngữ cảnh, khái quát hóa thái quá hay phủ định ngầm?'
      },
      {
        title: 'Lập Error-Tracking Log theo kiểu tư duy',
        detail: 'Ghi rõ câu này sai vì hổng từ vựng, đọc sót từ khóa hay do suy luận chủ quan quá đà.'
      }
    ]
  },
  {
    id: 'sophistication_trap',
    keywords: ['từ vựng c1', 'từ vựng c2', 'từ khủng', 'gượng gạo', 'writing task 2', 'nhét từ', 'từ hiếm', 'điểm thấp', 'paraphrase'],
    syndrome: 'The Sophistication Trap (Cái bẫy hào nhoáng)',
    explanation: 'cố gắng mặc một bộ vest sang trọng lên một khung xương đang bị lệch. Bạn nhồi nhét từ vựng C1/C2 không đúng ngữ cảnh khiến bài viết vừa gượng gạo, vừa làm gãy mạch logic của bài.',
    steps: [
      {
        title: 'Bài tập Strip-down (Gọt sạch từ ngữ)',
        detail: 'Viết luận điểm trước bằng từ ngữ B1 đơn giản nhất để đảm bảo mạch lập luận chặt chẽ và thuyết phục.'
      },
      {
        title: 'Nâng cấp Collocation thay vì đổi từ đơn lẻ',
        detail: 'Dùng các cụm tự nhiên như "play a pivotal role in" hoặc "address the underlying cause" thay vì tra từ đồng nghĩa hiếm gặp.'
      },
      {
        title: 'Idea-first, Lexical-second',
        detail: 'Nếu luận điểm chưa rõ ràng, từ vựng đao to búa lớn chỉ càng làm lộ sự bối rối trong tư duy của người viết.'
      }
    ]
  },
  {
    id: 'passive_output_gap',
    keywords: ['nghe hiểu hết', 'đọc hiểu', 'não trắng xóa', 'bí từ', 'nói không được', 'mở miệng', 'ậm ừ', 'speaking', 'viết không ra'],
    syndrome: 'Passive-Active Asymmetry (Khoảng vênh nhận diện và truy xuất)',
    explanation: 'não bạn nhận diện rất tốt khi người khác nói/viết (Recognition Memory), nhưng chưa thiết lập được đường dẫn thần kinh để tự bật ra khi cần giao tiếp (Retrieval Pathway).',
    steps: [
      {
        title: 'Ngưng nạp thêm Input mới trong 1 tuần',
        detail: 'Lấy lại 1 video hoặc bài đọc bạn đã hiểu 100%, dùng chính vốn từ đó để luyện nói và viết.'
      },
      {
        title: '3-Second Retrieval Drill',
        detail: 'Bấm giờ 3 giây, nhìn một ý niệm đời thường và ép bản thân nói bằng tiếng Anh ngay lập tức, không cho não dịch từng từ.'
      },
      {
        title: 'Kỹ thuật Circumlocution (Nói vòng)',
        detail: 'Khi bí một từ khó, bình tĩnh giải thích khái niệm đó bằng các từ đơn giản thay vì đứng hình làm ngắt quãng luồng nói.'
      }
    ]
  },
  {
    id: 'idea_paralysis',
    keywords: ['bí ý tưởng', 'không biết viết gì', 'cắn bút', 'đề khó', 'vĩ mô', 'chủ đề', 'task 2', 'luận điểm'],
    syndrome: 'The Blank Slate Syndrome (Hội chứng tờ giấy trắng)',
    explanation: 'bạn nghĩ mình thiếu kiến thức xã hội khi gặp đề Writing vĩ mô, nhưng thực chất là bạn đang thiếu một khung tư duy phản xạ ý tưởng (Structured Brainstorming Framework).',
    steps: [
      {
        title: 'Stakeholder Mapping (3 Lăng kính đối tượng)',
        detail: 'Khi gặp bất kỳ đề nào, quét ngay qua 3 góc nhìn: Cá nhân (túi tiền, sức khỏe) – Xã hội/Doanh nghiệp (việc làm, cạnh tranh) – Chính phủ (ngân sách, bền vững).'
      },
      {
        title: 'Brainstorming Sprint 3 phút',
        detail: 'Mỗi ngày chỉ luyện lập dàn ý cho 2 đề, không cần viết nguyên bài. Rèn tốc độ bật ý phản xạ.'
      },
      {
        title: 'Khung P.E.E.L triển khai luận điểm',
        detail: 'Luôn bám sát: Point (Luận điểm) -> Explanation (Giải thích cơ chế) -> Example (Ví dụ thực tế) -> Link (Chốt lại yêu cầu đề).'
      }
    ]
  }
];

export function diagnoseAndRepurpose(post) {
  const contentLower = (post.content || '').toLowerCase();

  // Score match against templates
  let bestTemplate = SYNDROME_TEMPLATES[0];
  let maxMatches = -1;

  for (const t of SYNDROME_TEMPLATES) {
    let matches = 0;
    for (const kw of t.keywords) {
      if (contentLower.includes(kw)) matches++;
    }
    if (matches > maxMatches) {
      maxMatches = matches;
      bestTemplate = t;
    }
  }

  // Construct Hook (Part 1/2)
  const hookPost = `Cái này trong lớp mình hay gọi là ${bestTemplate.syndrome} — là ${bestTemplate.explanation}\n\nMình đã giúp học viên cải thiện tình trạng này ntn? 🧵⬇️`;

  // Construct Solution (Part 2/2)
  const solutionPostLines = [
    `Tụi mình áp dụng lộ trình 3 bước thực chiến này:`,
    '',
    ...bestTemplate.steps.map((s, idx) => `${idx + 1}. **${s.title}**:\n${s.detail}\n`),
    `Tự học hiệu quả không đến từ việc cày thêm đề hay sưu tầm thêm tài liệu, mà đến từ việc sửa đúng **điểm nghẽn tư duy** của chính mình.`
  ];
  const solutionPost = solutionPostLines.join('\n');

  return {
    syndrome: bestTemplate.syndrome,
    category: bestTemplate.id,
    hookPost,
    solutionPost,
    steps: bestTemplate.steps
  };
}

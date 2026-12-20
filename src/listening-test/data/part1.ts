import type { ListeningGroup, ListeningPart } from "../types";

export const PART_1: ListeningPart = {
  id: "part-1",
  number: 1,
  title: "Harbourview Kayak & Cycling Club",
  context: "A phone conversation between a club receptionist and a new member registering for activities.",
  accentLabel: "British & Australian",
  audioUrl: "/listening-test/exam/part1.mp3",
  speakers: [
    {
      id: "receptionist",
      name: "Claire (Reception)",
      role: "British accent",
      voice: "en-GB-LibbyNeural",
      fallbackSayVoice: "Moira",
      color: "#004b9b",
    },
    {
      id: "caller",
      name: "Daniel (Caller)",
      role: "Australian accent",
      voice: "en-AU-WilliamNeural",
      fallbackSayVoice: "Daniel",
      color: "#c2410c",
    },
  ],
  turns: [
    {
      id: "p1-t1",
      speakerId: "receptionist",
      segments: [
        "Good morning, Harbourview Kayak and Cycling Club, Claire speaking. How can I help you today?",
      ],
    },
    {
      id: "p1-t2",
      speakerId: "caller",
      segments: [
        "Hi Claire, I saw your leaflet at the library and I'd like to sign up as a new member.",
      ],
    },
    {
      id: "p1-t3",
      speakerId: "receptionist",
      segments: [
        "Lovely! Let me take down a few details. First, could I have your surname, please?",
      ],
    },
    {
      id: "p1-t4",
      speakerId: "caller",
      segments: [
        "Sure, my first name is Daniel, and my surname is ",
        { evId: "q1", text: "Marston. That's M-A-R-S-T-O-N." },
      ],
    },
    {
      id: "p1-t5",
      speakerId: "receptionist",
      segments: [
        "Great, Daniel Marston. And what's your contact phone number?",
      ],
    },
    {
      id: "p1-t6",
      speakerId: "caller",
      segments: [
        "It's 07482 910, sorry, no — that's my old work number. My mobile is ",
        { evId: "q2", text: "07482 615 304." },
      ],
    },
    {
      id: "p1-t7",
      speakerId: "receptionist",
      segments: [
        "Got it, ending in three zero four. Which neighbourhood do you live in? Just your street name and house number.",
      ],
    },
    {
      id: "p1-t8",
      speakerId: "caller",
      segments: [
        "I live at ",
        { evId: "q3", text: "18 Beacon Road" },
        ", just past the bridge. My postcode is BH4 2LP.",
      ],
    },
    {
      id: "p1-t9",
      speakerId: "receptionist",
      segments: [
        "Brilliant, you're very close to the boathouse. Now, which activity interests you most to start with — kayaking, road cycling, or coastal walking?",
      ],
    },
    {
      id: "p1-t10",
      speakerId: "caller",
      segments: [
        "I did a lot of cycling last year, so I actually want to try ",
        { evId: "q4", text: "kayaking" },
        " this time for a change.",
      ],
    },
    {
      id: "p1-t11",
      speakerId: "receptionist",
      segments: [
        "Perfect. What's your experience level in a kayak? Complete beginner, intermediate, or advanced?",
      ],
    },
    {
      id: "p1-t12",
      speakerId: "caller",
      segments: [
        "Well, I've rented a single kayak on calm lakes twice, so I'm still really a ",
        { evId: "q5", text: "beginner." },
      ],
    },
    {
      id: "p1-t13",
      speakerId: "receptionist",
      segments: [
        "That's totally fine — we run beginner paddles on Tuesday mornings and Thursday evenings. Which session suits you better?",
      ],
    },
    {
      id: "p1-t14",
      speakerId: "caller",
      segments: [
        "Tuesday morning sounds nice, wait — no, I have a weekly team meeting on Tuesdays. Let's put me down for ",
        { evId: "q6", text: "Thursday" },
        " evening instead.",
      ],
    },
    {
      id: "p1-t15",
      speakerId: "receptionist",
      segments: [
        "Thursday evenings run from six thirty until eight. Wait — our autumn timetable actually starts this week, so we begin at ",
        { evId: "q7", text: "6.00" },
        " instead of six thirty.",
      ],
    },
    {
      id: "p1-t16",
      speakerId: "caller",
      segments: [
        "Six o'clock works even better for me! And how much is the monthly membership?",
      ],
    },
    {
      id: "p1-t17",
      speakerId: "receptionist",
      segments: [
        "Standard membership used to be 45 pounds a month, but from April it went up to ",
        { evId: "q8", text: "52" },
        " pounds, which includes all kayak and paddle hire.",
      ],
    },
    {
      id: "p1-t18",
      speakerId: "caller",
      segments: [
        "Oh, that's really reasonable if equipment is included. Do I need to bring anything myself?",
      ],
    },
    {
      id: "p1-t19",
      speakerId: "receptionist",
      segments: [
        "We provide the life jacket and buoyancy aid. Just bring a spare change of clothes and a ",
        { evId: "q9", text: "towel." },
        " Oh, and a reusable water bottle.",
      ],
    },
    {
      id: "p1-t20",
      speakerId: "caller",
      segments: [
        "Great. And is there somewhere safe to park my bike while I'm out on the water?",
      ],
    },
    {
      id: "p1-t21",
      speakerId: "receptionist",
      segments: [
        "Yes! The car park at the front fills up quickly, so we recommend using the locked bike racks behind the ",
        { evId: "q10", text: "cafe." },
      ],
    },
  ],
};

export const PART_1_GROUPS: ListeningGroup[] = [
  {
    id: "lt-p1-form",
    partId: "part-1",
    rangeLabel: "Questions 1–10",
    title: "Form Completion",
    instruction:
      "Complete the membership form below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
    type: "form-completion",
    notesTitle: "Harbourview Club — New Member Form",
    notesLines: [
      "First name: Daniel  |  Surname: {{1}}",
      "Mobile phone: {{2}}",
      "Street address: {{3}}",
      "Preferred activity: {{4}}",
      "Current level: {{5}}",
      "Preferred session day: {{6}} evening",
      "Autumn start time: {{7}} pm",
      "Monthly fee (includes equipment): £ {{8}}",
      "Item to bring (plus spare clothes): a {{9}}",
      "Locked bike racks location: behind the {{10}}",
    ],
    questions: [
      {
        number: 1,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Surname",
        answer: ["Marston", "marston"],
        maxWords: 2,
        evidenceId: "q1",
        evidenceTurnId: "p1-t4",
        clipStartTurnId: "p1-t3",
        clipEndTurnId: "p1-t4",
        evidenceQuote: "my surname is Marston. That's M-A-R-S-T-O-N.",
        paraphraseMap: [{ transcript: "M-A-R-S-T-O-N", question: "Surname" }],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine:
              "Gần đúng rồi nhưng bị lệch chính tả khi nghe đánh vần! Nghe lại từng chữ cái: “M-A-R-S-T-O-N” (“Marston”).",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Đề chỉ hỏi họ (“Surname”) — chỉ ghi đúng 1 từ “Marston”, không ghi thêm tên “Daniel”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 1. Với bài đánh vần tên riêng, hãy ghi tay theo từng chữ cái người nói đọc!",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Bạn ghi nhầm sang tên khác hoặc sai chữ cái — cùng nghe lại đoạn đánh vần nhé.",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại đúng đoạn nhân vật đánh vần từng chữ cái.",
          answerLine: "Chữ cái rõ ràng là “M-A-R-S-T-O-N” → điền “Marston”.",
        },
        studentQA: [
          {
            id: "l1-qa1",
            tag: "Mẹo nghe đánh vần",
            q: "Hay bị nhầm giữa “M” và “N”, hoặc “A” và “E” thì sao?",
            a: "Ghi nhanh mọi chữ nghe được trước, sau đó kiểm tra xem **cả từ ghép lại** có giống tên tiếng Anh tự nhiên không (ví dụ “Marston” đọc giống âm đã nghe lúc đầu).",
          },
          {
            id: "l1-qa2",
            tag: "Viết hoa",
            q: "Viết thường “marston” có mất điểm không?",
            a: "Không nhé! Trong IELTS Listening, viết hoa hay viết thường đều được chấp nhận miễn chính tả đúng 100%.",
          },
        ],
      },
      {
        number: 2,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Mobile phone number",
        answer: ["07482 615 304", "07482615304", "07482 615304"],
        maxWords: 3,
        evidenceId: "q2",
        evidenceTurnId: "p1-t6",
        clipStartTurnId: "p1-t5",
        clipEndTurnId: "p1-t7",
        evidenceQuote: "It's 07482 910, sorry, no — that's my old work number. My mobile is 07482 615 304.",
        paraphraseMap: [{ transcript: "sorry, no — that's my old work number", question: "Bẫy tự sửa số!" }],
        trapCode: "T7",
        wrongByChoice: {
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống số điện thoại — câu này rất dễ lấy điểm nếu chờ hết câu sau chữ “sorry, no”.",
          },
          DEFAULT: {
            trapCode: "T7",
            teacherLine:
              "Bẫy đổi thông tin giữa câu! Daniel đọc nhầm số cơ quan cũ (“910”) rồi tự sửa ngay sau chữ “sorry, no” thành số di động “07482 615 304”.",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại khoảnh khắc nhân vật dừng lại và tự đính chính số điện thoại.",
          answerLine: "Chữ “sorry, no” xóa bỏ “910” — chốt lại số đúng là “07482 615 304”.",
          peerWho: "minh",
          peerLine: "Em hay gõ nhanh quá, ghi xong “910” là thả tay luôn nên dính bẫy tự sửa liền!",
        },
        studentQA: [
          {
            id: "l2-qa1",
            tag: "Bẫy đổi ý",
            q: "Những câu báo hiệu người nói sắp sửa số điện thoại?",
            a: "Hãy luôn cảnh giác sau: **“sorry, no”**, **“actually”**, **“I mean”**, hoặc **“that's my old number”**. Chờ người nói đọc xong mới chốt đáp án!",
          },
          {
            id: "l2-qa2",
            tag: "Định dạng số",
            q: "Viết liền “07482615304” hay tách khoảng trắng đều đúng?",
            a: "Đều được chấm đúng miễn đủ 11 chữ số và đúng thứ tự.",
          },
        ],
      },
      {
        number: 3,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Street address",
        answer: ["18 Beacon Road", "18 beacon road"],
        maxWords: 3,
        evidenceId: "q3",
        evidenceTurnId: "p1-t8",
        clipStartTurnId: "p1-t7",
        clipEndTurnId: "p1-t8",
        evidenceQuote: "I live at 18 Beacon Road, just past the bridge.",
        paraphraseMap: [{ transcript: "18 Beacon Road", question: "Street address" }],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Bạn nghe đúng số nhà rồi nhưng sai chính tả tên đường! Đáp án chuẩn: “18 Beacon Road”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 3. Chú ý lễ tân hỏi “street name and house number”.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Kiểm tra lại xem bạn có ghi nhầm mã bưu điện (“BH4 2LP”) thay vì số nhà và tên đường “18 Beacon Road” không nhé.",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại đúng câu Daniel đọc địa chỉ nhà.",
          answerLine: "Ghi đủ cả số nhà và tên đường: “18 Beacon Road” (chữ số đếm là 1 từ/số riêng nên vẫn vừa giới hạn).",
        },
        studentQA: [
          {
            id: "l3-qa1",
            tag: "Số đếm",
            q: "“18” có bị tính vượt giới hạn 2 từ không?",
            a: "Đề ghi **“NO MORE THAN TWO WORDS AND/OR A NUMBER”** — nghĩa là **2 từ + 1 số** vẫn hợp lệ hoàn toàn! “18” (1 số) + “Beacon Road” (2 từ).",
          },
          {
            id: "l3-qa2",
            tag: "Bẫy thừa ý",
            q: "Có cần điền mã “BH4 2LP” không?",
            a: "Không nhé! Form hỏi **“Street address”** (địa chỉ đường), mã bưu điện là thông tin thêm ở cuối câu.",
          },
        ],
      },
      {
        number: 4,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Preferred activity",
        answer: ["kayaking", "Kayaking"],
        maxWords: 2,
        evidenceId: "q4",
        evidenceTurnId: "p1-t10",
        clipStartTurnId: "p1-t9",
        clipEndTurnId: "p1-t10",
        evidenceQuote: "I did a lot of cycling last year, so I actually want to try kayaking this time",
        paraphraseMap: [{ transcript: "actually want to try kayaking", question: "Preferred activity" }],
        trapCode: "T4",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Gần đúng rồi nhưng sai chính tả! Nhớ chữ “y” và đuôi “-ing”: “kayaking”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 4. Lễ tân liệt kê 3 môn rồi Daniel chốt lại 1 môn.",
          },
          DEFAULT: {
            trapCode: "T4",
            teacherLine:
              "Bẫy nhầm quá khứ với hiện tại! Daniel nhắc “cycling” là môn đã làm **năm ngoái** (“last year”), còn lần này anh ấy muốn thử **“kayaking”**!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe kỹ câu trả lời có chữ “actually” của Daniel.",
          answerLine: "“cycling” là năm ngoái; môn mới muốn đăng ký lần này là “kayaking”.",
        },
        studentQA: [
          {
            id: "l4-qa1",
            tag: "Bẫy thời gian",
            q: "Làm sao không ghi nhầm “cycling”?",
            a: "Mỗi khi nghe thấy danh từ đầu tiên đi kèm **“last year / used to / before”**, hãy khoanh loại ngay — đáp án thật luôn nằm sau **“so / actually / this time”**!",
          },
          {
            id: "l4-qa2",
            tag: "Từ loại",
            q: "Viết “kayak” thay vì “kayaking” được không?",
            a: "Không nên! Trong câu nói về hoạt động/môn thể thao, dạng chuẩn là danh động từ **“kayaking”**.",
          },
        ],
      },
      {
        number: 5,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Current level",
        answer: ["beginner", "Beginner"],
        maxWords: 2,
        evidenceId: "q5",
        evidenceTurnId: "p1-t12",
        clipStartTurnId: "p1-t11",
        clipEndTurnId: "p1-t12",
        evidenceQuote: "so I'm still really a beginner.",
        paraphraseMap: [{ transcript: "still really a beginner", question: "Current level" }],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chữ “nn”: “b-e-g-i-**n-n**-e-r” (“beginner”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 5. Đáp án nằm ngay cuối câu trả lời của Daniel.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Đừng nhầm với “intermediate” hay “advanced” — Daniel mới đi thử 2 lần nên vẫn là “beginner”.",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại 3 mức độ lễ tân đưa ra và câu chốt của Daniel.",
          answerLine: "Anh ấy chốt rõ: “still really a beginner” → điền “beginner”.",
        },
        studentQA: [
          {
            id: "l5-qa1",
            tag: "Chính tả",
            q: "“beginner” có 2 chữ “n” đúng không?",
            a: "Đúng rồi! **b-e-g-i-n-n-e-r** (gấp đôi “n” trước “-er”). Rất nhiều bạn mất điểm oan ở từ quen này.",
          },
          {
            id: "l5-qa2",
            tag: "Ngữ cảnh",
            q: "Đã chèo 2 lần rồi sao không phải “intermediate”?",
            a: "Người nói tự đánh giá rõ “so I'm still really a beginner” — luôn tin theo kết luận trực tiếp của người nói!",
          },
        ],
      },
      {
        number: 6,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Preferred session day (evening)",
        answer: ["Thursday", "thursday"],
        maxWords: 2,
        evidenceId: "q6",
        evidenceTurnId: "p1-t14",
        clipStartTurnId: "p1-t13",
        clipEndTurnId: "p1-t14",
        evidenceQuote: "Tuesday morning sounds nice, wait — no, I have a weekly team meeting on Tuesdays. Let's put me down for Thursday evening instead.",
        paraphraseMap: [{ transcript: "wait — no... Thursday evening instead", question: "Preferred session day" }],
        trapCode: "T7",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chính tả tên thứ: “Thursday” (có chữ “r” sau “u”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 6. Form đã in sẵn chữ “evening” rồi, chỉ cần nghe tên thứ.",
          },
          DEFAULT: {
            trapCode: "T7",
            teacherLine:
              "Bẫy đổi ý giữa câu! Daniel khen “Tuesday” nghe hay nhưng ngay sau chữ **“wait — no”** anh ấy báo bận họp và đổi sang **“Thursday”**!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại chỗ Daniel ngắt lời tự sửa từ “Tuesday” sang buổi tối khác.",
          answerLine: "Sau cụm “instead” là thứ chính xác: “Thursday”.",
          peerWho: "lan",
          peerLine: "Cứ nghe thấy chữ “evening” trên đề là loại luôn “Tuesday morning” được từ trước rồi!",
        },
        studentQA: [
          {
            id: "l6-qa1",
            tag: "Đọc trước đề",
            q: "Mẹo dùng chữ “evening” in sẵn trên đề?",
            a: "Trước khi audio chạy, thấy ô ghi **“____ evening”** thì biết chắc đáp án phải là buổi tối → nghe thấy “Tuesday **morning**” là gạch bỏ được ngay!",
          },
          {
            id: "l6-qa2",
            tag: "Dấu hiệu",
            q: "Từ “instead” cuối câu quan trọng cỡ nào?",
            a: "Rất quan trọng! “X instead” nghĩa là **chốt chọn X để thay cho lựa chọn cũ**.",
          },
        ],
      },
      {
        number: 7,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Autumn start time",
        answer: ["6.00", "6:00", "6"],
        maxWords: 2,
        evidenceId: "q7",
        evidenceTurnId: "p1-t15",
        clipStartTurnId: "p1-t15",
        clipEndTurnId: "p1-t15",
        evidenceQuote: "our autumn timetable actually starts this week, so we begin at 6.00 instead of six thirty.",
        paraphraseMap: [{ transcript: "begin at 6.00 instead of six thirty", question: "Autumn start time" }],
        trapCode: "T7",
        wrongByChoice: {
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 7. Nghe lại câu lễ tân cập nhật giờ mùa thu nhé.",
          },
          DEFAULT: {
            trapCode: "T7",
            teacherLine:
              "Bẫy bị lật giờ phút chót! Ban đầu Claire nói “six thirty” (6:30), nhưng ngay sau chữ “Wait — actually” cô ấy đổi giờ mùa thu thành **“6.00”** (6:00 pm)!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại đúng 1 câu tự đính chính của Claire về lịch mùa thu.",
          answerLine: "Từ “instead of six thirty” xác nhận giờ mới là “6.00” (chấp nhận cả “6:00” hoặc “6”).",
        },
        studentQA: [
          {
            id: "l7-qa1",
            tag: "Ghi giờ",
            q: "Ghi “6:00” hay “6.00” đều được chấm đúng?",
            a: "Đúng nhé! Cả **“6:00”**, **“6.00”** lẫn **“6”** đều hợp lệ vì đề đã in sẵn chữ “pm”.",
          },
          {
            id: "l7-qa2",
            tag: "Bẫy đổi ý",
            q: "Sao Claire lại nhắc “six thirty” trước?",
            a: "Đề cố tình đưa **giờ cũ** ra trước để bẫy bạn ghi vội, rồi mới sửa bằng “autumn timetable actually starts this week…”.",
          },
        ],
      },
      {
        number: 8,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Monthly fee (£)",
        answer: ["52", "fifty-two", "fifty two"],
        maxWords: 2,
        evidenceId: "q8",
        evidenceTurnId: "p1-t17",
        clipStartTurnId: "p1-t16",
        clipEndTurnId: "p1-t17",
        evidenceQuote: "used to be 45 pounds a month, but from April it went up to 52 pounds",
        paraphraseMap: [{ transcript: "went up to 52 pounds", question: "Monthly fee (£)" }],
        trapCode: "T4",
        wrongByChoice: {
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống giá tiền. Giá mới là con số sau chữ “but from April”.",
          },
          DEFAULT: {
            trapCode: "T4",
            teacherLine:
              "Bẫy giá cũ vs giá mới! “45 pounds” là giá **cũ** (“used to be”), còn giá **hiện nay** đã tăng lên **“52”** bảng!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại chỗ Claire so sánh giá cũ và giá từ tháng Tư.",
          answerLine: "Giá đang áp dụng là “52” (vì form có sẵn ký hiệu “£” nên chỉ cần ghi số).",
          peerWho: "minh",
          peerLine: "Cụm “used to be” đúng là sát thủ — nghe 45 xong cứ thế ghi vào là bay mất 1 điểm!",
        },
        studentQA: [
          {
            id: "l8-qa1",
            tag: "Dấu hiệu giá cũ",
            q: "Những cụm nào báo hiệu con số sắp bị thay thế?",
            a: "Nghe thấy **“used to be”**, **“was previously”**, hoặc **“last year it cost”** thì khoanh tạm thôi — chờ sau chữ **“but now / went up to”** mới ghi!",
          },
          {
            id: "l8-qa2",
            tag: "Ký hiệu tiền",
            q: "Có nên viết “£52” khi form đã có sẵn chữ “£”?",
            a: "Chỉ nên ghi **“52”** cho sạch và tránh lặp ký hiệu.",
          },
        ],
      },
      {
        number: 9,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Item to bring (plus spare clothes)",
        answer: ["towel", "Towel"],
        maxWords: 2,
        evidenceId: "q9",
        evidenceTurnId: "p1-t19",
        clipStartTurnId: "p1-t18",
        clipEndTurnId: "p1-t19",
        evidenceQuote: "Just bring a spare change of clothes and a towel.",
        paraphraseMap: [{ transcript: "a spare change of clothes and a towel", question: "plus spare clothes: a (9)" }],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chính tả: “t-o-w-e-l” (“towel” — khăn tắm).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 9. Nghe cụm “a spare change of clothes and a ___”.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Đừng nhầm “life jacket” (đồ câu lạc bộ **phát sẵn**) với thứ Daniel phải tự mang là “towel”!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại câu Claire phân biệt đồ được phát và đồ tự mang.",
          answerLine: "Ngay sau “spare change of clothes and a” là từ “towel”.",
        },
        studentQA: [
          {
            id: "l9-qa1",
            tag: "Mẹo loại nhiễu",
            q: "“water bottle” ở cuối câu có điền được không?",
            a: "Không nên! Vì “water bottle” được thêm sau bằng “Oh, and…”, còn đúng cấu trúc nối trực tiếp với “spare clothes” là **“towel”**.",
          },
          {
            id: "l9-qa2",
            tag: "Chính tả",
            q: "Nhiều bạn nhầm “towel” với “tower”?",
            a: "Đúng! “towel” (đuôi **L**) là khăn tắm, còn “tower” (đuôi **R**) là tòa tháp.",
          },
        ],
      },
      {
        number: 10,
        partId: "part-1",
        groupId: "lt-p1-form",
        type: "form-completion",
        prompt: "Locked bike racks location: behind the ____",
        answer: ["cafe", "café", "Cafe"],
        maxWords: 2,
        evidenceId: "q10",
        evidenceTurnId: "p1-t21",
        clipStartTurnId: "p1-t20",
        clipEndTurnId: "p1-t21",
        evidenceQuote: "we recommend using the locked bike racks behind the cafe.",
        paraphraseMap: [{ transcript: "locked bike racks behind the cafe", question: "behind the (10)" }],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Gần đúng rồi! Kiểm tra lại chính tả: “cafe” (hoặc “café”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu cuối Part 1 — nghe cụm “behind the ___”.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Đừng ghi “car park” (bãi đỗ xe phía trước hay đầy) — giá để xe đạp có khóa nằm sau **“cafe”**!",
          },
        },
        coreExplanation: {
          locateLine: "Nghe lại câu chốt cuối cùng của Claire về chỗ gửi xe đạp.",
          answerLine: "Ngay sau chữ “behind the” là địa điểm “cafe”.",
        },
        studentQA: [
          {
            id: "l10-qa1",
            tag: "Dấu tiếng Pháp",
            q: "Gõ “cafe” không dấu có được chấm đúng không?",
            a: "Được nhé! Trong IELTS Listening, cả **“cafe”** lẫn **“café”** đều được tính đúng.",
          },
          {
            id: "l10-qa2",
            tag: "Tự kiểm tra",
            q: "Bẫy địa điểm ở câu này nằm chỗ nào?",
            a: "Người nói nhắc **“car park”** trước rồi mới nói **“bike racks behind the cafe”** — luôn lắng nghe đúng vị trí của thứ câu hỏi cần!",
          },
        ],
      },
    ],
  },
];

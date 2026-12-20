import type { Passage, QuestionGroup } from "../types";

export const PASSAGE_1: Passage = {
  id: "passage-1",
  number: 1,
  title: "Bioluminescence: Living Light",
  subtitle: "Reading Passage 1 · Questions 1–13 · Recommended time: 20 minutes",
  topic: "Marine Biology",
  wordCount: 470,
  paragraphs: [
    {
      id: "p1-a",
      label: "A",
      segments: [
        {
          evId: "q1",
          text: "Bioluminescence is the production and emission of light by a living organism. It occurs widely across the natural world, from glowing fungi on a forest floor to the flashing lanterns of fireflies, yet it is in the ocean that the phenomenon is most common.",
        },
        " Scientists estimate that the majority of animals living in the open sea below a few hundred metres are capable of producing their own light. ",
        {
          evId: "q6",
          text: "On land the ability is comparatively rare, but in the deep ocean, where sunlight never reaches, glowing bodies are the rule rather than the exception.",
        },
        " ",
        {
          evId: "q13",
          text: "Most of this ocean light is blue, the colour that travels furthest through seawater.",
        },
      ],
    },
    {
      id: "p1-b",
      label: "B",
      segments: [
        {
          evId: "q2",
          text: "The light is the result of a chemical reaction.",
        },
        " In most species it involves a ",
        {
          evId: "q10",
          text: "light-emitting molecule called luciferin",
        },
        " and an enzyme called luciferase. When luciferin reacts with oxygen, in a process ",
        {
          evId: "q11",
          text: "controlled by luciferase",
        },
        ", energy is released in the form of light. Crucially, ",
        {
          evId: "q12",
          text: 'almost none of this energy escapes as heat, which is why biologists describe the glow as "cold light".',
        },
        " An ordinary light bulb, by contrast, wastes most of its energy warming the air around it.",
      ],
    },
    {
      id: "p1-c",
      label: "C",
      segments: [
        {
          evId: "q3",
          text: "For many creatures, light is a language. Fireflies are the most familiar example: males and females flash to one another in patterns that are unique to their species, allowing them to find a suitable mate in the dark.",
        },
        " ",
        {
          evId: "q7",
          text: "Each species has its own rhythm of flashes, and a female will respond only to the correct sequence.",
        },
        " In this way light functions much as birdsong does, advertising an individual's identity and availability to potential partners.",
      ],
    },
    {
      id: "p1-d",
      label: "D",
      segments: [
        {
          evId: "q4",
          text: "Other animals use light to hunt.",
        },
        " ",
        {
          evId: "q8",
          text: "The deep-sea anglerfish carries a glowing lure on a stalk above its mouth; smaller fish, drawn towards the light in the darkness, swim straight into its jaws.",
        },
        " The cookie-cutter shark is thought to glow in a way that disguises its outline while leaving a small dark patch resembling a tiny fish, tempting larger predators close enough to bite. For these hunters, light is simply bait.",
      ],
    },
    {
      id: "p1-e",
      label: "E",
      segments: [
        {
          evId: "q5",
          text: "Light can also save a life. When attacked, some squid eject a cloud of glowing material instead of dark ink, confusing a predator while the squid escapes into the gloom.",
        },
        " Many small sea creatures use a trick called counter-illumination: they glow faintly on their undersides so that, seen from below, their silhouettes disappear against the dim light filtering down from the surface. Still others light up suddenly to startle an attacker, or to summon an even larger predator that will threaten the animal attacking them.",
      ],
    },
    {
      id: "p1-f",
      label: "F",
      segments: [
        "Bioluminescence has proved valuable to people as well. ",
        {
          evId: "q9",
          text: "The genes responsible for light production have been transferred into other organisms so that researchers can watch processes that would otherwise be invisible.",
        },
        " By attaching a luminescent tag to a virus or a cancer cell, scientists can follow its movement through a living body. Such techniques have become a standard tool in medical and biological laboratories around the world.",
      ],
    },
  ],
};

const HEADING_OPTIONS = [
  { value: "i", label: "i — How light is produced chemically" },
  { value: "ii", label: "ii — Light as a defence" },
  { value: "iii", label: "iii — A definition and where it occurs" },
  { value: "iv", label: "iv — Using light to find a mate" },
  { value: "v", label: "v — Practical uses for scientists" },
  { value: "vi", label: "vi — The high cost of glowing" },
  { value: "vii", label: "vii — Attracting a meal" },
  { value: "viii", label: "viii — Light and human emotion" },
];

const TFNG_OPTIONS = [
  { value: "TRUE", label: "TRUE" },
  { value: "FALSE", label: "FALSE" },
  { value: "NOT GIVEN", label: "NOT GIVEN" },
];

export const PASSAGE_1_GROUPS: QuestionGroup[] = [
  {
    id: "p1-headings",
    passageId: "passage-1",
    rangeLabel: "Questions 1–5",
    title: "Matching Headings",
    instruction:
      "The passage has six paragraphs, A–F. Choose the correct heading for paragraphs A–E from the list of headings below. Write the correct number, i–viii.",
    type: "matching-headings",
    sharedOptions: HEADING_OPTIONS,
    questions: [
      {
        number: 1,
        passageId: "passage-1",
        groupId: "p1-headings",
        type: "matching-headings",
        prompt: "Paragraph A",
        options: HEADING_OPTIONS,
        answer: ["iii"],
        evidenceId: "q1",
        evidenceParaId: "p1-a",
        evidenceQuote:
          "Bioluminescence is the production and emission of light by a living organism. It occurs widely across the natural world...",
        paraphraseMap: [
          { passage: "the production and emission of light by a living organism", question: "A definition" },
          { passage: "across the natural world... in the ocean", question: "where it occurs" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          i: {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn “i” — nhưng đoạn A chỉ mới định nghĩa và nói nơi hiện tượng xuất hiện. Phản ứng hóa học nằm ở đoạn B cơ!",
          },
          v: {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn “v” — ứng dụng cho nhà khoa học là nội dung đoạn F (cuối bài), không phải đoạn mở đầu A.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Câu 1 chưa có đáp án. Với “Matching Headings”, hãy luôn đọc 1–2 câu đầu của đoạn trước khi chọn.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine:
              "Heading bạn chọn chỉ khớp một chi tiết lẻ hoặc đoạn khác. Đoạn A làm 2 việc rất rõ: định nghĩa “bioluminescence” và chỉ ra nơi nó phổ biến nhất.",
          },
        },
        coreExplanation: {
          locateLine: "Nhìn ngay 2 câu đầu đoạn A — đây là nơi tác giả mở khái niệm.",
          answerLine:
            "Đoạn A vừa định nghĩa (“the production and emission of light by a living organism”) vừa so sánh môi trường (“on land” vs “deep ocean”), nên khớp trọn vẹn “iii”.",
          peerWho: "lan",
          peerLine: "À, mẹo hay là đoạn mở bài thường cho luôn “definition” và bức tranh chung, nên liếc câu đầu là ra ngay “iii”!",
        },
        studentQA: [
          {
            id: "q1-qa1",
            tag: "Loại trừ",
            q: "Tại sao không dùng “vi” hay “viii” cho đoạn nào cả?",
            a: "Trong “Matching Headings” luôn có **heading nhiễu** (không dùng tới). Cả bài không nói chi phí năng lượng đắt đỏ (“vi”) hay cảm xúc con người (“viii”), nên bạn loại sớm để đỡ rối.",
          },
          {
            id: "q1-qa2",
            tag: "Chiến thuật",
            q: "Đọc đoạn A thấy có nhắc “blue colour”, có cần quan tâm khi chọn heading?",
            a: "Không nhé! Đó chỉ là chi tiết phụ để minh họa cho “in the ocean”. Heading phải bao trùm **ý chính cả đoạn**, không chạy theo 1 câu cuối.",
          },
        ],
      },
      {
        number: 2,
        passageId: "passage-1",
        groupId: "p1-headings",
        type: "matching-headings",
        prompt: "Paragraph B",
        options: HEADING_OPTIONS,
        answer: ["i"],
        evidenceId: "q2",
        evidenceParaId: "p1-b",
        evidenceQuote: "The light is the result of a chemical reaction.",
        paraphraseMap: [
          { passage: "the result of a chemical reaction", question: "produced chemically" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          vi: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “vi (high cost)” vì thấy chữ “wastes most of its energy” — nhưng đó là bóng đèn thường (“ordinary light bulb”), KHÔNG phải sinh vật phát sáng!",
          },
          iii: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “iii” — đó là tiêu đề của đoạn A. Đoạn B đi sâu vào cơ chế hóa học tạo ra ánh sáng.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 2. Câu đầu đoạn B đã cho đáp án rất trực tiếp rồi đấy!",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Hãy nhìn lại câu mở đầu đoạn B: từ khóa trung tâm là “chemical reaction”, khớp thẳng với heading “i”.",
          },
        },
        coreExplanation: {
          locateLine: "Ngay câu 1 đoạn B: “The light is the result of a chemical reaction.”",
          answerLine:
            "Toàn bộ đoạn B giải thích cách “luciferin” + oxy + “luciferase” tạo ánh sáng lạnh, nên đáp án chính xác là “i — How light is produced chemically”.",
          peerWho: "minh",
          peerLine: "Em hay dính bẫy chữ “wastes energy” tưởng là “high cost”, hóa ra đó là câu so sánh bóng đèn thường!",
        },
        studentQA: [
          {
            id: "q2-qa1",
            tag: "Bẫy từ khóa",
            q: "Thấy “energy is released” và “wastes most of its energy” sao không chọn “vi”?",
            a: "Vì bài nói **sinh vật** gần như không mất nhiệt (“almost none escapes as heat”) — tức là hiệu suất rất cao, trái ngược hoàn toàn với “high cost”.",
          },
          {
            id: "q2-qa2",
            tag: "Từ vựng",
            q: "Từ “cold light” ở cuối đoạn B có vai trò gì?",
            a: "Nó nhấn mạnh ánh sáng sinh học không tỏa nhiệt mạnh như bóng đèn thường. Chi tiết này sẽ quay lại ở câu **12** phần Summary Completion.",
          },
        ],
      },
      {
        number: 3,
        passageId: "passage-1",
        groupId: "p1-headings",
        type: "matching-headings",
        prompt: "Paragraph C",
        options: HEADING_OPTIONS,
        answer: ["iv"],
        evidenceId: "q3",
        evidenceParaId: "p1-c",
        evidenceQuote:
          "Fireflies are the most familiar example: males and females flash to one another... allowing them to find a suitable mate in the dark.",
        paraphraseMap: [
          { passage: "flash to one another... find a suitable mate", question: "Using light to find a mate" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          viii: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “viii (human emotion)” — đoạn C nói đom đóm tìm bạn đời, hoàn toàn không nhắc cảm xúc con người.",
          },
          vii: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “vii (attracting a meal)” — săn mồi bằng ánh sáng là đoạn D, còn đoạn C là “find a suitable mate” (tìm bạn tình).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 3. Để ý cụm “find a suitable mate” lặp lại nghĩa rất rõ với heading “iv”.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Đoạn C dùng ẩn dụ “light is a language” rồi giải thích ngay mục đích giao tiếp là tìm bạn đời (“mate”).",
          },
        },
        coreExplanation: {
          locateLine: "Đọc câu 2 đoạn C: tác giả lấy đom đóm làm ví dụ minh họa cho “language”.",
          answerLine:
            "Mục đích chính là “find a suitable mate” và cuối đoạn nhắc lại “potential partners”, nên đáp án là “iv”.",
        },
        studentQA: [
          {
            id: "q3-qa1",
            tag: "Paraphrase",
            q: "Câu cuối nhắc “birdsong” có làm đổi ý chính không?",
            a: "Không nhé — “functions much as birdsong does” chỉ là **phép so sánh** để giải thích cách ánh sáng giúp tìm bạn tình, giống tiếng chim hót.",
          },
          {
            id: "q3-qa2",
            tag: "Mẹo đọc nhanh",
            q: "Câu 1 chỉ nói “light is a language”, sao biết ngay là “mate”?",
            a: "Đó là lý do trong IELTS ta luôn đọc tiếp **câu 2** khi câu 1 còn ẩn dụ. Câu 2 mở rõ nghĩa bằng ví dụ “fireflies... find a suitable mate”.",
          },
        ],
      },
      {
        number: 4,
        passageId: "passage-1",
        groupId: "p1-headings",
        type: "matching-headings",
        prompt: "Paragraph D",
        options: HEADING_OPTIONS,
        answer: ["vii"],
        evidenceId: "q4",
        evidenceParaId: "p1-d",
        evidenceQuote: "Other animals use light to hunt.",
        paraphraseMap: [
          { passage: "use light to hunt / light is simply bait", question: "Attracting a meal" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          ii: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “ii (defence)” — nhưng đoạn D nói kẻ săn mồi dùng ánh sáng để **bẫy con mồi** (“hunt”, “bait”), còn tự vệ nằm ở đoạn E!",
          },
          iv: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “iv” — đó là tìm bạn đời (đoạn C). Đoạn D chuyển sang “use light to hunt”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Câu 4 chưa chọn. Chỉ cần nhìn 6 chữ đầu tiên của đoạn D là ra ngay đáp án.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Để ý cặp câu mở và chốt của đoạn D: “use light to hunt” và “light is simply bait” — rõ ràng là thu hút con mồi (“meal”).",
          },
        },
        coreExplanation: {
          locateLine: "Câu đầu đoạn D mở rất gọn: “Other animals use light to hunt.”",
          answerLine:
            "Cả cá cần câu (“anglerfish”) lẫn cá mập cắt bánh đều dùng ánh sáng làm mồi nhử (“bait”), khớp chính xác “vii — Attracting a meal”.",
          peerWho: "lan",
          peerLine: "Cặp đoạn C–D–E đi theo đúng 3 công dụng: tìm bạn tình (“iv”) → săn mồi (“vii”) → tự vệ (“ii”)!",
        },
        studentQA: [
          {
            id: "q4-qa1",
            tag: "Từ vựng",
            q: "Từ “bait” ở cuối đoạn nghĩa là gì?",
            a: "“Bait” = **mồi nhử** (dùng để dụ cá hoặc con mồi đến gần). Thấy từ này là chốt ngay “Attracting a meal”.",
          },
          {
            id: "q4-qa2",
            tag: "Phân biệt",
            q: "Cá mập “disguises its outline” nghe giống ngụy trang tự vệ sao vẫn là “vii”?",
            a: "Đọc hết câu: nó ngụy trang để **nhử kẻ săn mồi lớn hơn lại gần rồi cắn** (“tempting larger predators close enough to bite”). Đó vẫn là đi săn!",
          },
        ],
      },
      {
        number: 5,
        passageId: "passage-1",
        groupId: "p1-headings",
        type: "matching-headings",
        prompt: "Paragraph E",
        options: HEADING_OPTIONS,
        answer: ["ii"],
        evidenceId: "q5",
        evidenceParaId: "p1-e",
        evidenceQuote:
          "Light can also save a life. When attacked, some squid eject a cloud of glowing material instead of dark ink, confusing a predator...",
        paraphraseMap: [
          { passage: "save a life / when attacked / confusing a predator", question: "Light as a defence" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          vii: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “vii (attracting a meal)” — nhưng ở đoạn E, “predator” là kẻ đang **tấn công**, con mực phát sáng để chạy thoát chứ không phải để ăn!",
          },
          v: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “v (practical uses)” — ứng dụng trong phòng thí nghiệm nằm ở đoạn F nhé.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 5. Câu đầu đoạn E (“save a life”) báo hiệu ngay chủ đề phòng vệ.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Toàn đoạn E liệt kê 3 cách sinh vật sống sót khi bị tấn công: mực phun chất phát sáng, “counter-illumination”, và làm kẻ thù giật mình.",
          },
        },
        coreExplanation: {
          locateLine: "Ngay câu 1–2 đoạn E: “Light can also save a life. When attacked…”",
          answerLine:
            "Mọi ví dụ đều xoay quanh trốn thoát kẻ săn mồi, nên tiêu đề chính xác là “ii — Light as a defence”.",
        },
        studentQA: [
          {
            id: "q5-qa1",
            tag: "Từ vựng",
            q: "“Counter-illumination” nghĩa là gì mà giúp tự vệ?",
            a: "Là phát sáng mờ ở bụng để bóng đen dưới biển **tàng hình** trước ánh sáng yếu từ mặt nước — kẻ săn mồi nhìn từ dưới lên không thấy.",
          },
          {
            id: "q5-qa2",
            tag: "Cấu trúc bài",
            q: "Thế đoạn F ứng với heading nào?",
            a: "Đoạn F là “v — Practical uses for scientists”, vì nói về chuyển gen và gắn thẻ phát sáng theo dõi virus/tế bào ung thư (đề chỉ hỏi A–E).",
          },
        ],
      },
    ],
  },
  {
    id: "p1-tfng",
    passageId: "passage-1",
    rangeLabel: "Questions 6–9",
    title: "True / False / Not Given",
    instruction:
      "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees, FALSE if it contradicts, or NOT GIVEN if there is no information.",
    type: "tfng",
    questions: [
      {
        number: 6,
        passageId: "passage-1",
        groupId: "p1-tfng",
        type: "tfng",
        prompt: "Bioluminescence is more common in land animals than in sea animals.",
        options: TFNG_OPTIONS,
        answer: ["FALSE"],
        evidenceId: "q6",
        evidenceParaId: "p1-a",
        evidenceQuote:
          "On land the ability is comparatively rare, but in the deep ocean, where sunlight never reaches, glowing bodies are the rule rather than the exception.",
        paraphraseMap: [
          { passage: "On land... comparatively rare / in the deep ocean... the rule", question: "more common in land animals than in sea animals (ngược hoàn toàn)" },
        ],
        trapCode: "T6",
        wrongByChoice: {
          TRUE: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “TRUE” — nhưng câu hỏi đảo ngược chiều so sánh! Bài viết nói trên cạn **hiếm** (“comparatively rare”), còn dưới biển sâu mới phổ biến.",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn “NOT GIVEN” — thực ra bài CÓ so sánh trực tiếp đất liền và đại dương ngay cuối đoạn A đấy.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 6. Câu T/F/NG luôn đi theo thứ tự từ trên xuống, hãy tìm ngay ở đoạn A.",
          },
          DEFAULT: {
            trapCode: "T6",
            teacherLine: "Đề bài lật ngược hoàn toàn “more common on land” so với “comparatively rare on land”.",
          },
        },
        coreExplanation: {
          locateLine: "Quay lại câu 4 đoạn A — cụm “On land… but in the deep ocean…”.",
          answerLine:
            "Đề nói phổ biến ở trên cạn hơn dưới biển, trái ngược 100% với bài (“rare” trên cạn, “the rule” dưới biển) → đáp án là “FALSE”.",
        },
        studentQA: [
          {
            id: "q6-qa1",
            tag: "Phân biệt",
            q: "Làm sao phân biệt nhanh “FALSE” với “NOT GIVEN” ở câu so sánh?",
            a: "Nếu bài **có nhắc cả hai đối tượng** và đặt kết quả ngược lại → “FALSE”. Chỉ khi bài không hề so sánh hai thứ đó mới là “NOT GIVEN” (như câu 8).",
          },
          {
            id: "q6-qa2",
            tag: "Cụm từ hay",
            q: "“the rule rather than the exception” nghĩa là gì?",
            a: "Nghĩa là **chuyện phổ biến/bình thường**, chứ không phải ngoại lệ hiếm gặp.",
          },
        ],
      },
      {
        number: 7,
        passageId: "passage-1",
        groupId: "p1-tfng",
        type: "tfng",
        prompt: "A female firefly will respond to the flashing pattern of any firefly species.",
        options: TFNG_OPTIONS,
        answer: ["FALSE"],
        evidenceId: "q7",
        evidenceParaId: "p1-c",
        evidenceQuote:
          "Each species has its own rhythm of flashes, and a female will respond only to the correct sequence.",
        paraphraseMap: [
          { passage: "respond only to the correct sequence", question: "any firefly species (sai mức độ!)" },
        ],
        trapCode: "T5",
        wrongByChoice: {
          TRUE: {
            trapCode: "T5",
            teacherLine:
              "Bạn chọn “TRUE” — dính bẫy sai mức độ! Đề dùng chữ “any” (bất kỳ loài nào), trong khi bài chốt cứng “only to the correct sequence” (chỉ đúng chuỗi của loài mình).",
          },
          "NOT GIVEN": {
            trapCode: "T5",
            teacherLine:
              "Bạn chọn “NOT GIVEN” — nhưng đoạn C nói rõ “will respond only to the correct sequence”, mâu thuẫn trực tiếp với “any firefly species” nên phải là “FALSE”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 7. Luôn gạch chân từ cực đoan như “any”, “only”, “all” trong câu T/F/NG!",
          },
          DEFAULT: {
            trapCode: "T5",
            teacherLine: "Từ khóa quyết định ở đây là cặp từ đối lập “any” ↔ “only”.",
          },
        },
        coreExplanation: {
          locateLine: "Nhìn câu 3 đoạn C ngay sau ví dụ đom đóm.",
          answerLine:
            "Đề nói phản hồi với **bất kỳ** loài nào (“any”), bài khẳng định **chỉ** phản hồi đúng nhịp của loài mình (“only”) → “FALSE”.",
          peerWho: "minh",
          peerLine: "Thấy chữ “any” ở câu hỏi với chữ “only” trong bài là đèn đỏ bẫy sai mức độ bật sáng ngay!",
        },
        studentQA: [
          {
            id: "q7-qa1",
            tag: "Bẫy mức độ",
            q: "Những từ cực đoan nào hay gây bẫy “FALSE” như vậy?",
            a: "Hãy cảnh giác với: **“all / every / any / always / never / only / the only”**. Chỉ cần bài có ngoại lệ hoặc thu hẹp phạm vi là câu thành “FALSE”.",
          },
          {
            id: "q7-qa2",
            tag: "Từ vựng",
            q: "“sequence” trong ngữ cảnh này dịch sao cho tự nhiên?",
            a: "Là **chuỗi / trình tự nhịp chớp sáng** đặc trưng riêng của từng loài đom đóm.",
          },
        ],
      },
      {
        number: 8,
        passageId: "passage-1",
        groupId: "p1-tfng",
        type: "tfng",
        prompt: "The anglerfish's lure is brighter than that of any other deep-sea fish.",
        options: TFNG_OPTIONS,
        answer: ["NOT GIVEN"],
        evidenceId: "q8",
        evidenceParaId: "p1-d",
        evidenceQuote:
          "The deep-sea anglerfish carries a glowing lure on a stalk above its mouth; smaller fish, drawn towards the light in the darkness, swim straight into its jaws.",
        paraphraseMap: [
          { passage: "a glowing lure (chỉ mô tả có phát sáng)", question: "brighter than any other deep-sea fish (tự thêm so sánh nhất!)" },
        ],
        trapCode: "T0",
        wrongByChoice: {
          TRUE: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “TRUE” — dính bẫy tự suy diễn! Bài chỉ nói cái râu phát sáng (“glowing lure”), không hề nói nó **sáng nhất** so với mọi loài cá khác.",
          },
          FALSE: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “FALSE” — cẩn thận! Không tìm thấy bằng chứng chứng minh nó sáng nhất KHÔNG có nghĩa là nó kém sáng hơn. Không có phép so sánh → “NOT GIVEN”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 8. Nhớ kiểm tra xem bài có thật sự so sánh độ sáng không nhé.",
          },
          DEFAULT: {
            trapCode: "T0",
            teacherLine: "Bất cứ phép so sánh “brighter than / most / least” nào mà bài không hề nhắc đến đều là “NOT GIVEN”.",
          },
        },
        coreExplanation: {
          locateLine: "Tìm từ “anglerfish” ở đoạn D — chỉ có đúng 1 câu nói về loài này.",
          answerLine:
            "Bài mô tả mồi câu phát sáng thu hút cá nhỏ, hoàn toàn **không so sánh độ sáng** với các loài cá biển sâu khác → “NOT GIVEN”.",
          peerWho: "lan",
          peerLine: "Ôi câu này dễ bị suy diễn quá! Có nhắc “anglerfish” thật nhưng vụ “brighter than” là bài không hề nói.",
        },
        studentQA: [
          {
            id: "q8-qa1",
            tag: "Quy tắc vàng",
            q: "Khi nào đề viết kiểu “A is more X than B” mà lại là “NOT GIVEN”?",
            a: "Khi bài có nhắc đến **A** và tính chất **X**, nhưng **không hề so sánh A với B** về X. Đừng tự suy luận từ kiến thức ngoài đời.",
          },
          {
            id: "q8-qa2",
            tag: "Kiểm tra nhanh",
            q: "Có cần đọc tiếp sang câu cá mập để tìm độ sáng không?",
            a: "Có thể lướt nhanh để chắc chắn: câu cá mập nói về “disguises its outline”, không hề nhắc “brightness” hay so với anglerfish.",
          },
        ],
      },
      {
        number: 9,
        passageId: "passage-1",
        groupId: "p1-tfng",
        type: "tfng",
        prompt: "Light-producing genes have been put into other organisms for research purposes.",
        options: TFNG_OPTIONS,
        answer: ["TRUE"],
        evidenceId: "q9",
        evidenceParaId: "p1-f",
        evidenceQuote:
          "The genes responsible for light production have been transferred into other organisms so that researchers can watch processes that would otherwise be invisible.",
        paraphraseMap: [
          { passage: "have been transferred into other organisms", question: "have been put into other organisms" },
          { passage: "so that researchers can watch processes", question: "for research purposes" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          FALSE: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “FALSE” — nhưng đoạn F nói đúng nguyên ý này! “Transferred into” chính là cách viết học thuật của “put into”.",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn “NOT GIVEN” — có lẽ bạn đọc lướt qua đoạn F. Câu 2 đoạn F nói rất rõ mục đích cho nhà nghiên cứu (“so that researchers can watch…”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 9. Đừng quên câu cuối của nhóm T/F/NG nằm ở đoạn F cuối bài.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Toàn bộ câu hỏi là bản paraphrase sát 100% của câu 2 đoạn F.",
          },
        },
        coreExplanation: {
          locateLine: "Nhảy xuống đoạn F — tìm từ khóa “genes”.",
          answerLine:
            "“transferred into” = “put into”, và “so that researchers can watch processes” = “for research purposes”. Khớp hoàn toàn → “TRUE”.",
        },
        studentQA: [
          {
            id: "q9-qa1",
            tag: "Paraphrase",
            q: "Đổi từ kiểu nào giúp nhận ra câu “TRUE” nhanh nhất?",
            a: "Ghi nhớ cặp paraphrase cực hay gặp: **“transferred into” = “put into”**, **“responsible for X” = “X-producing”**.",
          },
          {
            id: "q9-qa2",
            tag: "Chiến thuật",
            q: "Sao câu 9 nhảy tận đoạn F mà không ở đoạn E?",
            a: "Trong IELTS Reading, câu hỏi T/F/NG **theo đúng thứ tự nhưng có thể nhảy cóc qua một đoạn** (đoạn E đã dùng cho Q5 Heading rồi).",
          },
        ],
      },
    ],
  },
  {
    id: "p1-summary",
    passageId: "passage-1",
    rangeLabel: "Questions 10–13",
    title: "Summary Completion",
    instruction:
      "Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
    type: "summary-completion",
    summaryTitle: "How living things make light",
    summaryLines: [
      "Many marine organisms create light when a molecule called {{10}} reacts with oxygen. This reaction is controlled by an enzyme known as {{11}}. Scientists call the glow \"cold light\" because very little energy is lost as {{12}}. In the sea, the light produced is usually {{13}} in colour, as this travels furthest through water.",
    ],
    questions: [
      {
        number: 10,
        passageId: "passage-1",
        groupId: "p1-summary",
        type: "summary-completion",
        prompt: "a molecule called (10) _____ reacts with oxygen.",
        answer: ["luciferin"],
        maxWords: 2,
        evidenceId: "q10",
        evidenceParaId: "p1-b",
        evidenceQuote: "a light-emitting molecule called luciferin and an enzyme called luciferase.",
        paraphraseMap: [
          { passage: "a light-emitting molecule called luciferin", question: "a molecule called (10)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine:
              "Bạn định vị đúng chỗ rồi nhưng bị sai chính tả! Nhớ chép từng chữ từ bài đọc: “luciferin” (kết thúc bằng “-in”, không phải “-ine” hay nhầm với “luciferase”).",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Bạn điền quá số từ cho phép (“NO MORE THAN TWO WORDS”). Ở chỗ này chỉ cần đúng 1 từ: “luciferin”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 10. Chỗ trống sau “a molecule called” chắc chắn là một danh từ riêng ở đoạn B.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine:
              "Cẩn thận nhầm giữa 2 tên hóa chất cạnh nhau: “luciferin” là phân tử phản ứng, còn “luciferase” là chất xúc tác enzyme.",
          },
        },
        coreExplanation: {
          locateLine: "Quay lại đoạn B — câu 2 có cụm “molecule called”.",
          answerLine:
            "Đề hỏi “molecule”, nên điền đúng “luciferin” (còn “luciferase” là enzyme cho câu 11).",
        },
        studentQA: [
          {
            id: "q10-qa1",
            tag: "Phân biệt",
            q: "Mẹo nhớ nhanh không nhầm “luciferin” với “luciferase”?",
            a: "Trong tiếng Anh sinh học, đuôi **“-ase”** hầu như luôn là **enzyme**! Vậy “luciferase” = enzyme (câu 11), còn “luciferin” = phân tử phản ứng (câu 10).",
          },
          {
            id: "q10-qa2",
            tag: "Chính tả",
            q: "Viết hoa “Luciferin” có bị trừ điểm không?",
            a: "Trong IELTS Reading bạn viết thường hay hoa đều được chấp nhận miễn là **chính tả chuẩn xác**.",
          },
        ],
      },
      {
        number: 11,
        passageId: "passage-1",
        groupId: "p1-summary",
        type: "summary-completion",
        prompt: "controlled by an enzyme known as (11) _____.",
        answer: ["luciferase"],
        maxWords: 2,
        evidenceId: "q11",
        evidenceParaId: "p1-b",
        evidenceQuote: "When luciferin reacts with oxygen, in a process controlled by luciferase",
        paraphraseMap: [
          { passage: "in a process controlled by luciferase", question: "controlled by an enzyme known as (11)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Bạn chọn đúng enzyme rồi nhưng gõ nhầm chính tả! Chép kỹ đuôi “-ase”: “luciferase”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Quá số từ cho phép! Chỉ cần điền đúng 1 từ: “luciferase”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 11. Tìm cụm “controlled by” ngay trong đoạn B.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Đừng nhầm “luciferase” (enzyme điều khiển) với “luciferin” (phân tử phát sáng) nhé!",
          },
        },
        coreExplanation: {
          locateLine: "Ngay câu 3 đoạn B: “in a process controlled by luciferase”.",
          answerLine: "Từ cần điền chính xác là “luciferase” (1 từ, chép nguyên văn từ bài).",
        },
        studentQA: [
          {
            id: "q11-qa1",
            tag: "Từ loại",
            q: "Có cần thêm chữ “the” hay “enzyme” trước “luciferase” không?",
            a: "Không! Vì đề đã có sẵn chữ “an enzyme known as” rồi. Chỉ điền mỗi tên chất **“luciferase”** để câu đúng ngữ pháp.",
          },
          {
            id: "q11-qa2",
            tag: "Nhầm 2 chất",
            q: "Nếu mình gõ nhầm thành “luciferin” thì mất cả 2 câu 10 và 11 à?",
            a: "Đúng vậy — đây là bẫy đảo cặp cực phổ biến. Khi thấy hai thuật ngữ lạ đứng sát nhau, luôn đọc lại loại từ (**molecule** vs **enzyme**) trước khi nộp.",
          },
        ],
      },
      {
        number: 12,
        passageId: "passage-1",
        groupId: "p1-summary",
        type: "summary-completion",
        prompt: "very little energy is lost as (12) _____.",
        answer: ["heat"],
        maxWords: 2,
        evidenceId: "q12",
        evidenceParaId: "p1-b",
        evidenceQuote:
          'almost none of this energy escapes as heat, which is why biologists describe the glow as "cold light".',
        paraphraseMap: [
          { passage: "almost none of this energy escapes as heat", question: "very little energy is lost as (12)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Gần đúng rồi nhưng sai chính tả! Từ đúng là “heat” (nhiệt năng).",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Chỉ cần điền 1 từ “heat” thôi — đừng chép thêm cả cụm trước đó.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 12. Nhìn cụm “cold light” ở đoạn B sẽ thấy ngay từ cần điền đứng sát trước đó.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Chú ý paraphrase: “lost as” = “escapes as”. Năng lượng thoát ra dưới dạng “heat”.",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn B, câu 4 ngay trước cụm “cold light”.",
          answerLine: "“almost none… escapes as heat” khớp hoàn hảo với “very little… lost as heat” → đáp án “heat”.",
        },
        studentQA: [
          {
            id: "q12-qa1",
            tag: "Paraphrase",
            q: "Tại sao đề viết “lost as” mà trong bài là “escapes as”?",
            a: "Đó là paraphrase kinh điển của IELTS: **năng lượng thoát ra = năng lượng bị hao hụt/mất đi**. Hiểu được cặp đồng nghĩa là bạn bắt ngay “heat”.",
          },
          {
            id: "q12-qa2",
            tag: "Loại từ",
            q: "Điền “warm” hoặc “hot” được không?",
            a: "Không! Sau “lost as” cần một **danh từ** (không phải tính từ), và quy tắc là phải lấy **nguyên văn từ trong bài** → “heat”.",
          },
        ],
      },
      {
        number: 13,
        passageId: "passage-1",
        groupId: "p1-summary",
        type: "summary-completion",
        prompt: "the light produced is usually (13) _____ in colour",
        answer: ["blue"],
        maxWords: 2,
        evidenceId: "q13",
        evidenceParaId: "p1-a",
        evidenceQuote: "Most of this ocean light is blue, the colour that travels furthest through seawater.",
        paraphraseMap: [
          { passage: "travels furthest through seawater", question: "travels furthest through water" },
        ],
        trapCode: "E3",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Gần đúng rồi! Kiểm tra lại chính tả tên màu: “blue”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Chỉ cần 1 từ “blue” thôi — sau chữ “in colour” không cần thêm chữ “colour”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 13 — có lẽ bạn mải tìm ở đoạn B–F mà quên quay lại câu cuối đoạn A!",
          },
          DEFAULT: {
            trapCode: "E3",
            teacherLine:
              "Bẫy câu hỏi nhảy ngược đoạn: câu 10 đến 12 nằm ở đoạn B nhưng câu 13 lại **quay ngược về câu cuối đoạn A** (“travels furthest through seawater”)!",
          },
        },
        coreExplanation: {
          locateLine: "Chú ý! Câu 13 quay ngược về câu cuối đoạn A — không nằm ở đoạn B!",
          answerLine:
            "Đọc câu cuối đoạn A: “Most of this ocean light is blue, the colour that travels furthest through seawater” → đáp án là “blue”.",
          peerWho: "minh",
          peerLine: "Thảo nào nãy em tìm mãi ở đoạn B không thấy màu sắc! Summary Completion thỉnh thoảng nhảy ngược đoạn thật.",
        },
        studentQA: [
          {
            id: "q13-qa1",
            tag: "Kinh nghiệm",
            q: "Làm sao biết lúc nào Summary Completion bị nhảy ngược đoạn?",
            a: "Gạch từ khóa hiếm của câu hỏi (“colour”, “travels furthest”). Nếu quét dưới đoạn hiện tại không có, lập tức **scan ngược lên các đoạn chưa lấy màu/số**!",
          },
          {
            id: "q13-qa2",
            tag: "Từ vựng",
            q: "“seawater” khác “water” thì vẫn khớp chứ?",
            a: "Có nhé! Summary tổng quát hóa “seawater” thành “water” (vì đầu câu đã có “In the sea”).",
          },
        ],
      },
    ],
  },
];

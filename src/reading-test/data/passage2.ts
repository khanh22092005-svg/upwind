import type { Passage, QuestionGroup } from "../types";

export const PASSAGE_2: Passage = {
  id: "passage-2",
  number: 2,
  title: "The Hidden Life of Urban Trees",
  subtitle: "Reading Passage 2 · Questions 14–26 · Recommended time: 20 minutes",
  topic: "Urban Environment",
  wordCount: 460,
  paragraphs: [
    {
      id: "p2-a",
      label: "A",
      segments: [
        "Walk down almost any city street and you will pass them without a second glance: the trees planted along pavements, in squares and in parks. ",
        {
          evId: "q14",
          text: "For most of the twentieth century, urban trees were treated as decoration, chosen for their appearance and little else.",
        },
        " Today, however, researchers and city planners increasingly regard them as essential infrastructure — as important to a healthy city as its roads, pipes and power lines.",
      ],
    },
    {
      id: "p2-b",
      label: "B",
      segments: [
        "One of the most valuable services trees provide is cooling. On a hot day, the air beneath a mature tree can be several degrees cooler than the air above nearby concrete. Trees achieve this in two ways: their canopies cast shade, and they ",
        {
          evId: "q23",
          text: "release water vapour through their leaves",
        },
        " ",
        {
          evId: "q15",
          text: "in a process called transpiration, which lowers the surrounding temperature",
        },
        " ",
        {
          evId: "q19",
          text: "much as sweating cools the human body.",
        },
        " In dense neighbourhoods with few trees, summer temperatures can climb to dangerous levels, a problem known as the urban heat island effect.",
      ],
    },
    {
      id: "p2-c",
      label: "C",
      segments: [
        "Trees also clean the air. Their leaves ",
        {
          evId: "q24",
          text: "trap microscopic particles of pollution from vehicle exhausts",
        },
        ", and they absorb some harmful gases. The benefits are not only physical. Studies have repeatedly found that people who live on streets lined with trees report better mental health, and ",
        {
          evId: "q16",
          text: "patients with a view of greenery from a hospital window",
        },
        " ",
        {
          evId: "q20",
          text: "tend to recover more quickly than those who look out onto a bare wall.",
        },
      ],
    },
    {
      id: "p2-d",
      label: "D",
      segments: [
        "Less obviously, trees help to manage water. When rain falls on a city, it runs off hard surfaces and can overwhelm drains, causing floods. ",
        {
          evId: "q17",
          text: "A tree intercepts rain on its leaves and branches, and its roots help water soak into the soil instead of rushing away.",
        },
        " Some cities have calculated that their trees save millions in flood-control costs each year, ",
        {
          evId: "q21",
          text: "and that houses on tree-lined streets sell for noticeably higher prices.",
        },
      ],
    },
    {
      id: "p2-e",
      label: "E",
      segments: [
        "Yet life in a city is hard for a tree. ",
        {
          evId: "q22",
          text: "Its roots are often squeezed into a small pit beneath the pavement, starved of water and air.",
        },
        " ",
        {
          evId: "q25",
          text: "Salt used to melt winter ice damages the soil",
        },
        ", ",
        {
          evId: "q18",
          text: "and passing vehicles pollute the air and physically wound trunks. As a result, a street tree in a busy centre may live only a fraction of the lifespan it would reach in a forest.",
        },
        " Planting a tree is therefore only the beginning; keeping it alive demands continuing care.",
      ],
    },
    {
      id: "p2-f",
      label: "F",
      segments: [
        "Recognising all this, a growing number of cities have set ambitious targets to expand their tree cover. The most successful schemes share a common feature: they treat trees as long-term assets to be maintained and measured, not as ornaments to be planted and forgotten. Some now ",
        {
          evId: "q26",
          text: "give each tree a digital record, tracking its size, health and the value of the services it provides",
        },
        ", so that the urban forest can be managed as carefully as any other public asset.",
      ],
    },
  ],
};

const PARA_AF_OPTIONS = [
  { value: "A", label: "Paragraph A" },
  { value: "B", label: "Paragraph B" },
  { value: "C", label: "Paragraph C" },
  { value: "D", label: "Paragraph D" },
  { value: "E", label: "Paragraph E" },
  { value: "F", label: "Paragraph F" },
];

export const PASSAGE_2_GROUPS: QuestionGroup[] = [
  {
    id: "p2-mc",
    passageId: "passage-2",
    rangeLabel: "Questions 14–18",
    title: "Multiple Choice",
    instruction: "Choose the correct letter, A, B, C or D.",
    type: "mcq",
    questions: [
      {
        number: 14,
        passageId: "passage-2",
        groupId: "p2-mc",
        type: "mcq",
        prompt: "For most of the twentieth century, urban trees were valued mainly for their",
        options: [
          { value: "A", label: "ability to cool streets" },
          { value: "B", label: "appearance" },
          { value: "C", label: "economic value" },
          { value: "D", label: "effect on public health" },
        ],
        answer: ["B"],
        evidenceId: "q14",
        evidenceParaId: "p2-a",
        evidenceQuote:
          "For most of the twentieth century, urban trees were treated as decoration, chosen for their appearance and little else.",
        paraphraseMap: [
          { passage: "treated as decoration, chosen for their appearance and little else", question: "valued mainly for their appearance" },
        ],
        trapCode: "T4",
        wrongByChoice: {
          A: {
            trapCode: "T4",
            teacherLine:
              "Bạn chọn “A (ability to cool)” — dính bẫy nhầm thời điểm! Đó là cách nhìn **hiện nay** (“Today…” ở đoạn B), còn suốt thế kỷ 20 người ta chỉ trồng để trang trí thôi.",
          },
          C: {
            trapCode: "T4",
            teacherLine:
              "Bạn chọn “C (economic value)” — lợi ích kinh tế được nhắc ở đoạn D theo góc nhìn mới, không phải lý do của thế kỷ 20.",
          },
          D: {
            trapCode: "T4",
            teacherLine: "Bạn chọn “D (public health)” — nghiên cứu sức khỏe nằm ở đoạn C, không phải thế kỷ 20.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 14. Chú ý mốc thời gian “For most of the twentieth century” nằm ngay câu 2 đoạn A.",
          },
          DEFAULT: {
            trapCode: "T4",
            teacherLine: "Chú ý mốc quá khứ “twentieth century”: cây chỉ được xem là đồ trang trí (“decoration”).",
          },
        },
        coreExplanation: {
          locateLine: "Nhìn ngay câu 2 đoạn A với cụm mốc thời gian “For most of the twentieth century”.",
          answerLine: "Bài nói cây được “chosen for their appearance and little else” → đáp án chắc chắn là “B”.",
        },
        studentQA: [
          {
            id: "q14-qa1",
            tag: "Bẫy thời gian",
            q: "Làm sao tránh nhầm giữa ý “trước đây” và “bây giờ”?",
            a: "Gạch ngay các từ chuyển thời gian: **“For most of the 20th century” → “Today, however”**. Mọi đáp án đúng cho câu hỏi quá khứ phải nằm TRƯỚC chữ “however”.",
          },
          {
            id: "q14-qa2",
            tag: "Từ vựng",
            q: "Cụm “and little else” nhấn mạnh điều gì?",
            a: "Nghĩa là **“và gần như chẳng vì lý do nào khác”** — tương đương từ “mainly” trong câu hỏi.",
          },
        ],
      },
      {
        number: 15,
        passageId: "passage-2",
        groupId: "p2-mc",
        type: "mcq",
        prompt: "According to the passage, transpiration cools the air by",
        options: [
          { value: "A", label: "providing shade" },
          { value: "B", label: "trapping particles of pollution" },
          { value: "C", label: "releasing water vapour from leaves" },
          { value: "D", label: "absorbing harmful gases" },
        ],
        answer: ["C"],
        evidenceId: "q15",
        evidenceParaId: "p2-b",
        evidenceQuote:
          "their canopies cast shade, and they release water vapour through their leaves in a process called transpiration, which lowers the surrounding temperature",
        paraphraseMap: [
          { passage: "release water vapour through their leaves", question: "releasing water vapour from leaves" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          A: {
            trapCode: "T3",
            teacherLine:
              "Bạn chọn “A (providing shade)” — cẩn thận! Che bóng mát là **cách thứ 1** để làm mát, KHÔNG phải là “transpiration” (cách thứ 2: thoát hơi nước).",
          },
          B: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “B (trapping particles)” — đó là chức năng làm sạch không khí ở đoạn C, không phải “transpiration”.",
          },
          D: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “D (absorbing harmful gases)” — ý này nằm ở đoạn C về lọc không khí.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 15. Scan đúng từ khóa hiếm “transpiration” ở đoạn B sẽ thấy định nghĩa ngay cạnh.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Bài tách rõ 2 cách làm mát: che bóng (“cast shade”) và thoát hơi nước (“transpiration”).",
          },
        },
        coreExplanation: {
          locateLine: "Scan thẳng từ chuyên ngành “transpiration” ở đoạn B.",
          answerLine:
            "Chữ “called transpiration” đứng ngay sau cụm “release water vapour through their leaves” → đáp án là “C”.",
          peerWho: "minh",
          peerLine: "A là bẫy dễ dính cực — đều làm mát nhưng “shade” là bóng râm chứ không phải “transpiration”!",
        },
        studentQA: [
          {
            id: "q15-qa1",
            tag: "Kỹ thuật",
            q: "Thấy “in two ways” trong đoạn B thì nên để ý gì?",
            a: "Khi bài liệt kê **2 cơ chế nối bằng “and”**, đề rất thích hỏi định nghĩa của cái thứ 2 rồi lấy cái thứ 1 làm đáp án nhiễu (“providing shade”).",
          },
          {
            id: "q15-qa2",
            tag: "Liên kết câu",
            q: "Đáp án câu 15 có giúp làm luôn câu khác không?",
            a: "Có luôn! Đọc kỹ cụm này là bạn ăn trọn cả **câu 23** (“water vapour”) và **câu 19** (“sweating” ở ngay sau).",
          },
        ],
      },
      {
        number: 16,
        passageId: "passage-2",
        groupId: "p2-mc",
        type: "mcq",
        prompt: "What does the passage say about hospital patients?",
        options: [
          { value: "A", label: "They prefer rooms with large windows." },
          { value: "B", label: "They recover faster with a view of greenery." },
          { value: "C", label: "They report better mental health than other people." },
          { value: "D", label: "They are less affected by air pollution." },
        ],
        answer: ["B"],
        evidenceId: "q16",
        evidenceParaId: "p2-c",
        evidenceQuote:
          "patients with a view of greenery from a hospital window tend to recover more quickly than those who look out onto a bare wall.",
        paraphraseMap: [
          { passage: "tend to recover more quickly", question: "recover faster" },
        ],
        trapCode: "T2",
        wrongByChoice: {
          A: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “A (large windows)” — bài chỉ nhắc nhìn qua cửa sổ bệnh viện thấy cây xanh, không hề nói bệnh nhân thích cửa sổ **to**!",
          },
          C: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “C (better mental health)” — dính bẫy nhầm người! Nhóm “better mental health” là **người dân sống trên đường nhiều cây**, không phải bệnh nhân bệnh viện.",
          },
          D: {
            trapCode: "T0",
            teacherLine: "Bạn chọn “D” — bài không hề so sánh bệnh nhân ít bị ảnh hưởng bởi ô nhiễm không khí hơn.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 16. Tìm đúng từ khóa “hospital” ở đoạn C.",
          },
          DEFAULT: {
            trapCode: "T2",
            teacherLine: "Đọc kỹ chủ ngữ của vế sau chữ “and”: bệnh nhân có góc nhìn cây xanh hồi phục nhanh hơn.",
          },
        },
        coreExplanation: {
          locateLine: "Tìm chữ “hospital” ở câu cuối đoạn C.",
          answerLine:
            "“patients with a view of greenery… tend to recover more quickly” khớp hoàn toàn với “B”.",
        },
        studentQA: [
          {
            id: "q16-qa1",
            tag: "Bẫy nhầm người",
            q: "Tại sao đáp án C lại lừa nhiều bạn đến vậy?",
            a: "Vì cụm “report better mental health” xuất hiện **ngay trong cùng 1 câu** với “hospital patients”, nhưng thuộc về nhóm người ở vế trước (“people who live on streets lined with trees”).",
          },
          {
            id: "q16-qa2",
            tag: "Paraphrase",
            q: "Chữ “tend to” có nghĩa gì khác “always” không?",
            a: "Có nhé! “tend to” = **có xu hướng** (mềm hơn, khoa học hơn “always”). Trong đáp án B chỉ nói “recover faster” theo kết quả nghiên cứu.",
          },
        ],
      },
      {
        number: 17,
        passageId: "passage-2",
        groupId: "p2-mc",
        type: "mcq",
        prompt: "How do trees help to reduce flooding?",
        options: [
          { value: "A", label: "by storing large amounts of water in their trunks" },
          { value: "B", label: "by intercepting rain and helping water soak into the soil" },
          { value: "C", label: "by lowering the temperature of the rain" },
          { value: "D", label: "by directing water into the city drains" },
        ],
        answer: ["B"],
        evidenceId: "q17",
        evidenceParaId: "p2-d",
        evidenceQuote:
          "A tree intercepts rain on its leaves and branches, and its roots help water soak into the soil instead of rushing away.",
        paraphraseMap: [
          { passage: "intercepts rain... help water soak into the soil", question: "by intercepting rain and helping water soak into the soil" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          A: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “A (storing in trunks)” — bài không nói trữ nước trong thân cây mà là giữ lại trên lá/cành rồi cho thấm xuống đất.",
          },
          C: {
            trapCode: "T0",
            teacherLine: "Bạn chọn “C (temperature of rain)” — bài trộn yếu tố làm mát của đoạn B sang đây để đánh lạc hướng!",
          },
          D: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “D (directing into drains)” — ngược hẳn! Bài nói nước tràn làm quá tải cống (“overwhelm drains”), cây giúp nước **thấm vào đất thay vì chảy tràn**.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 17. Đoạn D nói riêng về quản lý nước mưa và chống ngập.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Cơ chế chống ngập nằm gọn ở câu 3 đoạn D: chặn mưa trên tán và giúp nước thấm vào đất.",
          },
        },
        coreExplanation: {
          locateLine: "Nhìn câu 3 đoạn D sau từ “causing floods”.",
          answerLine:
            "Bài ghi rõ “intercepts rain on its leaves and branches, and its roots help water soak into the soil” → đáp án “B”.",
        },
        studentQA: [
          {
            id: "q17-qa1",
            tag: "Từ vựng",
            q: "“intercepts rain” trong đoạn D dịch sao cho dễ hiểu?",
            a: "Là **chặn / hứng lại nước mưa** trước khi nó rơi thẳng xuống mặt đường cứng.",
          },
          {
            id: "q17-qa2",
            tag: "Loại trừ",
            q: "Đáp án D sai kiểu nào?",
            a: "Sai ngược nghĩa hoàn toàn: nước chảy ào vào cống mới gây ngập; cây giữ nước thấm vào đất để **giảm tải** cho cống.",
          },
        ],
      },
      {
        number: 18,
        passageId: "passage-2",
        groupId: "p2-mc",
        type: "mcq",
        prompt: "Why do street trees in busy centres often have short lives?",
        options: [
          { value: "A", label: "They are usually the wrong species for cities." },
          { value: "B", label: "They are planted too close together." },
          { value: "C", label: "Their roots lack water and air, and they are damaged by salt and traffic." },
          { value: "D", label: "They are not given a digital record." },
        ],
        answer: ["C"],
        evidenceId: "q18",
        evidenceParaId: "p2-e",
        evidenceQuote:
          "Its roots are often squeezed into a small pit beneath the pavement, starved of water and air. Salt used to melt winter ice damages the soil, and passing vehicles pollute the air and physically wound trunks. As a result, a street tree in a busy centre may live only a fraction of the lifespan it would reach in a forest.",
        paraphraseMap: [
          { passage: "starved of water and air", question: "lack water and air" },
          { passage: "Salt... damages the soil, and passing vehicles... wound trunks", question: "damaged by salt and traffic" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          A: {
            trapCode: "T0",
            teacherLine: "Bạn chọn “A (wrong species)” — bài không hề đề cập đến việc chọn sai giống cây.",
          },
          B: {
            trapCode: "T0",
            teacherLine: "Bạn chọn “B (too close together)” — cây bị chật là do **hố rễ nhỏ dưới vỉa hè**, không phải do trồng gần nhau.",
          },
          D: {
            trapCode: "T1",
            teacherLine: "Bạn chọn “D (digital record)” — đó là giải pháp quản lý ở đoạn F, không phải nguyên nhân sinh học khiến cây chết sớm ở đoạn E.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 18. Đoạn E liệt kê trọn bộ 3 nguyên nhân ngay trước cụm “As a result”.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Cụm “As a result” nối trực tiếp nguyên nhân (thiếu nước/khí, muối, xe cộ) với hậu quả sống ngắn.",
          },
        },
        coreExplanation: {
          locateLine: "Đọc trọn đoạn E — chú ý chữ nối nguyên nhân–kết quả “As a result”.",
          answerLine:
            "Đủ cả 3 yếu tố: rễ bị bó thiếu nước/khí + muối làm hỏng đất + xe cộ làm ô nhiễm và va chạm thân cây → chọn ngay “C”.",
        },
        studentQA: [
          {
            id: "q18-qa1",
            tag: "Từ vựng",
            q: "Cụm “a fraction of the lifespan” nghĩa là gì?",
            a: "Chỉ sống được **một phần nhỏ** so với tuổi thọ tự nhiên trong rừng — đồng nghĩa với “have short lives”.",
          },
          {
            id: "q18-qa2",
            tag: "Liên kết câu",
            q: "“physically wound trunks” liên quan tới chữ “traffic” trong đáp án C thế nào?",
            a: "“passing vehicles” (xe cộ đi qua) = **“traffic”**, và “wound trunks” (gây thương tích thân cây) = **“damaged”**.",
          },
        ],
      },
    ],
  },
  {
    id: "p2-info",
    passageId: "passage-2",
    rangeLabel: "Questions 19–22",
    title: "Matching Information",
    instruction:
      "The passage has six paragraphs, A–F. Which paragraph contains the following information? Choose the correct letter, A–F.",
    type: "matching-info",
    sharedOptions: PARA_AF_OPTIONS,
    questions: [
      {
        number: 19,
        passageId: "passage-2",
        groupId: "p2-info",
        type: "matching-info",
        prompt: "a comparison between a tree and a function of the human body",
        options: PARA_AF_OPTIONS,
        answer: ["B"],
        evidenceId: "q19",
        evidenceParaId: "p2-b",
        evidenceQuote: "lowers the surrounding temperature much as sweating cools the human body.",
        paraphraseMap: [
          { passage: "much as sweating cools the human body", question: "a comparison... function of the human body" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          C: {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn đoạn “C” vì thấy “mental health / hospital” — nhưng đoạn C là **lợi ích sức khỏe**, KHÔNG phải phép **so sánh** với chức năng cơ thể người (“sweating” = đổ mồ hôi ở đoạn B).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 19. Scan cụm “human body” sẽ bật ngay đoạn B!",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Đáp án đúng là đoạn “B”, nơi so sánh thoát hơi nước ở lá giống như cơ thể người đổ mồ hôi.",
          },
        },
        coreExplanation: {
          locateLine: "Scan nhanh cụm “human body” — chỉ xuất hiện duy nhất ở đoạn B.",
          answerLine: "Tác giả ví “transpiration” giống “sweating cools the human body” → đoạn “B”.",
        },
        studentQA: [
          {
            id: "q19-qa1",
            tag: "Từ khóa",
            q: "Chữ nào báo hiệu “comparison” trong đoạn B?",
            a: "Cấu trúc **“much as + S + V”** (giống như cách mà…), dùng để so sánh cơ chế thoát hơi nước với đổ mồ hôi.",
          },
          {
            id: "q19-qa2",
            tag: "Phân biệt",
            q: "Khác biệt giữa “Matching Information” và “Matching Headings” là gì?",
            a: "“Matching Info” chỉ tìm **1 chi tiết nhỏ** nằm ở đoạn nào (nên thứ tự câu hỏi bị xáo trộn và có thể lặp đoạn), còn “Headings” phải nắm **ý chính cả đoạn**.",
          },
        ],
      },
      {
        number: 20,
        passageId: "passage-2",
        groupId: "p2-info",
        type: "matching-info",
        prompt: "a claim that greenery can speed up recovery from illness",
        options: PARA_AF_OPTIONS,
        answer: ["C"],
        evidenceId: "q20",
        evidenceParaId: "p2-c",
        evidenceQuote:
          "patients with a view of greenery from a hospital window tend to recover more quickly than those who look out onto a bare wall.",
        paraphraseMap: [
          { passage: "tend to recover more quickly", question: "speed up recovery from illness" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          B: {
            trapCode: "T1",
            teacherLine: "Bạn chọn đoạn “B” — đoạn B nói làm mát, chưa hề nhắc bệnh nhân hay hồi phục bệnh (đoạn C mới có!).",
          },
          F: {
            trapCode: "T1",
            teacherLine: "Bạn chọn đoạn “F” — đoạn F nhắc theo dõi sức khỏe của **cây**, không phải hồi phục bệnh của **người**.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 20. Nhớ chi tiết bệnh viện vừa gặp ở câu 16 ngay đoạn C nhé!",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Thông tin hồi phục bệnh nằm ngay câu cuối đoạn C (“recover more quickly”).",
          },
        },
        coreExplanation: {
          locateLine: "Kế thừa ngay vị trí câu 16 ở cuối đoạn C.",
          answerLine: "“greenery… recover more quickly” = “greenery can speed up recovery from illness” → đoạn “C”.",
        },
        studentQA: [
          {
            id: "q20-qa1",
            tag: "Tiết kiệm thời gian",
            q: "Làm sao nhớ nhanh thông tin khi làm “Matching Info”?",
            a: "Nên làm **sau** khi đã làm xong MCQ của bài! Lúc đó bạn đã đọc lướt hết các đoạn rồi, thấy “recovery from illness” là nhớ ngay đoạn C.",
          },
          {
            id: "q20-qa2",
            tag: "Paraphrase",
            q: "“bare wall” cuối câu để làm gì?",
            a: "Để làm nhóm đối chứng: nhìn ra bức tường trơ trụi hồi phục chậm hơn nhóm nhìn ra cây xanh.",
          },
        ],
      },
      {
        number: 21,
        passageId: "passage-2",
        groupId: "p2-info",
        type: "matching-info",
        prompt: "the effect of trees on the price of houses",
        options: PARA_AF_OPTIONS,
        answer: ["D"],
        evidenceId: "q21",
        evidenceParaId: "p2-d",
        evidenceQuote: "and that houses on tree-lined streets sell for noticeably higher prices.",
        paraphraseMap: [
          { passage: "houses on tree-lined streets sell for noticeably higher prices", question: "effect of trees on the price of houses" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          A: {
            trapCode: "T1",
            teacherLine: "Bạn chọn đoạn “A” — đoạn A chỉ nói chung cây là hạ tầng quan trọng, chưa nhắc giá nhà.",
          },
          F: {
            trapCode: "T1",
            teacherLine: "Bạn chọn đoạn “F” — đoạn F nhắc “value of the services” (giá trị dịch vụ), còn **giá nhà** nằm ở câu cuối đoạn D!",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 21. Scan thẳng chữ “houses” hoặc “prices” là thấy ngay ở đoạn D.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Đoạn D ngoài chống ngập còn chốt thêm 1 lợi ích bất ngờ về giá nhà.",
          },
        },
        coreExplanation: {
          locateLine: "Cuối đoạn D: “houses on tree-lined streets sell for noticeably higher prices.”",
          answerLine: "Từ khóa “houses” và “prices” khớp trực tiếp → đoạn “D”.",
        },
        studentQA: [
          {
            id: "q21-qa1",
            tag: "Mẹo scan",
            q: "Mẹo tìm nhanh câu này khi đọc lướt?",
            a: "Cứ săn danh từ cụ thể **“houses / prices”**. Thường câu “Matching Info” thích giấu chi tiết lẻ ở **cuối đoạn** (giống câu này nằm cuối đoạn D).",
          },
          {
            id: "q21-qa2",
            tag: "Từ vựng",
            q: "“noticeably higher” mạnh cỡ nào?",
            a: "Nghĩa là **cao hơn rõ rệt / đáng kể** (có thể nhận thấy rõ trên thị trường).",
          },
        ],
      },
      {
        number: 22,
        passageId: "passage-2",
        groupId: "p2-info",
        type: "matching-info",
        prompt: "examples of the ways in which a city damages its trees",
        options: PARA_AF_OPTIONS,
        answer: ["E"],
        evidenceId: "q22",
        evidenceParaId: "p2-e",
        evidenceQuote:
          "Its roots are often squeezed into a small pit beneath the pavement, starved of water and air. Salt used to melt winter ice damages the soil, and passing vehicles pollute the air and physically wound trunks.",
        paraphraseMap: [
          { passage: "squeezed into a small pit / salt damages the soil / vehicles wound trunks", question: "examples of the ways in which a city damages its trees" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          D: {
            trapCode: "T1",
            teacherLine: "Bạn chọn đoạn “D” — đoạn D là lợi ích của cây với thành phố (chống ngập), ngược lại đoạn E mới là tác hại của thành phố lên cây!",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 22. Câu 1 đoạn E (“life in a city is hard for a tree”) mở thẳng vào ý này.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Trọn bộ ví dụ thành phố làm hại cây nằm ở đoạn E.",
          },
        },
        coreExplanation: {
          locateLine: "Đọc đoạn E — câu 1 mở bằng “Yet life in a city is hard for a tree.”",
          answerLine: "Bài liệt kê 3 cách đô thị gây hại (hố rễ hẹp, muối rải đường, xe cộ) → đoạn “E”.",
        },
        studentQA: [
          {
            id: "q22-qa1",
            tag: "Chuyển ý",
            q: "Chữ “Yet” ở đầu đoạn E báo hiệu điều gì?",
            a: "Nó đảo chiều toàn bộ bài từ **lợi ích** (B–D) sang **khó khăn/mặt trái** (E). Thấy chữ “Yet” là khoanh ngay đoạn E cho câu “damages its trees”.",
          },
          {
            id: "q22-qa2",
            tag: "Ôn nhanh",
            q: "Từ đoạn E ta lấy luôn đáp án câu nào nữa?",
            a: "Cả **câu 18** (nguyên nhân chết sớm) và **câu 25** (“salt”) đều nằm ngay trong đoạn E!",
          },
        ],
      },
    ],
  },
  {
    id: "p2-short",
    passageId: "passage-2",
    rangeLabel: "Questions 23–26",
    title: "Short Answer Questions",
    instruction: "Answer the questions below using NO MORE THAN THREE WORDS from the passage for each answer.",
    type: "fill-blank",
    questions: [
      {
        number: 23,
        passageId: "passage-2",
        groupId: "p2-short",
        type: "fill-blank",
        prompt: "What do trees release through their leaves to help cool the air?",
        answer: ["water vapour", "water vapor"],
        maxWords: 3,
        evidenceId: "q23",
        evidenceParaId: "p2-b",
        evidenceQuote: "they release water vapour through their leaves in a process called transpiration",
        paraphraseMap: [
          { passage: "release water vapour through their leaves", question: "What do trees release through their leaves" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine:
              "Gần đúng rồi nhưng sai chính tả! Nhớ chép chuẩn từ bài đọc: “water vapour” (Anh–Anh) hoặc “water vapor”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Bạn điền quá 3 từ rồi! Chỉ cần viết đúng 2 từ: “water vapour”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 23. Scan cụm “release… through their leaves” ở đoạn B.",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Đáp án nằm ngay giữa “release” và “through their leaves” trong đoạn B: “water vapour”.",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn B, câu 3: cụm “release water vapour through their leaves”.",
          answerLine: "Chép nguyên văn 2 từ: “water vapour” (chấp nhận cả “water vapor”).",
        },
        studentQA: [
          {
            id: "q23-qa1",
            tag: "Chính tả",
            q: "Viết “water vapor” (Anh–Mỹ) có được điểm không?",
            a: "Trong IELTS Reading, cả chính tả Anh–Anh (“vapour”) lẫn Anh–Mỹ (“vapor”) đều được chấp nhận — nhưng tốt nhất vẫn **chép y nguyên văn trong bài** cho chắc!",
          },
          {
            id: "q23-qa2",
            tag: "Giới hạn từ",
            q: "Điền mỗi chữ “vapour” thôi có thiếu không?",
            a: "Có thể bị coi là thiếu nghĩa vì cụm danh từ chuẩn trong bài là **“water vapour”** (2 từ, vẫn gọn trong giới hạn 3 từ).",
          },
        ],
      },
      {
        number: 24,
        passageId: "passage-2",
        groupId: "p2-short",
        type: "fill-blank",
        prompt: "What do the leaves of trees trap to help clean the air?",
        answer: ["particles of pollution", "pollution particles", "microscopic particles"],
        maxWords: 3,
        evidenceId: "q24",
        evidenceParaId: "p2-c",
        evidenceQuote: "Their leaves trap microscopic particles of pollution from vehicle exhausts",
        paraphraseMap: [
          { passage: "Their leaves trap microscopic particles of pollution", question: "What do the leaves of trees trap" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine:
              "Bẫy quá số từ cho phép! Nếu bạn chép cả 4 từ “microscopic particles of pollution” là vượt giới hạn 3 từ rồi. Hãy rút gọn còn đúng 3 từ: “particles of pollution” (hoặc “microscopic particles”).",
          },
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chính tả từng chữ nhé! Đáp án chuẩn: “particles of pollution”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 24. Tìm đúng động từ “trap” ở câu 2 đoạn C.",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Lưu ý giới hạn tối đa 3 từ: “particles of pollution” (không viết “harmful gases” vì khí là thứ lá “absorb”, không phải “trap”).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn C, câu 2: tìm đúng động từ “trap”.",
          answerLine:
            "Đề hỏi cái gì lá “trap” (giữ lại) và giới hạn **3 từ**, nên chọn “particles of pollution” (bỏ “microscopic” cho đủ 3 từ!).",
          peerWho: "minh",
          peerLine: "Ui em chép luôn “microscopic particles of pollution” thành 4 từ — may mà kiểm tra lại giới hạn từ!",
        },
        studentQA: [
          {
            id: "q24-qa1",
            tag: "Bẫy số từ",
            q: "Sao bài ghi 4 từ “microscopic particles of pollution” mà đề chỉ cho 3 từ?",
            a: "Đó là cách IELTS test kỹ năng chọn **cụm lõi**. Ta giữ danh từ chính **“particles of pollution”** (3 từ) hoặc **“microscopic particles”** (2 từ) đều đúng ngữ pháp và nghĩa.",
          },
          {
            id: "q24-qa2",
            tag: "Phân biệt",
            q: "Điền “harmful gases” được không?",
            a: "Không nhé! Động từ của “harmful gases” là **“absorb”** (hấp thụ), còn câu hỏi dùng động từ **“trap”**.",
          },
        ],
      },
      {
        number: 25,
        passageId: "passage-2",
        groupId: "p2-short",
        type: "fill-blank",
        prompt: "What is spread to melt winter ice but then harms the soil?",
        answer: ["salt"],
        maxWords: 3,
        evidenceId: "q25",
        evidenceParaId: "p2-e",
        evidenceQuote: "Salt used to melt winter ice damages the soil",
        paraphraseMap: [
          { passage: "damages the soil", question: "harms the soil" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chính tả: “salt”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Quá số từ! Câu này chỉ cần đúng 1 từ: “salt”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 25. Scan cụm “melt winter ice” ở đoạn E là thấy ngay từ đứng đầu câu!",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Cụm “melt winter ice” đứng ngay sau chủ ngữ “Salt” ở câu 3 đoạn E.",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn E, câu 3: “Salt used to melt winter ice damages the soil”.",
          answerLine: "Từ cần điền rất gọn: “salt” (viết thường hoặc “Salt” đều đúng).",
        },
        studentQA: [
          {
            id: "q25-qa1",
            tag: "Paraphrase",
            q: "Đổi từ trong câu này là gì?",
            a: "“damages” được đổi thành **“harms”**. Từ khóa định vị dễ nhất là cụm cố định **“winter ice”**.",
          },
          {
            id: "q25-qa2",
            tag: "Mẹo thi",
            q: "Điền “road salt” được không?",
            a: "Không nên! Trong bài gốc không hề có chữ “road” trước “salt” — nguyên tắc vàng IELTS là **lấy đúng từ CÓ mặt trong bài đọc**.",
          },
        ],
      },
      {
        number: 26,
        passageId: "passage-2",
        groupId: "p2-short",
        type: "fill-blank",
        prompt: "What is given to each tree so that its size and health can be tracked?",
        answer: ["a digital record", "digital record"],
        maxWords: 3,
        evidenceId: "q26",
        evidenceParaId: "p2-f",
        evidenceQuote:
          "Some now give each tree a digital record, tracking its size, health and the value of the services it provides",
        paraphraseMap: [
          { passage: "give each tree a digital record, tracking its size, health", question: "given to each tree so that its size and health can be tracked" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Bạn tìm đúng chỗ rồi nhưng sai chính tả! Kiểm tra từng chữ cái: “digital record”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Bạn điền quá 3 từ rồi. Đáp án chuẩn là “a digital record” (hoặc “digital record”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 26. Scan cụm “give each tree” ở đoạn F cuối bài.",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "Câu 3 đoạn F đổi từ chủ động (“give each tree”) sang bị động (“is given to each tree”).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn F, câu 3: cụm “give each tree a digital record”.",
          answerLine: "Điền “a digital record” hoặc “digital record” (cả hai đều chuẩn trong giới hạn 3 từ).",
        },
        studentQA: [
          {
            id: "q26-qa1",
            tag: "Mạo từ",
            q: "Có cần viết chữ “a” trong “a digital record” không?",
            a: "Viết cả **“a digital record”** (3 từ) hay bỏ “a” (**“digital record”**, 2 từ) đều được chấm đúng khi đứng trong câu hỏi Short Answer!",
          },
          {
            id: "q26-qa2",
            tag: "Ngữ pháp",
            q: "Bẫy hay gặp nhất ở câu bị động kiểu này là gì?",
            a: "Học sinh hay tìm đúng cụm “give each tree” rồi chép nhầm vế sau “size, health” thay vì **thứ được trao** (“a digital record”).",
          },
        ],
      },
    ],
  },
];

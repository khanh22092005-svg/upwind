import type { Passage, QuestionGroup } from "../types";

export const PASSAGE_3: Passage = {
  id: "passage-3",
  number: 3,
  title: "How Children Learn Language",
  subtitle: "Reading Passage 3 · Questions 27–40 · Recommended time: 20 minutes",
  topic: "Language Development",
  wordCount: 540,
  paragraphs: [
    {
      id: "p3-a",
      label: "A",
      segments: [
        "Every normally developing child learns to speak, and does so with remarkable speed. ",
        {
          evId: "q27",
          text: "By the age of five, and without any formal teaching, most children command thousands of words and an intricate system of grammar.",
        },
        " How they achieve this so quickly, from the limited and often messy speech they hear around them, is one of the great puzzles of human development, and it has divided scholars for decades.",
      ],
    },
    {
      id: "p3-b",
      label: "B",
      segments: [
        "One early and influential answer came from the behaviourist B. F. Skinner. ",
        {
          evId: "q34",
          text: "He argued that children learn language in the same way they learn any other behaviour: through imitation",
        },
        " ",
        {
          evId: "q36",
          text: "and reinforcement.",
        },
        " A child who copies a word correctly is rewarded with attention or with the object it names, and so repeats the behaviour. On this view, ",
        {
          evId: "q37",
          text: "the mind of a newborn is essentially a blank slate,",
        },
        " and language is built up gradually from experience.",
      ],
    },
    {
      id: "p3-c",
      label: "C",
      segments: [
        "This explanation was challenged in the late 1950s by the linguist Noam Chomsky. He pointed out that children constantly produce sentences they have never heard before, and that ",
        {
          evId: "q35",
          text: 'they make systematic errors — such as saying "goed" instead of "went" — which they could not have copied from adults.',
        },
        " Chomsky concluded that the human brain must come equipped with ",
        {
          evId: "q32",
          text: "an innate capacity for language, a kind of built-in template",
        },
        " ",
        {
          evId: "q38",
          text: "that he called Universal Grammar.",
        },
        " ",
        {
          evId: "q29",
          text: "For Chomsky, children do not so much learn grammar as grow it, guided by a programme present from birth.",
        },
      ],
    },
    {
      id: "p3-d",
      label: "D",
      segments: [
        "Several observations are often cited in support of an inborn ability. ",
        {
          evId: "q30",
          text: "Children pass through the same broad stages in the same order, whatever language they are learning.",
        },
        " They acquire complex rules effortlessly, at an age when they still struggle with far simpler tasks. And there appears to be a critical period: children who are not exposed to any language in their first years find it extremely difficult, perhaps impossible, to achieve full fluency later.",
      ],
    },
    {
      id: "p3-e",
      label: "E",
      segments: [
        "More recently, the psychologist Michael Tomasello has offered a different emphasis. He does not deny that humans are specially prepared for language, but ",
        {
          evId: "q39",
          text: "he argues that the key lies in social interaction rather than in a grammar template.",
        },
        " From their first months, ",
        {
          evId: "q33",
          text: "infants share attention with adults — following another person's gaze, or pointing at objects together — and it is through these shared social moments, Tomasello claims, that meaning is first established.",
        },
        " Language, on this account, grows out of the human drive to cooperate and communicate.",
      ],
    },
    {
      id: "p3-f",
      label: "F",
      segments: [
        "Most researchers today reject the stark choice between \"nature\" and \"nurture\". ",
        {
          evId: "q40",
          text: "The modern consensus is that children are born with powerful learning abilities that are not necessarily specific to language, and that these interact with a rich social environment.",
        },
        " ",
        {
          evId: "q28",
          text: "Few scientists now defend Skinner's claim that imitation alone is enough,",
        },
        " but few accept every detail of Chomsky's template either. The debate has shifted from whether biology matters to exactly how biology and experience work together.",
      ],
    },
    {
      id: "p3-g",
      label: "G",
      segments: [
        {
          evId: "q31",
          text: "This research is not merely academic. It shapes how we treat children who are slow to talk, how second languages are taught, and how much we worry about the speech that surrounds infants.",
        },
        " If shared attention matters as much as Tomasello suggests, then talking and reading to very young children, and responding warmly to their attempts to communicate, may be among the most useful things a caregiver can do.",
      ],
    },
  ],
};

const YNNG_OPTIONS = [
  { value: "YES", label: "YES" },
  { value: "NO", label: "NO" },
  { value: "NOT GIVEN", label: "NOT GIVEN" },
];

const RESEARCHER_OPTIONS = [
  { value: "A", label: "A — B. F. Skinner" },
  { value: "B", label: "B — Noam Chomsky" },
  { value: "C", label: "C — Michael Tomasello" },
];

export const PASSAGE_3_GROUPS: QuestionGroup[] = [
  {
    id: "p3-ynng",
    passageId: "passage-3",
    rangeLabel: "Questions 27–31",
    title: "Yes / No / Not Given",
    instruction:
      "Do the following statements agree with the views of the writer? Choose YES if the statement agrees with the views of the writer, NO if it contradicts them, or NOT GIVEN if it is impossible to say what the writer thinks.",
    type: "ynng",
    questions: [
      {
        number: 27,
        passageId: "passage-3",
        groupId: "p3-ynng",
        type: "ynng",
        prompt: "Children learn to speak without being formally taught.",
        options: YNNG_OPTIONS,
        answer: ["YES"],
        evidenceId: "q27",
        evidenceParaId: "p3-a",
        evidenceQuote:
          "By the age of five, and without any formal teaching, most children command thousands of words and an intricate system of grammar.",
        paraphraseMap: [
          { passage: "without any formal teaching", question: "without being formally taught" },
        ],
        trapCode: "T1",
        wrongByChoice: {
          NO: {
            trapCode: "T6",
            teacherLine: "Bạn chọn “NO” — ngược hẳn với câu 2 đoạn A: “without any formal teaching”!",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine: "Bạn chọn “NOT GIVEN” — đọc lại đoạn A nhé, tác giả nói trực tiếp cụm “without any formal teaching”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 27. Mở đầu Passage 3 luôn là câu dễ lấy điểm để khởi động!",
          },
          DEFAULT: {
            trapCode: "T1",
            teacherLine: "“without any formal teaching” paraphrase trực tiếp thành “without being formally taught”.",
          },
        },
        coreExplanation: {
          locateLine: "Ngay câu 2 đoạn A: “without any formal teaching”.",
          answerLine: "Ý nghĩa khớp 100% với quan điểm tác giả → “YES”.",
        },
        studentQA: [
          {
            id: "q27-qa1",
            tag: "Phân biệt",
            q: "“YES/NO/NOT GIVEN” khác “TRUE/FALSE/NOT GIVEN” chỗ nào?",
            a: "Cách làm gần như giống hệt! Chỉ lưu ý: **Y/N/NG** kiểm tra **quan điểm/lập luận của tác giả** (“views of the writer”), còn **T/F/NG** kiểm tra **thông tin sự thật**.",
          },
          {
            id: "q27-qa2",
            tag: "Mẹo thi",
            q: "Điền nhầm “TRUE” thay vì “YES” trong bài thi thật thì sao?",
            a: "Mất điểm oan! Luôn kiểm tra hướng dẫn nhóm câu hỏi trước khi chọn.",
          },
        ],
      },
      {
        number: 28,
        passageId: "passage-3",
        groupId: "p3-ynng",
        type: "ynng",
        prompt: "Skinner's explanation is accepted by most researchers today.",
        options: YNNG_OPTIONS,
        answer: ["NO"],
        evidenceId: "q28",
        evidenceParaId: "p3-f",
        evidenceQuote: "Few scientists now defend Skinner's claim that imitation alone is enough",
        paraphraseMap: [
          { passage: "Few scientists now defend Skinner's claim", question: "accepted by most researchers today (mâu thuẫn!)" },
        ],
        trapCode: "T5",
        wrongByChoice: {
          YES: {
            trapCode: "T5",
            teacherLine:
              "Bạn chọn “YES” — dính bẫy sai mức độ kết hợp nhảy đoạn! Bạn thấy “influential” ở đoạn B nhưng đó là chuyện **ngày xưa**. Sang đoạn F, bài chốt “Few scientists now defend Skinner's claim”.",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine:
              "Bạn chọn “NOT GIVEN” — có lẽ bạn chưa quét tới đoạn F! Chữ “now” ở đoạn F trả lời trực tiếp câu hỏi “today”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 28. Lưu ý chữ “today” — phải đọc phần kết luận hiện đại ở đoạn F.",
          },
          DEFAULT: {
            trapCode: "T5",
            teacherLine: "“Few scientists now defend” (rất ít người ủng hộ) trái ngược hoàn toàn với “most researchers today” (đa số).",
          },
        },
        coreExplanation: {
          locateLine: "Cẩn thận! Câu hỏi hỏi “today” → nhảy tới đoạn F có chữ “now”.",
          answerLine:
            "Đề nói **đa số** (“most”), bài nói **rất ít** (“Few scientists now defend…”) → đáp án “NO”.",
          peerWho: "lan",
          peerLine: "Chữ “Few” không có “a” nghĩa là **rất ít / gần như không**, ngược hẳn với “most” luôn!",
        },
        studentQA: [
          {
            id: "q28-qa1",
            tag: "Bẫy ngữ pháp",
            q: "“Few scientists” khác gì “A few scientists”?",
            a: "Rất quan trọng! **“Few”** mang nghĩa **phủ định** (rất ít, không đủ nhiều). Vì vậy “Few scientists defend…” mâu thuẫn thẳng với “most researchers accept…” → **“NO”**.",
          },
          {
            id: "q28-qa2",
            tag: "Chiến thuật",
            q: "Tại sao câu 28 lại nằm tận đoạn F còn câu 29 quay về đoạn C?",
            a: "Trong bài tổng hợp học thuật Passage 3, các câu hỏi quan điểm có thể so sánh ý trải dài qua nhiều đoạn (nhất là đoạn chốt quan điểm hiện đại F).",
          },
        ],
      },
      {
        number: 29,
        passageId: "passage-3",
        groupId: "p3-ynng",
        type: "ynng",
        prompt: "Chomsky's theory is more convincing than Tomasello's.",
        options: YNNG_OPTIONS,
        answer: ["NOT GIVEN"],
        evidenceId: "q29",
        evidenceParaId: "p3-c",
        evidenceQuote:
          "For Chomsky, children do not so much learn grammar as grow it, guided by a programme present from birth.",
        paraphraseMap: [
          { passage: "Trình bày trung lập cả Chomsky (C) và Tomasello (E)", question: "more convincing than (tác giả KHÔNG xếp hạng!)" },
        ],
        trapCode: "T0",
        wrongByChoice: {
          YES: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “YES” — dính bẫy tự suy diễn! Tác giả dành hẳn đoạn C–D giới thiệu lập luận của Chomsky nên nghe có vẻ thuyết phục, nhưng tác giả **không hề nói** học thuyết nào hơn học thuyết nào.",
          },
          NO: {
            trapCode: "T0",
            teacherLine:
              "Bạn chọn “NO” — cẩn thận! Ở đoạn G tác giả khen gợi ý của Tomasello hữu ích cho phụ huynh, nhưng **chưa bao giờ** tuyên bố Tomasello thuyết phục hơn Chomsky.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 29. Khi đề hỏi “A is more convincing than B”, hãy tìm xem tác giả có thật sự chấm điểm 2 bên không.",
          },
          DEFAULT: {
            trapCode: "T0",
            teacherLine: "Bài trình bày cả hai học thuyết một cách cân bằng, không so sánh bên nào “more convincing”.",
          },
        },
        coreExplanation: {
          locateLine: "Kiểm tra cả đoạn C (Chomsky), đoạn E (Tomasello) và đoạn F (tổng kết hiện đại).",
          answerLine:
            "Tác giả **không hề xếp hạng** lý thuyết nào thuyết phục hơn → đáp án là “NOT GIVEN”.",
        },
        studentQA: [
          {
            id: "q29-qa1",
            tag: "Bẫy suy diễn",
            q: "Thấy đoạn F nói “few accept every detail of Chomsky's template” có suy ra Tomasello hơn không?",
            a: "Không nhé! Phê bình một phần của Chomsky không đồng nghĩa với tuyên bố Tomasello thuyết phục hơn — IELTS cấm tuyệt đối bước suy diễn đó.",
          },
          {
            id: "q29-qa2",
            tag: "Dấu hiệu",
            q: "Thấy kiểu câu so sánh “more X than” trong Y/N/NG nên làm gì đầu tiên?",
            a: "Kiểm tra xem có **câu nào đặt 2 người cạnh nhau để chấm điểm/đánh giá** không. Nếu không có → 90% là **“NOT GIVEN”**.",
          },
        ],
      },
      {
        number: 30,
        passageId: "passage-3",
        groupId: "p3-ynng",
        type: "ynng",
        prompt: "The order of language stages changes depending on the language being learned.",
        options: YNNG_OPTIONS,
        answer: ["NO"],
        evidenceId: "q30",
        evidenceParaId: "p3-d",
        evidenceQuote:
          "Children pass through the same broad stages in the same order, whatever language they are learning.",
        paraphraseMap: [
          { passage: "in the same order, whatever language they are learning", question: "changes depending on the language (trái ngược!)" },
        ],
        trapCode: "T6",
        wrongByChoice: {
          YES: {
            trapCode: "T6",
            teacherLine:
              "Bạn chọn “YES” — ngược nghĩa hoàn toàn! Đoạn D nói rõ “in the same order, whatever language” (giống nhau dù học thứ tiếng nào), chứ KHÔNG thay đổi!",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine: "Bạn chọn “NOT GIVEN” — câu 2 đoạn D nói trực tiếp về thứ tự giai đoạn rồi đấy.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 30. Scan chữ “stages” ở đoạn D là gặp ngay câu đáp án.",
          },
          DEFAULT: {
            trapCode: "T6",
            teacherLine: "Đề bài viết “changes depending on”, trái ngược thẳng với “same order, whatever language”.",
          },
        },
        coreExplanation: {
          locateLine: "Nhìn câu 2 đoạn D — từ khóa “stages” và “order”.",
          answerLine:
            "“in the same order, whatever language” mâu thuẫn hoàn toàn với “changes depending on the language” → “NO”.",
        },
        studentQA: [
          {
            id: "q30-qa1",
            tag: "Từ vựng",
            q: "“whatever language they are learning” bằng với cụm gì?",
            a: "Bằng với **“regardless of the language”** (bất kể ngôn ngữ nào) — khẳng định quy luật chung toàn cầu.",
          },
          {
            id: "q30-qa2",
            tag: "Liên hệ",
            q: "Chi tiết này dùng để ủng hộ quan điểm của ai?",
            a: "Đoạn D mở bằng “in support of an inborn ability” — tức là bằng chứng ủng hộ khả năng bẩm sinh của **Chomsky**.",
          },
        ],
      },
      {
        number: 31,
        passageId: "passage-3",
        groupId: "p3-ynng",
        type: "ynng",
        prompt: "Research into language learning has useful practical applications.",
        options: YNNG_OPTIONS,
        answer: ["YES"],
        evidenceId: "q31",
        evidenceParaId: "p3-g",
        evidenceQuote:
          "This research is not merely academic. It shapes how we treat children who are slow to talk, how second languages are taught",
        paraphraseMap: [
          { passage: "not merely academic. It shapes how we treat children... taught", question: "has useful practical applications" },
        ],
        trapCode: "T7",
        wrongByChoice: {
          NO: {
            trapCode: "T7",
            teacherLine:
              "Bạn chọn “NO” — có lẽ bạn đọc vội “merely academic” mà bỏ chữ **“not”** đứng ngay trước! “not merely academic” nghĩa là không chỉ lý thuyết suông mà có ứng dụng thực tế.",
          },
          "NOT GIVEN": {
            trapCode: "T1",
            teacherLine: "Bạn chọn “NOT GIVEN” — câu này nằm ở đoạn cuối G, liệt kê tận 3 ứng dụng thực tế luôn!",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 31. Đọc 2 câu đầu đoạn cuối G sẽ thấy đáp án cực rõ.",
          },
          DEFAULT: {
            trapCode: "T7",
            teacherLine: "Để ý phủ định “not merely academic” đi kèm loạt ví dụ ứng dụng ngay câu sau.",
          },
        },
        coreExplanation: {
          locateLine: "Xuống ngay câu 1–2 đoạn G cuối bài.",
          answerLine:
            "Nghiên cứu không chỉ mang tính hàn lâm mà định hướng cách hỗ trợ trẻ chậm nói và dạy ngoại ngữ → “YES”.",
          peerWho: "minh",
          peerLine: "Cụm “not merely academic” viết hay quá — cứ tưởng chê là lý thuyết suông hóa ra lại khẳng định có ích ngoài đời!",
        },
        studentQA: [
          {
            id: "q31-qa1",
            tag: "Từ vựng C1",
            q: "“not merely academic” hiểu thế nào cho chuẩn?",
            a: "“merely” = chỉ là. Nên **“not merely academic”** = không chỉ là chuyện sách vở/hàn lâm (mà còn có giá trị thực tiễn cao).",
          },
          {
            id: "q31-qa2",
            tag: "Vị trí đáp án",
            q: "Tại sao câu này nằm tận đoạn G?",
            a: "Đoạn G là đoạn kết chốt ý nghĩa thực tiễn — rất thường được dùng cho câu hỏi cuối cùng của phần Y/N/NG.",
          },
        ],
      },
    ],
  },
  {
    id: "p3-features",
    passageId: "passage-3",
    rangeLabel: "Questions 32–35",
    title: "Matching Features",
    instruction:
      "Match each statement with the correct researcher, A, B or C. You may use any letter more than once.",
    type: "matching-features",
    sharedOptions: RESEARCHER_OPTIONS,
    questions: [
      {
        number: 32,
        passageId: "passage-3",
        groupId: "p3-features",
        type: "matching-features",
        prompt: "The brain contains a built-in template specifically for grammar.",
        options: RESEARCHER_OPTIONS,
        answer: ["B"],
        evidenceId: "q32",
        evidenceParaId: "p3-c",
        evidenceQuote:
          "Chomsky concluded that the human brain must come equipped with an innate capacity for language, a kind of built-in template that he called Universal Grammar.",
        paraphraseMap: [
          { passage: "a kind of built-in template... Universal Grammar", question: "a built-in template specifically for grammar" },
        ],
        trapCode: "T2",
        wrongByChoice: {
          A: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “A (Skinner)” — ngược hoàn toàn! Skinner coi não trẻ sơ sinh là tờ giấy trắng (“blank slate”), không có khuôn sẵn.",
          },
          C: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “C (Tomasello)” — dính bẫy nhầm người! Đoạn E có nhắc cụm “grammar template”, nhưng là để nói Tomasello **phủ nhận** trọng tâm đó (“rather than in a grammar template”).",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 32. Scan chữ “template” ở đoạn C là gặp ngay tên Chomsky!",
          },
          DEFAULT: {
            trapCode: "T2",
            teacherLine: "Người đề xuất “built-in template” (Universal Grammar) là Noam Chomsky (“B”).",
          },
        },
        coreExplanation: {
          locateLine: "Scan đúng cụm hiếm “built-in template” ở đoạn C.",
          answerLine: "Người nêu giả thuyết này là Noam Chomsky → “B”.",
        },
        studentQA: [
          {
            id: "q32-qa1",
            tag: "Bẫy nhầm người",
            q: "Sao đoạn E của Tomasello cũng nhắc “grammar template” mà không chọn C?",
            a: "Đọc kỹ cấu trúc **“X rather than Y”**: “social interaction **rather than** in a grammar template” — tức là Tomasello **không** đặt trọng tâm vào khuôn ngữ pháp đó.",
          },
          {
            id: "q32-qa2",
            tag: "Mẹo Matching",
            q: "Đề ghi “You may use any letter more than once” nghĩa là sao?",
            a: "Có 4 câu mà chỉ có 3 nhà nghiên cứu, nên chắc chắn **ít nhất 1 người sẽ lặp lại 2 lần** (ở đây là “B — Chomsky” cho cả 32 và 35).",
          },
        ],
      },
      {
        number: 33,
        passageId: "passage-3",
        groupId: "p3-features",
        type: "matching-features",
        prompt: "Language develops out of shared attention between infants and adults.",
        options: RESEARCHER_OPTIONS,
        answer: ["C"],
        evidenceId: "q33",
        evidenceParaId: "p3-e",
        evidenceQuote:
          "infants share attention with adults — following another person's gaze, or pointing at objects together — and it is through these shared social moments, Tomasello claims, that meaning is first established.",
        paraphraseMap: [
          { passage: "infants share attention with adults", question: "shared attention between infants and adults" },
        ],
        trapCode: "T2",
        wrongByChoice: {
          A: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “A (Skinner)” — Skinner chỉ nói thưởng bằng sự chú ý khi trẻ lặp lại đúng từ, chứ không nói “shared attention” (chú ý chung).",
          },
          B: {
            trapCode: "T2",
            teacherLine: "Bạn chọn “B (Chomsky)” — Chomsky thiên về năng lực bẩm sinh bên trong não, không phải tương tác xã hội.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 33. Scan cụm “shared attention” ở đoạn E!",
          },
          DEFAULT: {
            trapCode: "T2",
            teacherLine: "Khái niệm “share attention with adults” gắn liền với Michael Tomasello (“C”).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn E, câu 3: cụm “infants share attention with adults”.",
          answerLine: "Ngay sau đó có chữ “Tomasello claims” → đáp án “C”.",
        },
        studentQA: [
          {
            id: "q33-qa1",
            tag: "Phân biệt",
            q: "Thấy chữ “attention” ở cả Skinner (đoạn B) và Tomasello (đoạn E), phân biệt sao?",
            a: "Skinner: “rewarded with attention” (phần thưởng). Tomasello: **“share attention with adults”** (cùng hướng mắt/chỉ vào vật) — khớp chính xác từng chữ với đề!",
          },
          {
            id: "q33-qa2",
            tag: "Từ vựng",
            q: "“following another person's gaze” nghĩa là gì?",
            a: "Nghĩa là **nhìn theo hướng mắt của người khác** — biểu hiện cơ bản của sự chú ý chung ở trẻ nhỏ.",
          },
        ],
      },
      {
        number: 34,
        passageId: "passage-3",
        groupId: "p3-features",
        type: "matching-features",
        prompt: "Children learn language through imitation and reward.",
        options: RESEARCHER_OPTIONS,
        answer: ["A"],
        evidenceId: "q34",
        evidenceParaId: "p3-b",
        evidenceQuote:
          "He argued that children learn language in the same way they learn any other behaviour: through imitation and reinforcement. A child who copies a word correctly is rewarded...",
        paraphraseMap: [
          { passage: "through imitation and reinforcement... rewarded", question: "through imitation and reward" },
        ],
        trapCode: "T2",
        wrongByChoice: {
          B: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “B (Chomsky)” — ngược hẳn! Chomsky là người **phản bác** thuyết bắt chước của Skinner.",
          },
          C: {
            trapCode: "T2",
            teacherLine: "Bạn chọn “C (Tomasello)” — Tomasello nhấn mạnh giao tiếp và chú ý chung, không phải cơ chế thưởng–phạt.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 34. Nhìn ngay đoạn B nói về B. F. Skinner.",
          },
          DEFAULT: {
            trapCode: "T2",
            teacherLine: "Bắt chước và khen thưởng là lý thuyết hành vi điển hình của B. F. Skinner (“A”).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn B, câu 2–3 — ngay sau tên B. F. Skinner.",
          answerLine: "“imitation and reinforcement / rewarded” khớp hoàn hảo với “A”.",
        },
        studentQA: [
          {
            id: "q34-qa1",
            tag: "Từ vựng",
            q: "“reinforcement” trong tâm lý học nghĩa là gì?",
            a: "Là **củng cố hành vi** (khen thưởng để trẻ lặp lại hành vi đúng) — khớp trực tiếp với chữ **“reward”** trong câu hỏi và cũng là đáp án câu **36**!",
          },
          {
            id: "q34-qa2",
            tag: "Ôn nhanh",
            q: "Từ khóa 1 dòng để nhớ 3 nhà nghiên cứu?",
            a: "Skinner (A) = **imitation & reward** · Chomsky (B) = **Universal Grammar** · Tomasello (C) = **social / shared attention**.",
          },
        ],
      },
      {
        number: 35,
        passageId: "passage-3",
        groupId: "p3-features",
        type: "matching-features",
        prompt: "Errors such as 'goed' show that children are not simply copying adults.",
        options: RESEARCHER_OPTIONS,
        answer: ["B"],
        evidenceId: "q35",
        evidenceParaId: "p3-c",
        evidenceQuote:
          'they make systematic errors — such as saying "goed" instead of "went" — which they could not have copied from adults.',
        paraphraseMap: [
          { passage: "could not have copied from adults", question: "are not simply copying adults" },
        ],
        trapCode: "T2",
        wrongByChoice: {
          A: {
            trapCode: "T2",
            teacherLine:
              "Bạn chọn “A (Skinner)” — dính bẫy từ khóa “copying”! Đây là **lập luận Chomsky dùng để phản bác Skinner**, không phải ý của Skinner.",
          },
          C: {
            trapCode: "T2",
            teacherLine: "Bạn chọn “C (Tomasello)” — ví dụ lỗi “goed” nằm ở đoạn C của Chomsky, không phải Tomasello.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 35. Scan từ cực hiếm “goed” là thấy ngay đoạn C.",
          },
          DEFAULT: {
            trapCode: "T2",
            teacherLine: "Ví dụ “goed” thay vì “went” là dẫn chứng nổi tiếng của Noam Chomsky (“B”).",
          },
        },
        coreExplanation: {
          locateLine: "Scan đúng từ trong ngoặc kép “goed” ở đoạn C.",
          answerLine: "Chủ thể câu 2 đoạn C là Noam Chomsky → đáp án “B”.",
          peerWho: "lan",
          peerLine: "Thấy “copying adults” dễ phản xạ chọn Skinner lắm, ai ngờ là **not** copying — Chomsky phản bác Skinner!",
        },
        studentQA: [
          {
            id: "q35-qa1",
            tag: "Logic",
            q: "Tại sao trẻ tự nói sai thành “goed” lại chứng minh có ngữ pháp bẩm sinh?",
            a: "Vì người lớn không bao giờ nói “goed”. Trẻ tự áp dụng quy tắc thêm “-ed” vào động từ bất quy tắc “go” — chứng tỏ não đang **tự chạy quy tắc** chứ không chỉ bắt chước.",
          },
          {
            id: "q35-qa2",
            tag: "Mẹo scan",
            q: "Loại từ nào giúp tìm câu này nhanh nhất?",
            a: "Các từ nằm trong ngoặc kép hiếm như **“goed”** luôn dễ nhìn thấy nhất khi lướt mắt qua bài.",
          },
        ],
      },
    ],
  },
  {
    id: "p3-notes",
    passageId: "passage-3",
    rangeLabel: "Questions 36–40",
    title: "Note Completion",
    instruction: "Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.",
    type: "note-completion",
    summaryTitle: "Theories of language learning",
    summaryLines: [
      "Skinner: language is learned through imitation and {{36}}; the newborn mind is like a blank {{37}}.",
      "Chomsky: the brain has an innate template he called Universal {{38}}.",
      "Tomasello: what matters most is social {{39}} between infants and adults.",
      "Modern view: children are born with general learning abilities that interact with a rich social {{40}}.",
    ],
    questions: [
      {
        number: 36,
        passageId: "passage-3",
        groupId: "p3-notes",
        type: "note-completion",
        prompt: "Skinner: language is learned through imitation and (36) _____",
        answer: ["reinforcement"],
        maxWords: 1,
        evidenceId: "q36",
        evidenceParaId: "p3-b",
        evidenceQuote: "through imitation and reinforcement.",
        paraphraseMap: [
          { passage: "through imitation and reinforcement", question: "through imitation and (36)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine:
              "Bạn định vị chuẩn rồi nhưng bị sai chính tả một chút! Từ dài rất dễ thiếu chữ “e” hoặc “n”: chép kỹ “r-e-i-n-f-o-r-c-e-m-e-n-t”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Lưu ý chỉ được điền **ONE WORD ONLY**: “reinforcement”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 36. Tìm cụm “imitation and” ở đoạn B.",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Đừng tự đổi thành từ “reward” (không có dạng danh từ “reward” nguyên gốc trong câu đó) — hãy chép đúng “reinforcement” từ bài đọc!",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn B, câu 2: nguyên văn “through imitation and reinforcement”.",
          answerLine: "Từ cần điền chính xác 1 từ: “reinforcement”.",
        },
        studentQA: [
          {
            id: "q36-qa1",
            tag: "Chính tả",
            q: "Điền “reward” (lấy từ câu 34) được không?",
            a: "Không nhé! Vì đề bắt lấy **nguyên văn từ bài đọc** đúng vị trí cặp song song “imitation and ___”. Trong đoạn B chỉ có **“reinforcement”**.",
          },
          {
            id: "q36-qa2",
            tag: "Mẹo ghi nhớ",
            q: "Cách tách vần để không gõ sai “reinforcement”?",
            a: "Tách làm 3 mảnh: **re + in + force + ment** → “reinforcement”. Kiểm tra chữ “e” sau “c”!",
          },
        ],
      },
      {
        number: 37,
        passageId: "passage-3",
        groupId: "p3-notes",
        type: "note-completion",
        prompt: "the newborn mind is like a blank (37) _____.",
        answer: ["slate"],
        maxWords: 1,
        evidenceId: "q37",
        evidenceParaId: "p3-b",
        evidenceQuote: "the mind of a newborn is essentially a blank slate",
        paraphraseMap: [
          { passage: "the mind of a newborn is essentially a blank slate", question: "the newborn mind is like a blank (37)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Gần đúng rồi! Kiểm tra lại chính tả: “slate” (không phải “state” hay “plate”!).",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Đề chỉ cho **ONE WORD ONLY**: điền mỗi “slate”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 37. Nhìn ngay câu cuối đoạn B sau chữ “blank”.",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Thành ngữ tiếng Anh cố định là “a blank slate” (tờ giấy trắng / bảng trắng chưa viết gì).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn B, câu cuối: cụm “a blank slate”.",
          answerLine: "Điền đúng 1 từ: “slate”.",
        },
        studentQA: [
          {
            id: "q37-qa1",
            tag: "Thành ngữ",
            q: "“a blank slate” nghĩa là gì?",
            a: "Nghĩa gốc là tấm bảng đá trống — nghĩa bóng là **“tờ giấy trắng”** (tâm trí chưa có kiến thức sẵn, mọi thứ học từ trải nghiệm).",
          },
          {
            id: "q37-qa2",
            tag: "Cảnh báo",
            q: "Rất dễ gõ nhầm thành “state”?",
            a: "Đúng! “l” và “t” nhìn lướt rất giống nhau — luôn đọc lại 2 chữ cái đầu sau khi điền xong.",
          },
        ],
      },
      {
        number: 38,
        passageId: "passage-3",
        groupId: "p3-notes",
        type: "note-completion",
        prompt: "an innate template he called Universal (38) _____.",
        answer: ["Grammar", "grammar"],
        maxWords: 1,
        evidenceId: "q38",
        evidenceParaId: "p3-c",
        evidenceQuote: "a kind of built-in template that he called Universal Grammar.",
        paraphraseMap: [
          { passage: "a kind of built-in template that he called Universal Grammar", question: "an innate template he called Universal (38)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Cẩn thận lỗi chính tả kinh điển của “Grammar” — kết thúc là **“-ar”** chứ không phải “-er”!",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Đề chỉ cho **ONE WORD ONLY**: điền đúng “Grammar”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 38. Scan chữ viết hoa “Universal” ở đoạn C là thấy ngay!",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Tên gọi chính thức trong đoạn C là “Universal Grammar” → điền “Grammar”.",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn C, câu 3: cụm viết hoa “Universal Grammar”.",
          answerLine: "Từ cần điền: “Grammar” (để ý đuôi “-ar”, viết hoa hoặc thường đều được chấm đúng).",
        },
        studentQA: [
          {
            id: "q38-qa1",
            tag: "Chính tả",
            q: "Sao nhiều người sai chính tả từ siêu quen này?",
            a: "Vì thói quen viết **“grammer”** thay vì **“grammar”**. Mẹo nhớ: đầu và cuối đối xứng đều có chữ **“a”** (**gr-a-mm-a-r**).",
          },
          {
            id: "q38-qa2",
            tag: "Viết hoa",
            q: "Nên viết “Grammar” hay “grammar”?",
            a: "Trong IELTS Reading cả hai đều đúng, nhưng chép **“Grammar”** theo bài gốc là gọn và an toàn nhất.",
          },
        ],
      },
      {
        number: 39,
        passageId: "passage-3",
        groupId: "p3-notes",
        type: "note-completion",
        prompt: "Tomasello: what matters most is social (39) _____ between infants and adults.",
        answer: ["interaction"],
        maxWords: 1,
        evidenceId: "q39",
        evidenceParaId: "p3-e",
        evidenceQuote: "he argues that the key lies in social interaction rather than in a grammar template.",
        paraphraseMap: [
          { passage: "the key lies in social interaction", question: "what matters most is social (39)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine: "Kiểm tra lại chính tả: “interaction” (giữ đúng số ít không thêm “-s”).",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Chỉ điền **ONE WORD ONLY**: “interaction”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu 39. Tìm từ đứng sau chữ “social” ở câu 2 đoạn E.",
          },
          DEFAULT: {
            trapCode: "T3",
            teacherLine: "Chú ý đừng điền “attention” (cụm chuẩn trong bài là “shared attention”, còn đi với “social” là **“interaction”**).",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn E, câu 2: cụm “the key lies in social interaction”.",
          answerLine: "“the key” = “what matters most”, nên từ sau “social” chính là “interaction”.",
        },
        studentQA: [
          {
            id: "q39-qa1",
            tag: "Cụm từ cố định",
            q: "Điền “moments” có hợp nghĩa không?",
            a: "Không! Trong bài là “shared social moments” (thời khắc chung), còn cái Tomasello coi là **chìa khóa cốt lõi** (“the key lies in…”) là **“social interaction”**.",
          },
          {
            id: "q39-qa2",
            tag: "Paraphrase",
            q: "“the key lies in” hay được đổi thành gì?",
            a: "Hay gặp thành **“what matters most is / the most important factor is”**.",
          },
        ],
      },
      {
        number: 40,
        passageId: "passage-3",
        groupId: "p3-notes",
        type: "note-completion",
        prompt: "interact with a rich social (40) _____.",
        answer: ["environment"],
        maxWords: 1,
        evidenceId: "q40",
        evidenceParaId: "p3-f",
        evidenceQuote: "these interact with a rich social environment.",
        paraphraseMap: [
          { passage: "interact with a rich social environment", question: "interact with a rich social (40)" },
        ],
        trapCode: "E5",
        wrongByChoice: {
          TYPO: {
            trapCode: "E5",
            teacherLine:
              "Rất tiếc ở câu cuối cùng! Từ “environment” rất hay thiếu chữ **“n”** ở giữa — kiểm tra kỹ: “e-n-v-i-r-o-**n**-m-e-n-t”.",
          },
          OVER_LIMIT: {
            trapCode: "E5",
            teacherLine: "Chỉ điền **ONE WORD ONLY**: “environment”.",
          },
          BLANK: {
            trapCode: "BLANK",
            teacherLine: "Bạn bỏ trống câu cuối 40. Cụm “rich social” ở câu 2 đoạn F cho đáp án ngay sát bên!",
          },
          DEFAULT: {
            trapCode: "E5",
            teacherLine: "Chép nguyên văn từ ngay sau “a rich social” ở đoạn F: “environment”.",
          },
        },
        coreExplanation: {
          locateLine: "Đoạn F, cuối câu 2: nguyên văn “interact with a rich social environment”.",
          answerLine: "Từ cần điền chính xác 1 từ: “environment”.",
        },
        studentQA: [
          {
            id: "q40-qa1",
            tag: "Chính tả",
            q: "Mẹo kiểm tra chữ “n” trong “environment”?",
            a: "Nhớ trong chữ “environment” có sẵn chữ **“iron”** (sắt): **env + iron + ment**. Không bao giờ quên chữ “n” trước “m” nữa!",
          },
          {
            id: "q40-qa2",
            tag: "Tổng kết bài",
            q: "Từ “modern consensus” ở đoạn F nghĩa là gì?",
            a: "Nghĩa là **sự đồng thuận hiện đại** — quan điểm chung được đa số nhà khoa học ngày nay chấp nhận (kết hợp cả sinh học lẫn môi trường xã hội).",
          },
        ],
      },
    ],
  },
];

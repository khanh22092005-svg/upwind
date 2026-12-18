// UpWind demo class, IELTS Writing Task 2: "Fight against stuck with ideas and messy arguments".
// Source: Anh Thư's demo-class deck and recording (Drive folder "0. Demo Class"), turned into a self-paced class.
// Slides follow the deck (English); the teacher's lines follow how she explains it in class (Vietnamese).
// English in narration is in “curly quotes”, so a voice can read it as English and captions show it in blue.
import type { Slide } from "@openmaic/dsl";
import { C, card, pill, slide, text } from "./slides";

export type Who = "teacher" | "minh" | "lan";

export type Step = {
  say: string;
  who?: Who;
  /** Element to spotlight from this step on (null clears it; undefined keeps the last one). */
  spot?: string | null;
  /** Element the laser points at during this step. */
  laser?: string;
  /** Elements that appear at this step (hidden before). */
  reveal?: string[];
};

type Base = { id: string; title: string; steps: Step[] };
export type SlideScene = Base & { kind: "slide"; slide: Slide };
export type Scene = SlideScene | (Base & { kind: "brainstorm" | "truefalse" | "criteria" | "reflect" });

export const PEOPLE: Record<Who, { name: string; role: string; color: string; initial: string }> = {
  teacher: { name: "Anh Thư", role: "Giáo viên · IELTS 8.0", color: C.blue, initial: "T" },
  minh: { name: "Minh", role: "Bạn cùng lớp", color: C.orange, initial: "M" },
  lan: { name: "Lan", role: "Bạn cùng lớp", color: C.green, initial: "L" },
};

export const PROMPT =
  "Some people believe that showing imported films and TV programmes is beneficial for a country’s culture, while others argue that countries should produce their own films and television programmes. Consider both arguments and present your viewpoint.";

export const LESSON = {
  title: "Hết bí ý, hết lan man trong Writing Task 2",
  en: "Fight against “stuck with ideas” and “superficial, messy arguments”",
  short: "Hết bí ý, hết lan man",
  level: "Band 5.5 → 6.5",
  minutes: 20,
  goals: [
    "Hiểu đề đúng và sâu, tránh 2 bẫy khi phân tích đề",
    "Luôn có ít nhất 2 ý cho mọi đề, nhờ 3 framework lên ý",
    "Biết thế nào là một ý tốt, và học “xung đột” thay vì học từng đề",
  ],
};

/* ---------- 1. Welcome ---------- */
const s1 = slide(
  "s1",
  "Fight against “stuck with ideas”",
  [
    text("s1-sub", { left: 48, top: 98, width: 904, height: 30 }, "and “superficial, messy arguments”", { size: 22, color: C.orange, serif: true, bold: true }),
    card("s1-teacher", { left: 48, top: 140, width: 380, height: 228 }, {
      fill: C.skyLight,
      body: "**Anh Thư** · your IELTS instructor\nIELTS 8.0\nFulbright University Vietnam\n1+ year at a German green financing fund\nLoves hospitality, startups… anything except Math :)",
      size: 16,
    }),
    card("s1-goals", { left: 452, top: 140, width: 500, height: 228 }, {
      border: C.line,
      body: "**Goals**\n1. Understand the question correctly and deeply, and avoid the traps.\n2. Always come up with at least **2 ideas** for any Writing question.",
      size: 18,
    }),
    card("s1-agenda", { left: 48, top: 386, width: 904, height: 98 }, {
      fill: C.yellowLight,
      body: "**Today:** Solo brainstorm → Understand the prompt → Frameworks → Good ideas → Fundamental conflicts → Reflection",
      size: 18,
    }),
  ],
  { kicker: "UpWind Demo Class · IELTS Writing Task 2" },
);

/* ---------- 2. Two traps ---------- */
const s2 = slide(
  "s2",
  "Two traps when you analyse the prompt",
  [
    card("s2-t1", { left: 48, top: 112, width: 440, height: 196 }, {
      border: C.line,
      body: "**Trap 1 · “Black and white” mindset**\nIf one view is right, the other must be wrong.\n__Supporting local films = banning imported films__ ❌",
      size: 18,
    }),
    card("s2-t2", { left: 512, top: 112, width: 440, height: 196 }, {
      border: C.line,
      body: "**Trap 2 · The opposite fallacy & wrong focus**\nProving A by attacking B.\n__Countries should make their own films, because foreign films are violent.__ ❌",
      size: 18,
    }),
    card("s2-q", { left: 48, top: 324, width: 904, height: 164 }, {
      fill: C.skyLight,
      body: "**Guiding questions**\n• What is the exact subject of each view, and what does it do?   • What does the essay have to do?\n• Which key words must stay in my answer?   • Can both views be true at the same time?\n• Why does this question exist in the real world?",
      size: 17,
    }),
  ],
  { kicker: "Part 2 · Understand the prompt" },
);

/* ---------- 3. Why bands stay low ---------- */
const s3 = slide(
  "s3",
  "Top reasons behind a low band",
  [
    card("s3-tr", { left: 48, top: 112, width: 420, height: 112 }, {
      fill: C.skyLight,
      body: "**Task Response (TR)**\nHave you done everything the prompt asks?",
      size: 18,
    }),
    card("s3-cc", { left: 48, top: 240, width: 420, height: 112 }, {
      fill: C.skyLight,
      body: "**Coherence & Cohesion (CC)**\nAre your ideas logical and well organised?",
      size: 18,
    }),
    card("s3-r1", { left: 500, top: 112, width: 452, height: 76 }, { border: C.line, body: "**1. Fail to fulfil the task**  ← understand the prompt", size: 18 }),
    card("s3-r2", { left: 500, top: 196, width: 452, height: 76 }, { border: C.line, body: "**2. Under-developed ideas**  ← frameworks", size: 18 }),
    card("s3-r3", { left: 500, top: 280, width: 452, height: 76 }, { border: C.line, body: "**3. Messy idea organisation**  ← frameworks", size: 18 }),
    card("s3-band", { left: 48, top: 372, width: 904, height: 112 }, {
      fill: C.yellowLight,
      body: "**Band 5:** lists ideas, little explanation; position may be unclear.\n**Band 6:** clear position, ideas explained, but often not deep enough.",
      size: 18,
    }),
  ],
  { kicker: "Part 3 · Band descriptors 5–6" },
);

/* ---------- 4. Frameworks ---------- */
const s4 = slide(
  "s4",
  "Three frameworks to find ideas",
  [
    card("s4-aspect", { left: 48, top: 112, width: 290, height: 250 }, {
      border: C.line,
      body: "**1. Aspect**\nLook at the topic through a checklist.\n\n**PESTLE:** Political, Economic, Social, Technological, Legal, Environmental\n\n**Discussion Clock:** 12 aspects",
      size: 16,
    }),
    card("s4-stake", { left: 355, top: 112, width: 290, height: 250 }, {
      border: C.line,
      body: "**2. Stakeholder**\nWho affects this problem?\nWho is affected by it?\n\nPeople, families, businesses, government, society, future generations",
      size: 16,
    }),
    card("s4-cse", { left: 662, top: 112, width: 290, height: 250 }, {
      border: C.line,
      body: "**3. Cause–Solution–Effect**\n• Level: person → world\n• Short-term / long-term\n• Internal / external factors\n• 5 Whys",
      size: 16,
    }),
    card("s4-mece", { left: 48, top: 378, width: 904, height: 106 }, {
      fill: C.greenLight,
      body: "**MECE** · Mutually Exclusive, Collectively Exhaustive\nNo two ideas say the same thing, and nothing important is missing.",
      size: 18,
    }),
  ],
  { kicker: "Part 3 · Brainstorming in a structured way" },
);

/* ---------- 5. Frameworks on our prompt ---------- */
const mini = (id: string, left: number, top: number, head: string, body: string, fill: string) =>
  card(id, { left, top, width: 440, height: 84 }, { fill, body: `**${head}** · ${body}`, size: 16 });
const s5 = slide(
  "s5",
  "The frameworks, on our film prompt",
  [
    text("s5-h1", { left: 48, top: 104, width: 440, height: 28 }, "**PESTLE**", { size: 18, color: C.orange }),
    text("s5-h2", { left: 512, top: 104, width: 440, height: 28 }, "**Stakeholders**", { size: 18, color: C.orange }),
    mini("s5-p", 48, 138, "Political", "The government can fund local films or set a quota.", C.skyLight),
    mini("s5-e", 48, 230, "Economic", "Local production creates jobs for actors and film crews.", C.skyLight),
    mini("s5-s", 48, 322, "Social", "Imported series shape how young people dress and talk.", C.skyLight),
    mini("s5-t", 48, 414, "Technological", "Streaming makes foreign films available to anyone.", C.skyLight),
    mini("s5-v", 512, 138, "Viewers", "more choice, new ideas and languages.", C.orangeLight),
    mini("s5-f", 512, 230, "Families", "parents care about what children watch and copy.", C.orangeLight),
    mini("s5-b", 512, 322, "Local studios", "compete with foreign studios; investment attracts talent.", C.orangeLight),
    mini("s5-g", 512, 414, "Future generations", "which stories and traditions they inherit.", C.orangeLight),
  ],
  { kicker: "Part 3 · Let’s practise" },
);

/* ---------- 6. Fundamental conflicts ---------- */
const s6 = slide(
  "s6",
  "Learn the conflicts, beyond the topics",
  [
    card("s6-conflict", { left: 48, top: 104, width: 904, height: 74 }, {
      fill: C.blue,
      body: "**Rely on outside  vs  produce it yourself**\nSub-conflict: cultural exchange vs cultural preservation",
      size: 18,
      color: C.white,
      align: "center",
    }),
    card("s6-out", { left: 48, top: 192, width: 440, height: 150 }, {
      border: C.line,
      body: "**Rely on outside (import)**\n✅ Saves resources; welcomes new ideas and innovation\n⚠️ Less control over content; less incentive to develop at home",
      size: 16,
    }),
    card("s6-own", { left: 512, top: 192, width: 440, height: 150 }, {
      border: C.line,
      body: "**Produce it yourself**\n✅ Control over content and identity; builds local skills\n⚠️ Slower; costs more; fewer choices",
      size: 16,
    }),
    card("s6-similar", { left: 48, top: 356, width: 904, height: 128 }, {
      fill: C.yellowLight,
      body: "**Same conflict, other prompts**\n• International tourism and local traditions   • English spreading, local languages disappearing\n• Global chains replacing small local shops",
      size: 17,
    }),
  ],
  { kicker: "Part 4 · Beyond one prompt" },
);

export const SCENES: Scene[] = [
  {
    kind: "slide",
    id: "s1",
    title: "Chào lớp",
    slide: s1,
    steps: [
      { say: "Chào bạn, mình là Anh Thư, giáo viên IELTS của UpWind. Lớp hôm nay xử lý hai nỗi sợ lớn nhất trong Writing Task 2: bí ý, và có ý nhưng hời hợt, lộn xộn." },
      { spot: "s1-goals", say: "Sau buổi này bạn cần làm được hai việc. Một: hiểu đề đúng và sâu, tránh được các bẫy. Hai: với bất kỳ đề nào, bạn luôn nghĩ ra ít nhất hai ý, đủ cho hai đoạn thân bài." },
      { who: "minh", spot: null, say: "Em hay mất cả mười phút chỉ để nghĩ ý, xong không kịp viết kết bài." },
      { spot: "s1-agenda", say: "Rất nhiều bạn giống vậy. Trong phòng thi, bạn chỉ có khoảng năm phút để nghĩ ý. Mình sẽ đi đúng thứ tự trong phòng thi: đọc đề, hiểu đề, rồi mới lên ý. Và bạn sẽ tự thử trước." },
    ],
  },
  {
    kind: "brainstorm",
    id: "brainstorm",
    title: "Tự lên ý trong 5 phút",
    steps: [{ say: "Giờ bạn làm như đang ở phòng thi. Đọc đề, chọn phe, rồi viết ý chính kèm một câu giải thích tại sao. Bạn có năm phút. Không áp lực, cuối buổi mình sẽ quay lại xem bạn muốn sửa gì." }],
  },
  {
    kind: "truefalse",
    id: "truefalse",
    title: "8 câu đúng sai về đề",
    steps: [{ say: "Bạn đã có ý. Nhưng ý có đúng trọng tâm không? Mình kiểm tra bằng tám câu đúng sai về chính đề này. Đọc thật kỹ từng câu nhé." }],
  },
  {
    kind: "slide",
    id: "s2",
    title: "2 bẫy khi phân tích đề",
    slide: s2,
    steps: [
      { spot: "s2-t1", say: "Tám câu vừa rồi gói lại thành hai bẫy. Bẫy thứ nhất: tư duy trắng đen. Thấy đề có hai vế, ta nghĩ một vế đúng thì vế kia phải sai. Thực tế cả hai lựa chọn đều có thể tốt, đề chỉ hỏi bạn ưu tiên bên nào hơn." },
      { spot: "s2-t2", say: "Bẫy thứ hai: ngụy biện đối lập. Bạn muốn chứng minh nên tự làm phim, nên bạn chứng minh phim nước ngoài xấu." },
      { who: "lan", say: "Nhưng phim nước ngoài có nhiều cảnh bạo lực thật mà, sao lại sai ạ?" },
      { say: "Có phim xấu, thì giải pháp là kiểm soát phim xấu, chứ đâu phải tự sản xuất phim. Muốn chứng minh phim nội địa có giá trị, bạn phải nói về chính phim nội địa: nó mang lại gì cho đất nước." },
      { spot: "s2-q", say: "Khi đọc đề, hãy tự hỏi năm câu này. Ví dụ câu đầu: đối tượng là “imported films”, và nó làm gì? Nó “beneficial for a country’s culture”. Bỏ mất chữ “culture” là lạc đề." },
    ],
  },
  {
    kind: "slide",
    id: "s3",
    title: "Vì sao điểm thấp",
    slide: s3,
    steps: [
      { spot: "s3-tr", say: "Ở band 5 đến 6, hai cột điểm làm bạn mất điểm nhiều nhất là Task Response, tức là làm đủ yêu cầu đề chưa," },
      { spot: "s3-cc", say: "và Coherence and Cohesion, tức là ý của bạn có chặt chẽ, mạch lạc không." },
      { spot: "s3-r1", say: "Lý do thứ nhất: không làm đúng yêu cầu đề. Phần này mình vừa xử lý bằng tám câu đúng sai." },
      { spot: "s3-r2", say: "Lý do thứ hai: ý chưa được phát triển." },
      { spot: "s3-band", say: "Band 5 thường chỉ liệt kê ý mà chưa giải thích. Band 6 đã giải thích, nhưng còn bề mặt, chưa đủ sâu." },
      { spot: "s3-r3", say: "Lý do thứ ba: sắp xếp ý lộn xộn. Hai bài cùng ý, bài nào sắp xếp có đầu có đuôi thì điểm cao hơn. Để chữa hai lỗi sau, mình dùng framework." },
    ],
  },
  {
    kind: "slide",
    id: "s4",
    title: "3 framework lên ý",
    slide: s4,
    steps: [
      { spot: "s4-aspect", say: "Framework thứ nhất là Aspect, tức là khía cạnh. PESTLE gồm sáu khía cạnh: chính trị, kinh tế, xã hội, công nghệ, luật pháp, môi trường. Bạn rà từng cái như một checklist." },
      { spot: "s4-stake", say: "Thứ hai là Stakeholder: ai ảnh hưởng tới vấn đề này, và ai chịu ảnh hưởng bởi nó." },
      { spot: "s4-cse", say: "Thứ ba là bộ công cụ cho đề nguyên nhân, giải pháp, ảnh hưởng: nhìn theo cấp độ, ngắn hạn và dài hạn, yếu tố bên trong và bên ngoài, và hỏi tại sao năm lần." },
      { spot: "s4-mece", say: "Dù dùng cách nào, ý của bạn cần MECE: không có hai ý nói cùng một điều, và không thiếu ý quan trọng." },
      { who: "lan", spot: null, say: "Có phải dùng hết cả sáu khía cạnh không ạ?" },
      { say: "Không cần dùng hết đâu. Bạn chỉ giữ những khía cạnh cho ra ý rõ và mạnh. Hai ý tốt là đủ cho một bài." },
    ],
  },
  {
    kind: "slide",
    id: "s5",
    title: "Áp vào đề phim",
    slide: s5,
    steps: [
      { spot: "s5-e", say: "Áp vào đề phim. Khía cạnh kinh tế: tự sản xuất phim tạo việc làm cho diễn viên và đoàn làm phim." },
      { spot: "s5-s", say: "Khía cạnh xã hội: phim nước ngoài định hình cách người trẻ ăn mặc và nói chuyện." },
      { spot: "s5-p", say: "Chính trị: chính phủ có thể tài trợ phim nội địa, hoặc đặt hạn ngạch phim chiếu." },
      { spot: "s5-v", say: "Giờ nhìn theo stakeholder. Người xem có thêm lựa chọn, thêm ý tưởng và ngôn ngữ mới." },
      { spot: "s5-b", say: "Các hãng phim trong nước phải cạnh tranh. Nếu được đầu tư, ngành phim thu hút nhân tài và phát triển." },
      { spot: "s5-g", say: "Còn thế hệ sau: họ sẽ được thừa hưởng những câu chuyện và truyền thống nào?" },
      { who: "minh", spot: null, say: "Vậy là một đề có rất nhiều ý, chỉ là trước giờ em không biết tìm ở đâu." },
    ],
  },
  {
    kind: "criteria",
    id: "criteria",
    title: "Thế nào là một ý tốt?",
    steps: [{ say: "Có ý rồi, nhưng ý nào mới là ý tốt? Một ý tốt cần cụ thể, thuyết phục, liên quan, đủ quan trọng, và không trùng ý khác. Mỗi ví dụ sau đều thiếu một điều. Bạn đoán xem." }],
  },
  {
    kind: "slide",
    id: "s6",
    title: "Học xung đột, không học đề",
    slide: s6,
    steps: [
      { spot: "s6-conflict", say: "Mẹo học quan trọng nhất hôm nay: đừng học thuộc từng đề, hãy học xung đột phía sau đề. Đề phim thật ra là xung đột: dựa vào bên ngoài, hay tự làm lấy." },
      { spot: "s6-out", say: "Dựa vào bên ngoài thì tiết kiệm nguồn lực, đón nhận ý tưởng mới. Nhưng bạn ít kiểm soát nội dung, và ít động lực tự phát triển." },
      { spot: "s6-own", say: "Tự làm thì kiểm soát được nội dung, giữ bản sắc, xây dựng kỹ năng trong nước. Nhưng chậm hơn, tốn kém hơn, và ít lựa chọn hơn." },
      { spot: "s6-similar", say: "Cùng xung đột này xuất hiện ở đề du lịch, đề tiếng Anh và ngôn ngữ địa phương, đề chuỗi cửa hàng toàn cầu. Học một xung đột, bạn có ý cho rất nhiều đề." },
    ],
  },
  {
    kind: "reflect",
    id: "reflect",
    title: "Nhìn lại dàn ý của bạn",
    steps: [{ say: "Cuối cùng, nhìn lại dàn ý đầu tiên của bạn. Sau buổi hôm nay, bạn sẽ thay đổi gì?" }],
  },
];

/* ---------- 8 true/false statements (all false: that is the lesson) ---------- */
export const TF: { s: string; why: string }[] = [
  {
    s: "To answer the question, we can write about the advantages and disadvantages of imported films and TV programmes.",
    why: "Vế thứ hai không hỏi phim nhập khẩu có hại gì. Nó hỏi vì sao một nước nên tự làm phim. Chỉ viết ưu nhược của phim nhập khẩu là trả lời thiếu đề.",
  },
  {
    s: "To answer the question, we can write about the advantages and disadvantages of films and TV programmes to a country’s culture.",
    why: "Đề có hai đối tượng cụ thể: phim nhập khẩu và phim tự sản xuất. Nói chung chung về “films” là mất trọng tâm.",
  },
  {
    s: "The second view argues that imported films and TV programmes are harmful to a country.",
    why: "Vế thứ hai chỉ nói các nước nên tự sản xuất phim. Nó không hề nói phim nhập khẩu có hại.",
  },
  {
    s: "The two views are complete opposites, so a country must choose one or the other.",
    why: "Hai lựa chọn bổ sung cho nhau. Câu hỏi là nên ưu tiên bên nào hơn, không phải bỏ hẳn một bên.",
  },
  {
    s: "You must discuss both views equally.",
    why: "Bạn phải xem xét cả hai, nhưng không cần bằng nhau. Bên bạn ủng hộ nên được phát triển kỹ hơn.",
  },
  {
    s: "You can write only about the view you agree with.",
    why: "Đề yêu cầu “consider both arguments”, nên bạn phải viết về cả hai quan điểm.",
  },
  {
    s: "You don’t need to mention your own opinion in the introduction.",
    why: "Quan điểm phải có ngay từ mở bài, và giữ xuyên suốt đến kết bài.",
  },
  {
    s: "Your opinion must be 100% on one side.",
    why: "Bạn có thể cân bằng, miễn là giải thích vì sao. Đừng chọn trung lập chỉ để đỡ phải lập luận.",
  },
];

/* ---------- What makes a good idea ---------- */
export const CRITERIA = ["Specific", "Convincing", "Relevant", "Important", "MECE"] as const;
export const CRITERIA_VI: Record<(typeof CRITERIA)[number], string> = {
  Specific: "Cụ thể",
  Convincing: "Thuyết phục",
  Relevant: "Liên quan",
  Important: "Đủ quan trọng",
  MECE: "Không trùng ý",
};
export const BAD_IDEAS: { idea: string; missing: (typeof CRITERIA)[number]; why: string }[] = [
  {
    idea: "Imported films help people learn more about other cultures.",
    missing: "Specific",
    why: "Quá chung chung: học được gì, về văn hóa nào, và điều đó giúp văn hóa nước mình ra sao?",
  },
  {
    idea: "Young people who watch foreign films forget their traditions, so the country will soon lose its identity.",
    missing: "Convincing",
    why: "Nhảy từ “xem phim” tới “mất bản sắc” quá nhanh. Thiếu các bước giải thích ở giữa nên khó tin.",
  },
  {
    idea: "Foreign films help people study English better.",
    missing: "Relevant",
    why: "Đề hỏi về văn hóa của một nước, không hỏi về việc học tiếng Anh.",
  },
  {
    idea: "Local films are better because viewers do not need to read subtitles.",
    missing: "Important",
    why: "Đúng, nhưng quá nhỏ để làm cả một đoạn thân bài.",
  },
  {
    idea: "Imported films weaken traditions. Also, young people forget local customs.",
    missing: "MECE",
    why: "Hai ý thật ra là một: “quên phong tục” chính là “truyền thống bị yếu đi”.",
  },
];

/* ---------- Reflection ---------- */
export const REFLECT = {
  checks: [
    "Ý của mình nói về “culture”, không lạc sang chuyện khác",
    "Mình không chứng minh phe mình bằng cách chê phe kia",
    "Mỗi ý có giải thích “tại sao”, không chỉ liệt kê",
    "Hai ý không trùng nhau (MECE)",
    "Quan điểm của mình rõ, và mình đã xem xét cả hai phía",
  ],
  sample: [
    { label: "Mở bài · quan điểm", text: "Both can enrich a country’s culture, but I believe governments should give priority to producing their own films." },
    { label: "Thân bài 1 · phim nhập khẩu", text: "Local filmmakers learn new styles and techniques from foreign films, which raises the quality of local cinema." },
    { label: "Thân bài 2 · tự sản xuất", text: "Local films keep a country’s stories, language and history alive for young viewers, and help close the generation gap." },
    { label: "Kết bài", text: "Imported films are a useful source of new ideas, but a country’s own productions matter more for its culture." },
  ],
};

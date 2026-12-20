import items from "./items.json" with { type: "json" };
const response = "다음을 듣고 이어질 말로 가장 알맞은 것을 고르십시오.";
const match = "내용과 같은 것을 고르십시오.";
const gap = "빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.";
const order = "다음을 순서대로 맞게 배열한 것을 고르십시오.";
const theme = "중심 생각으로 가장 알맞은 것을 고르십시오.";
const next = "마지막에 말한 사람이 바로 할 일을 고르십시오.";
const prompts = [
  [
    response,
    "여기는 어디입니까?",
    match,
    "무엇에 대한 이야기입니까?",
    gap,
    match,
    match,
  ],
  [
    response,
    "이유로 알맞은 것을 고르십시오.",
    match,
    gap,
    "이 글을 쓴 목적으로 알맞은 것을 고르십시오.",
    match,
    theme,
  ],
  [
    next,
    "말하는 목적으로 알맞은 것을 고르십시오.",
    theme,
    gap,
    order,
    match,
    theme,
  ],
  [
    next,
    "이러한 조치를 한 이유로 알맞은 것을 고르십시오.",
    theme,
    gap,
    order,
    "제목을 가장 잘 설명한 것을 고르십시오.",
    theme,
  ],
];
const writing = [
  [
    [
      "소개 • Điền hai chỗ trống",
      "안녕하세요? 저는 (㉠)입니다. 지금 하노이에 (㉡).",
    ],
    ["약속 • Điền hai chỗ trống", "내일 시간이 (㉠)? 같이 공원에 (㉡)."],
    ["쇼핑 • Điền hai chỗ trống", "가: 이 가방은 (㉠)예요?\n나: 삼만 원이에요.\n가: 그럼 저 가방도 좀 (㉡)."],
    [
      "교실 • Điền hai chỗ trống",
      "가: 책이 어디에 (㉠)? 나: 책상 (㉡) 있어요.",
    ],
  ],
  [
    ["초대", "토요일에 우리 집에서 생일 파티를 (㉠). 시간이 있으면 꼭 (㉡)."],
    [
      "부탁",
      "제가 감기에 걸려서 오늘 수업에 (㉠). 숙제가 뭔지 알려 주실 수 (㉡)?",
    ],
    ["약속 변경", "내일 일이 생겨서 만나기 (㉠). 다음 주에 만나면 (㉡)?"],
    ["문의", "수영을 배우고 (㉠). 수업이 몇 시에 시작하는지 (㉡)?"],
  ],
  [
    [
      "동아리 모집",
      "사진에 관심이 있는 학생을 (㉠). 가입하고 싶은 분은 금요일까지 신청서를 (㉡).",
    ],
    [
      "약속 변경",
      "오늘 찾아뵙기로 했는데 갑자기 출장을 (㉠). 죄송하지만 다음 주에 찾아뵈어도 (㉡)?",
    ],
    [
      "자료 요청",
      "발표를 준비하는 데 지난달 자료가 (㉠). 혹시 이메일로 보내 주실 수 (㉡)?",
    ],
    [
      "안내",
      "공사로 인해 이번 주에는 열람실을 이용하실 수 (㉠). 불편을 드려 (㉡).",
    ],
  ],
  [
    [
      "강연 요청",
      "교수님을 특별 강연의 강사로 (㉠). 다음 주 중 가능하신 날짜를 알려 주시면 일정 조정에 큰 도움이 (㉡).",
    ],
    [
      "분실물 문의",
      "어제 강의실에 수첩을 두고 (㉠). 혹시 보관하고 계신지 확인해 주시면 (㉡).",
    ],
    [
      "행사 연기",
      "폭우가 예상되어 야외 행사를 다음 주로 (㉠). 변경된 일정을 다시 한번 확인해 주시기 (㉡).",
    ],
    [
      "신청 확인",
      "어제 참가비를 입금했으나 아직 확인 문자를 (㉠). 신청이 정상적으로 처리되었는지 (㉡)?",
    ],
  ],
];
const second = [
  [
    "하루 일과 • Giờ thức dậy, nơi đến, việc làm buổi tối",
    "가족 • Số người, nghề nghiệp, hoạt động cùng nhau",
    "주말 • Đi đâu, với ai và làm gì",
    "좋아하는 음식 • Tên món ăn, vị và nơi thường ăn",
  ],
  [
    "친구와의 약속 • Hẹn thời gian, địa điểm và giải thích lý do chọn nơi đó",
    "여행 경험 • Điểm đến, phương tiện và một kỷ niệm",
    "나의 취미 • Bắt đầu khi nào, tần suất và lợi ích",
    "이사 • Nhà cũ, nhà mới và lý do chuyển nhà",
  ],
  [
    "습관을 바꾸려면 작은 목표부터 세우는 것이 (㉠). 목표가 너무 크면 쉽게 포기할 수 (㉡).",
    "잠들기 전에는 휴대 전화 사용을 (㉠). 화면의 밝은 빛이 잠을 방해하기 (㉡).",
    "모르는 단어가 나올 때마다 바로 사전을 찾을 필요는 (㉠). 먼저 앞뒤 문장을 읽고 뜻을 짐작해 보는 것이 (㉡).",
    "과일은 씻은 후 바로 먹는 것이 (㉠). 물기가 남아 있으면 쉽게 상할 수 (㉡).",
  ],
  [
    "같은 내용도 말투에 따라 상대방이 다르게 (㉠). 따라서 의견을 전달할 때는 내용뿐만 아니라 말투에도 신경을 (㉡).",
    "어떤 상품이 많이 팔렸다고 해서 품질까지 좋다고 볼 수는 (㉠). 광고나 가격도 구매에 영향을 미치기 (㉡).",
    "사람은 익숙한 일을 할 때 실수를 하지 않을 것이라고 (㉠). 그러나 오히려 긴장이 풀려 실수할 가능성이 (㉡).",
    "일회용품 사용을 줄이려면 개인의 노력만으로는 (㉠). 다회용품을 쉽게 이용할 수 있는 환경도 함께 마련되어야 (㉡).",
  ],
];
const charts = [
  [
    "시립 도서관 이용자 수",
    "2019년 2만 명 → 2024년 5만 명",
    "야간 개방, 어린이 프로그램 확대",
  ],
  [
    "자전거 출근 비율",
    "2020년 8% → 2025년 20%",
    "자전거 도로 확충, 대여 비용 인하",
  ],
  [
    "종이 영수증 발급 건수",
    "2021년 80만 건 → 2025년 32만 건",
    "전자 영수증 보급, 환경 보호 캠페인",
  ],
  [
    "지역 축제 방문객 수",
    "2022년 4만 명 → 2025년 9만 명",
    "교통 개선, 체험 행사 증가",
  ],
];
const essays = [
  ["규칙적인 운동", "외국어 학습", "대중교통 이용", "봉사 활동"],
  [
    "인공지능을 활용한 학습",
    "재택근무의 확대",
    "고령 사회의 디지털 서비스",
    "온라인 정보의 확산",
  ],
];
export const levels = ["sc1", "sc2", "tc1", "tc2"],
  minutes = [40, 50, 80, 90];
const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function shuffled(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function draw(level) {
  const i = levels.indexOf(level);
  if (i < 0) throw Error("level");
  const choices = Array.from({ length: i < 2 ? 9 : 11 }, () => rand(4));
  const questions = items[i].flatMap((group, j) =>
    shuffled(group.filter((_, k) => k !== choices[j])).map((q) => {
      const options = shuffled(q.options);
      return {
        prompt: q.prompt ?? prompts[i][j],
        body: q.body,
        audio: q.audio,
        options,
        correct: options.indexOf(q.options[0]),
      };
    }),
  );
  const [topic, body] = writing[i][choices[7]],
    s = second[i][choices[8]];
  const tasks =
    i < 2
      ? [
          {
            title: "01 · " + topic,
            body: "Điền ㉠ và ㉡ bằng tiếng Hàn.\n" + body,
            max: 30,
          },
          {
            title: "02 · Viết bằng tiếng Hàn",
            body:
              s +
              "\n" +
              (i
                ? "Viết 5–7 câu có liên kết, dùng thì và đuôi câu phù hợp."
                : "Viết 3–5 câu đơn giản, đủ ba ý."),
            max: 70,
          },
        ]
      : [
          {
            title: "51 · " + topic,
            body: "㉠과 ㉡에 들어갈 말을 문맥에 맞게 쓰십시오.\n" + body,
            max: 10,
          },
          {
            title: "52 · 문장 완성",
            body: "㉠과 ㉡에 들어갈 말을 문맥에 맞게 쓰십시오.\n" + s,
            max: 10,
          },
          {
            title: "53 · 자료 설명  ·  200–300자",
            body:
              "다음 자료를 보고 변화와 그 원인을 설명하십시오. 제목은 쓰지 마십시오.\n" +
              charts[choices[9]].join("\n") +
              (i === 3
                ? "\n향후 전망: 현재 추세 지속 예상. 전망도 포함하십시오."
                : ""),
            max: 30,
          },
          {
            title: "54 · 의견 쓰기  ·  600–700자",
            body:
              essays[i - 2][choices[10]] +
              "\n" +
              (i === 2
                ? "이 활동은 왜 필요한가? 어떤 어려움이 있는가? 이를 극복하려면 어떻게 해야 하는가?"
                : "이 현상이 나타난 배경은 무엇인가? 긍정적 영향과 부정적 영향은 무엇인가? 문제를 줄이기 위해 어떤 노력이 필요한가?"),
            max: 50,
          },
        ];
  return { form: level + "-" + choices.join(""), questions, tasks };
}
export function paper({ questions, tasks }) {
  return {
    tasks,
    questions: questions.map(({ correct, ...q }) => ({
      ...q,
      body: q.audio === null ? q.body : "",
    })),
  };
}
export function score(questions, answers) {
  if (
    !Array.isArray(answers) ||
    answers.length !== 21 ||
    !answers.every(
      (v) => v === null || (Number.isInteger(v) && v >= 0 && v < 4),
    )
  )
    throw Error("answers");
  const right = questions.map((q, j) => q.correct === answers[j]);
  return {
    listening: right.slice(0, 9).filter(Boolean).length,
    reading: right.slice(9).filter(Boolean).length,
  };
}

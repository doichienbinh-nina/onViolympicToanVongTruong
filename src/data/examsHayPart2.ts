import { ExamSet, Question } from '../types/quiz';

export const HAY_EXAM_SETS_PART2: ExamSet[] = [
  {
    id: 'hay-bo-5',
    code: 'Đề số 17',
    title: 'Đề luyện thi số 17 — Rút về đơn vị, Phân số & Mở rộng đất (Cụm 13 – Cụm 15)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '27 câu từ Cụm 13 đến Cụm 15: rút về đơn vị, phân số bằng nhau, mở rộng mảnh đất hình chữ nhật, phép chia có dư lớn nhất và giải toán gấp số hạng.',
  },
  {
    id: 'hay-bo-6',
    code: 'Đề số 18',
    title: 'Đề luyện thi số 18 — So sánh phân số, Chia hết & Bài toán tuổi (Cụm 16 – Cụm 18)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '30 câu từ Cụm 16 đến Cụm 18: so sánh phân số, tìm phân số ở giữa, dấu hiệu chia hết cho 2–3–5–9, tính tuổi theo tỉ số và diện tích khu đất mở rộng.',
  },
  {
    id: 'hay-bo-7',
    code: 'Đề số 19',
    title: 'Đề luyện thi số 19 — Trung bình cộng nâng cao & Đóng cọc rào (Cụm 19 – Cụm 22)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 35,
    description:
      '38 câu từ Cụm 19 đến Cụm 22: toán trung bình cộng nâng cao, chuyển gạo – mì chính giữa hai thùng, đóng cọc rào vườn vuông và diện tích hình bình hành.',
  },
  {
    id: 'hay-bo-8',
    code: 'Đề số 20',
    title: 'Đề luyện thi số 20 — Tính nhanh, Rút gọn phân số & Năng suất (Cụm 23 – Cụm 26)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 35,
    description:
      '33 câu từ Cụm 23 đến Cụm 26: tính nhanh kết hợp, rút gọn và cộng phân số, tăng thừa số, trung bình năng suất sản xuất và chu vi – diện tích hình chữ nhật.',
  },
];

export const EXAMS_HAY_PART2: Question[] = [
  // ===================== PHẦN 5: CỤM 13 (8 câu: 2–4, 6–10) =====================
  {
    id: 'h13-02',
    examId: 'hay-bo-5',
    order: 1,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Cụm 13 · Câu 2] Có $2135$ quyển vở xếp đều vào $7$ thùng. $5$ thùng như thế có số vở là:',
    options: ['$35$ quyển', '$305$ quyển', '$705$ quyển', '$1525$ quyển'],
    correctAnswer: 'D',
    explanation:
      'Mỗi thùng có: $2135 : 7 = 305$ (quyển). Năm thùng có: $305 \\times 5 = 1525$ (quyển).',
  },
  {
    id: 'h13-03',
    examId: 'hay-bo-5',
    order: 2,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 13 · Câu 3] Cho $\\dfrac{4}{5} + \\dots = 1$. Phân số hoặc số thích hợp điền là:',
    options: ['$1$', '$\\dfrac{1}{5}$', '$\\dfrac{4}{5}$', '$\\dfrac{9}{5}$'],
    correctAnswer: 'B',
    explanation: 'Ta có $1 - \\dfrac{4}{5} = \\dfrac{1}{5}$.',
  },
  {
    id: 'h13-04',
    examId: 'hay-bo-5',
    order: 3,
    type: 'mcq',
    topic: 'measurement',
    prompt: '[Cụm 13 · Câu 4] $1\\text{ m}^2\\; 75\\text{ mm}^2 = \\dots\\text{ mm}^2$',
    options: ['$1075$', '$10075$', '$100075$', '$1000075$'],
    correctAnswer: 'D',
    explanation:
      'Vì $1\\text{ m}^2 = 1\\,000\\,000\\text{ mm}^2$, cộng thêm $75\\text{ mm}^2$ ta được $1\\,000\\,075\\text{ mm}^2$.',
  },
  {
    id: 'h13-06',
    examId: 'hay-bo-5',
    order: 4,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 13 · Câu 6] $3\\text{ km } 4\\text{ dam} + 2\\text{ hm } 5\\text{ m} = \\dots\\text{ m}$',
    correctAnswer: '3245',
    inputSuffix: 'm',
    explanation:
      '$3\\text{ km } 4\\text{ dam} = 3040\\text{ m}$; $2\\text{ hm } 5\\text{ m} = 205\\text{ m}$. Tổng là: $3040 + 205 = 3245\\text{ m}$.',
  },
  {
    id: 'h13-07',
    examId: 'hay-bo-5',
    order: 5,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 13 · Câu 7] Để $\\overline{1b46}$ là số lớn nhất có $4$ chữ số chia hết cho cả $2$ và $3$ thì $b$ là:',
    correctAnswer: '7',
    inputPrefix: 'b =',
    explanation:
      'Số có tận cùng là $6$ nên đã chia hết cho $2$. Tổng các chữ số $1 + b + 4 + 6 = 11 + b$ phải chia hết cho $3$, nên $b$ có thể là $1;\\; 4;\\; 7$. Chọn giá trị lớn nhất là $b = 7$.',
  },
  {
    id: 'h13-08',
    examId: 'hay-bo-5',
    order: 6,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 13 · Câu 8] Tìm số bị chia trong phép chia có thương là $25$, số chia là $24$ và số dư là số dư lớn nhất có thể có của phép chia.',
    correctAnswer: '623',
    explanation:
      'Số dư lớn nhất có thể có là $24 - 1 = 23$. Số bị chia là: $24 \\times 25 + 23 = 623$.',
  },
  {
    id: 'h13-09',
    examId: 'hay-bo-5',
    order: 7,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[Cụm 13 · Câu 9] Từ $8$ giờ sáng đến $5$ giờ chiều cùng ngày kim giờ và kim phút gặp nhau mấy lần?',
    correctAnswer: '8',
    inputSuffix: 'lần',
    explanation:
      'Từ $0$ giờ, hai kim gặp nhau tại các thời điểm cách nhau $\\dfrac{720}{11}$ phút. Từ phút $480$ ($8$ giờ) đến phút $1020$ ($17$ giờ) có các lần gặp thứ $8$ đến thứ $15$, tức $8$ lần.',
  },
  {
    id: 'h13-10',
    examId: 'hay-bo-5',
    order: 8,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 13 · Câu 10] Tuổi của anh bằng $\\dfrac{2}{5}$ tuổi cha, tuổi của em bằng $\\dfrac{1}{2}$ tuổi anh. Tính tuổi em biết rằng hiện nay cha $45$ tuổi.',
    correctAnswer: '9',
    inputSuffix: 'tuổi',
    explanation:
      'Tuổi anh là: $45 \\times \\dfrac{2}{5} = 18$ (tuổi). Tuổi em là: $18 : 2 = 9$ (tuổi).',
  },

  // ===================== PHẦN 5: CỤM 14 (10 câu: 1, 2, 4–9, 7b, 10) =====================
  {
    id: 'h14-01',
    examId: 'hay-bo-5',
    order: 9,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 14 · Câu 1] Trong các biểu thức sau, biểu thức nào có giá trị bằng $\\dfrac{8}{5}$?',
    options: [
      '$\\dfrac{3}{5} + 1$',
      '$8 + \\dfrac{1}{5}$',
      '$\\dfrac{1}{8} + \\dfrac{1}{8} + \\dfrac{1}{8} + \\dfrac{1}{8} + \\dfrac{1}{8}$',
      '$1 - \\dfrac{3}{5}$',
    ],
    correctAnswer: 'A',
    explanation:
      'Ta có $\\dfrac{3}{5} + 1 = \\dfrac{3}{5} + \\dfrac{5}{5} = \\dfrac{8}{5}$. Các biểu thức còn lại có giá trị khác $\\dfrac{8}{5}$.',
  },
  {
    id: 'h14-02',
    examId: 'hay-bo-5',
    order: 10,
    type: 'mcq',
    topic: 'operations',
    prompt: '[Cụm 14 · Câu 2] $234 \\times 5 + 234 \\times 2 + 234 \\times 3 = ?$',
    options: ['$1170$', '$1638$', '$2106$', '$2340$'],
    correctAnswer: 'D',
    explanation: '$234 \\times (5 + 2 + 3) = 234 \\times 10 = 2340$.',
  },
  {
    id: 'h14-04',
    examId: 'hay-bo-5',
    order: 11,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 14 · Câu 4] Lấy số học sinh của lớp 4A cộng thêm $\\dfrac{1}{4}$ số học sinh của lớp ấy rồi lại cộng thêm $\\dfrac{1}{5}$ số học sinh của lớp ấy nữa thì được $58$ học sinh. Như vậy số học sinh của lớp 4A có là:',
    options: ['$32$ học sinh', '$36$ học sinh', '$40$ học sinh', '$45$ học sinh'],
    correctAnswer: 'C',
    explanation:
      '$58$ học sinh tương ứng với $1 + \\dfrac{1}{4} + \\dfrac{1}{5} = \\dfrac{29}{20}$ số học sinh ban đầu. Số học sinh lớp 4A là: $58 \\times \\dfrac{20}{29} = 40$ (học sinh).',
  },
  {
    id: 'h14-05',
    examId: 'hay-bo-5',
    order: 12,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 14 · Câu 5] Để $\\overline{n234}$ là số nhỏ nhất có $4$ chữ số chia hết cho cả $2$ và $3$ thì $n$ là:',
    correctAnswer: '3',
    inputPrefix: 'n =',
    explanation:
      'Số có tận cùng là $4$ nên chia hết cho $2$. Tổng các chữ số $n + 2 + 3 + 4 = n + 9$ chia hết cho $3$. Chữ số $n$ nhỏ nhất khác $0$ là $3$.',
  },
  {
    id: 'h14-06',
    examId: 'hay-bo-5',
    order: 13,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 14 · Câu 6] Hình chữ nhật có chiều dài $\\dfrac{5}{4}\\text{ cm}$, chiều rộng $\\dfrac{3}{4}\\text{ cm}$. Chu vi hình chữ nhật là?',
    correctAnswer: '4',
    inputSuffix: 'cm',
    explanation:
      'Chu vi hình chữ nhật là: $\\left(\\dfrac{5}{4} + \\dfrac{3}{4}\\right) \\times 2 = 2 \\times 2 = 4\\text{ cm}$.',
  },
  {
    id: 'h14-07a',
    examId: 'hay-bo-5',
    order: 14,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 14 · Câu 7] Tìm số có hai chữ số biết rằng số đó có hàng chục gấp $6$ lần hàng đơn vị.',
    correctAnswer: '61',
    explanation:
      'Chữ số hàng đơn vị phải là $1$ (vì nếu từ $2$ trở lên thì chữ số hàng chục ít nhất là $12$, không hợp lệ). Khi đó chữ số hàng chục là $6$. Số cần tìm là $61$.',
  },
  {
    id: 'h14-08',
    examId: 'hay-bo-5',
    order: 15,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 14 · Câu 8] Anh Việt có một mảnh đất rừng hình chữ nhật diện tích là $200\\text{ m}^2$. Nay anh khai hoang mở rộng theo cả chiều dài và chiều rộng mỗi chiều $\\dfrac{1}{2}$ số đo độ dài của nó thì được mảnh đất là hình chữ nhật.',
    correctAnswer: '450',
    inputPrefix: 'Diện tích mới:',
    inputSuffix: 'm²',
    explanation:
      'Cả chiều dài và chiều rộng mới đều gấp $1 + \\dfrac{1}{2} = \\dfrac{3}{2}$ kích thước cũ. Diện tích mới là: $200 \\times \\dfrac{3}{2} \\times \\dfrac{3}{2} = 450\\text{ m}^2$. (Ghi chú nguồn: Đề gốc chưa ghi rõ câu hỏi; tính diện tích sau mở rộng.)',
  },
  {
    id: 'h14-09',
    examId: 'hay-bo-5',
    order: 16,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 14 · Câu 9] Tính: $\\dfrac{10}{3} : \\dfrac{1}{6} : \\dfrac{5}{9} =$',
    correctAnswer: '36',
    explanation:
      '$\\dfrac{10}{3} : \\dfrac{1}{6} : \\dfrac{5}{9} = \\dfrac{10}{3} \\times 6 \\times \\dfrac{9}{5} = 36$.',
  },
  {
    id: 'h14-07b',
    examId: 'hay-bo-5',
    order: 17,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 14 · Câu 7 (tiếp)] $56\\text{ cm}^2 + 4\\text{ dm}^2\\; 3\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '459',
    inputSuffix: 'cm²',
    explanation:
      'Đổi $4\\text{ dm}^2\\; 3\\text{ cm}^2 = 403\\text{ cm}^2$. Cộng thêm $56\\text{ cm}^2$ được $459\\text{ cm}^2$.',
  },
  {
    id: 'h14-10',
    examId: 'hay-bo-5',
    order: 18,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 14 · Câu 10] Cho phân số $\\dfrac{27}{57}$. Hãy tìm một số tự nhiên sao cho khi lấy mẫu số của phân số đã cho cộng với số đó và giữ nguyên tử số thì được phân số mới có giá trị bằng $\\dfrac{3}{7}$.',
    correctAnswer: '6',
    explanation:
      'Ta có $\\dfrac{3}{7} = \\dfrac{27}{63}$. Mẫu số cần tăng thêm: $63 - 57 = 6$.',
  },

  // ===================== PHẦN 5: CỤM 15 (9 câu: 1–6, 8–10) =====================
  {
    id: 'h15-01',
    examId: 'hay-bo-5',
    order: 19,
    type: 'fill',
    topic: 'average',
    prompt: '[Cụm 15 · Câu 1] Tìm trung bình cộng của các số sau: $45;\\; 55;\\; 65;\\; 75;\\; 85$.',
    correctAnswer: '65',
    explanation: 'Dãy số cách đều nên trung bình cộng bằng $(45 + 85) : 2 = 65$.',
  },
  {
    id: 'h15-02',
    examId: 'hay-bo-5',
    order: 20,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 15 · Câu 2] Tính: $320 : (64 : 2) - 2 \\times 5 + 1900$',
    correctAnswer: '1900',
    explanation: '$320 : 32 - 10 + 1900 = 10 - 10 + 1900 = 1900$.',
  },
  {
    id: 'h15-03',
    examId: 'hay-bo-5',
    order: 21,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 15 · Câu 3] Để $\\dfrac{15}{7} - m = \\dfrac{8}{7}$ thì $m$ là:',
    correctAnswer: '1',
    inputPrefix: 'm =',
    explanation: '$m = \\dfrac{15}{7} - \\dfrac{8}{7} = \\dfrac{7}{7} = 1$.',
  },
  {
    id: 'h15-04',
    examId: 'hay-bo-5',
    order: 22,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 15 · Câu 4] Biết tổng của hai số là $64$, nếu ta gấp số hạng thứ nhất lên $6$ lần, gấp số hạng thứ hai lên $4$ lần thì tổng mới là $356$. Tìm hiệu hai số.',
    correctAnswer: '36',
    explanation:
      'Nếu cả hai số cùng gấp lên $4$ lần thì tổng bằng $64 \\times 4 = 256$. Phần chênh lệch $356 - 256 = 100$ chính là $2$ lần số thứ nhất. Số thứ nhất: $100 : 2 = 50$; số thứ hai: $64 - 50 = 14$. Hiệu hai số: $50 - 14 = 36$.',
  },
  {
    id: 'h15-05',
    examId: 'hay-bo-5',
    order: 23,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 15 · Câu 5] $4\\text{ hm } 5\\text{ m} + 5\\text{ km } 3\\text{ dm} = \\dots\\text{ dm}$',
    correctAnswer: '54053',
    inputSuffix: 'dm',
    explanation:
      '$4\\text{ hm } 5\\text{ m} = 4050\\text{ dm}$; $5\\text{ km } 3\\text{ dm} = 50\\,003\\text{ dm}$. Tổng: $4050 + 50\\,003 = 54\\,053\\text{ dm}$.',
  },
  {
    id: 'h15-06',
    examId: 'hay-bo-5',
    order: 24,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 15 · Câu 6] $3883\\text{ cm}^2 - 269 \\times 7\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '2000',
    inputSuffix: 'cm²',
    explanation: '$3883 - 269 \\times 7 = 3883 - 1883 = 2000\\text{ cm}^2$.',
  },
  {
    id: 'h15-08',
    examId: 'hay-bo-5',
    order: 25,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 15 · Câu 8] Một khu đất hình chữ nhật có chiều dài gấp đôi chiều rộng. Nếu tăng chiều dài thêm $6\\text{ m}$ thì diện tích tăng thêm $150\\text{ m}^2$. Tính diện tích khu đất đó.',
    correctAnswer: '1250',
    inputSuffix: 'm²',
    explanation:
      'Phần diện tích tăng thêm là hình chữ nhật có một cạnh là $6\\text{ m}$ và cạnh kia bằng chiều rộng cũ. Chiều rộng: $150 : 6 = 25\\text{ m}$; chiều dài: $25 \\times 2 = 50\\text{ m}$. Diện tích khu đất: $25 \\times 50 = 1250\\text{ m}^2$.',
  },
  {
    id: 'h15-09',
    examId: 'hay-bo-5',
    order: 26,
    type: 'fill',
    topic: 'word-problems',
    prompt: '[Cụm 15 · Câu 9] Hiệu hai số là $54$, thương hai số là $7$. Tìm tổng hai số đó.',
    correctAnswer: '72',
    explanation:
      'Số lớn gồm $7$ phần, số bé gồm $1$ phần. Số bé: $54 : (7 - 1) = 9$; số lớn: $9 \\times 7 = 63$. Tổng hai số: $9 + 63 = 72$.',
  },
  {
    id: 'h15-10',
    examId: 'hay-bo-5',
    order: 27,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 15 · Câu 10] Có hai hộp kẹo, biết $\\dfrac{1}{5}$ số kẹo trong hộp thứ nhất bằng $\\dfrac{1}{3}$ số kẹo trong hộp thứ hai. Biết hộp thứ nhất hơn hộp thứ hai $46$ cái. Chọn kết quả đúng về số kẹo của hai hộp:',
    options: [
      'Hộp thứ nhất $115$ cái; hộp thứ hai $69$ cái (tổng $184$ cái)',
      'Hộp thứ nhất $110$ cái; hộp thứ hai $64$ cái (tổng $174$ cái)',
      'Hộp thứ nhất $120$ cái; hộp thứ hai $74$ cái (tổng $194$ cái)',
      'Hộp thứ nhất $92$ cái; hộp thứ hai $46$ cái (tổng $138$ cái)',
    ],
    correctAnswer: 'A',
    explanation:
      'Hộp thứ nhất gồm $5$ phần, hộp thứ hai gồm $3$ phần. Một phần: $46 : (5 - 3) = 23$ (cái). Hộp thứ nhất: $23 \\times 5 = 115$ cái; hộp thứ hai: $23 \\times 3 = 69$ cái; tổng: $184$ cái. (Ghi chú nguồn: Đề gốc thiếu câu hỏi cụ thể.)',
  },

  // ===================== PHẦN 6: CỤM 16 (11 câu) =====================
  {
    id: 'h16-01',
    examId: 'hay-bo-6',
    order: 1,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Cụm 16 · Câu 1] Trong các số $35;\\; 89;\\; 98;\\; 1000;\\; 744;\\; 867;\\; 7536;\\; 84685;\\; 5782;\\; 8405$, tất cả những số chia hết cho $5$ là:',
    options: [
      '$35;\\; 89;\\; 98;\\; 1000;\\; 744;\\; 867$',
      '$1000;\\; 744;\\; 867;\\; 7536;\\; 84685$',
      '$35;\\; 1000;\\; 84685;\\; 8405$',
      '$35;\\; 1000;\\; 84685;\\; 8405;\\; 5782$',
    ],
    correctAnswer: 'C',
    explanation:
      'Số chia hết cho $5$ có chữ số tận cùng là $0$ hoặc $5$, gồm: $35;\\; 1000;\\; 84685;\\; 8405$.',
  },
  {
    id: 'h16-02',
    examId: 'hay-bo-6',
    order: 2,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 16 · Câu 2] Phân số lớn hơn phân số $\\dfrac{4}{5}$ và nhỏ hơn $\\dfrac{5}{6}$ là:',
    options: ['$\\dfrac{51}{60}$', '$\\dfrac{48}{60}$', '$\\dfrac{48}{50}$', '$\\dfrac{49}{60}$'],
    correctAnswer: 'D',
    explanation:
      'Quy đồng mẫu số: $\\dfrac{4}{5} = \\dfrac{48}{60}$ và $\\dfrac{5}{6} = \\dfrac{50}{60}$. Phân số nằm giữa là $\\dfrac{49}{60}$.',
  },
  {
    id: 'h16-03',
    examId: 'hay-bo-6',
    order: 3,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 16 · Câu 3] Dãy phân số nào sau đây chứa ba phân số bằng nhau?',
    options: [
      '$\\dfrac{1}{2};\\; \\dfrac{2}{4};\\; \\dfrac{3}{4}$',
      '$\\dfrac{2}{4};\\; \\dfrac{4}{8};\\; \\dfrac{8}{32}$',
      '$\\dfrac{3}{4};\\; \\dfrac{6}{8};\\; \\dfrac{6}{16}$',
      '$\\dfrac{2}{4};\\; \\dfrac{3}{6};\\; \\dfrac{4}{8};\\; \\dfrac{4}{12}$',
    ],
    correctAnswer: 'D',
    explanation:
      'Ta có $\\dfrac{2}{4} = \\dfrac{3}{6} = \\dfrac{4}{8} = \\dfrac{1}{2}$, còn $\\dfrac{4}{12} = \\dfrac{1}{3}$. Vậy dãy $\\dfrac{2}{4};\\; \\dfrac{3}{6};\\; \\dfrac{4}{8};\\; \\dfrac{4}{12}$ chứa đúng ba phân số bằng nhau.',
  },
  {
    id: 'h16-04',
    examId: 'hay-bo-6',
    order: 4,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 16 · Câu 4] Mẹ hơn con $30$ tuổi. Nếu cộng thêm vào tuổi mẹ số tuổi của con thì được một số bằng $\\dfrac{5}{4}$ số tuổi mẹ. Tính tuổi mẹ và con.',
    options: [
      'Mẹ $40$ tuổi, con $10$ tuổi',
      'Mẹ $35$ tuổi, con $5$ tuổi',
      'Mẹ $40$ tuổi, con $8$ tuổi',
      'Mẹ $36$ tuổi, con $9$ tuổi',
    ],
    correctAnswer: 'A',
    explanation:
      'Tuổi con bằng $\\dfrac{5}{4} - 1 = \\dfrac{1}{4}$ tuổi mẹ. Mẹ hơn con $4 - 1 = 3$ phần, ứng với $30$ tuổi. Con $10$ tuổi; mẹ $40$ tuổi.',
  },
  {
    id: 'h16-05',
    examId: 'hay-bo-6',
    order: 5,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 16 · Câu 5] $3\\text{ km } 4\\text{ dam} + 2\\text{ hm } 5\\text{ m} = \\dots\\text{ m}$',
    correctAnswer: '3245',
    inputSuffix: 'm',
    explanation: '$3040\\text{ m} + 205\\text{ m} = 3245\\text{ m}$.',
  },
  {
    id: 'h16-06',
    examId: 'hay-bo-6',
    order: 6,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 16 · Câu 6] $473\\text{ dam} + 628\\text{ dam} - 73\\text{ dam} + 72\\text{ dam} = \\dots\\text{ dam}$',
    correctAnswer: '1100',
    inputSuffix: 'dam',
    explanation: '$(473 - 73) + (628 + 72) = 400 + 700 = 1100\\text{ dam}$.',
  },
  {
    id: 'h16-07',
    examId: 'hay-bo-6',
    order: 7,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 16 · Câu 7] Tìm số bị chia trong phép chia có số chia là $12$, thương là $33$, biết số dư là số dư lớn nhất có thể có trong phép chia đó.',
    correctAnswer: '407',
    explanation: 'Số dư lớn nhất là $12 - 1 = 11$. Số bị chia là: $12 \\times 33 + 11 = 407$.',
  },
  {
    id: 'h16-08',
    examId: 'hay-bo-6',
    order: 8,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 16 · Câu 8] Một cái ao hình chữ nhật diện tích là $240\\text{ m}^2$. Người ta mở rộng theo chiều dài thêm $\\dfrac{1}{4}$ số đo độ dài và giữ nguyên chiều rộng. Tính diện tích ao sau khi mở rộng.',
    correctAnswer: '300',
    inputSuffix: 'm²',
    explanation:
      'Chiều dài mới bằng $1 + \\dfrac{1}{4} = \\dfrac{5}{4}$ chiều dài cũ. Diện tích mới: $240 \\times \\dfrac{5}{4} = 300\\text{ m}^2$.',
  },
  {
    id: 'h16-09',
    examId: 'hay-bo-6',
    order: 9,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 16 · Câu 9] Cho một hình chữ nhật có diện tích $24\\text{ cm}^2$. Tăng chiều rộng thêm $\\dfrac{2}{3}$ số đo độ dài của nó và giữ nguyên chiều dài thì được một hình chữ nhật mới. Tính diện tích hình chữ nhật sau khi mở rộng.',
    correctAnswer: '40',
    inputSuffix: 'cm²',
    explanation: '$24 \\times \\left(1 + \\dfrac{2}{3}\\right) = 24 \\times \\dfrac{5}{3} = 40\\text{ cm}^2$.',
  },
  {
    id: 'h16-10',
    examId: 'hay-bo-6',
    order: 10,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 16 · Câu 10] Có bao nhiêu số chẵn có $3$ chữ số chia hết cho $5$?',
    correctAnswer: '90',
    inputSuffix: 'số',
    explanation:
      'Các số thỏa mãn là $100;\\; 110;\\; \\dots;\\; 990$. Số lượng: $(990 - 100) : 10 + 1 = 90$ (số).',
  },
  {
    id: 'h16-11',
    examId: 'hay-bo-6',
    order: 11,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 16 · Câu 11] Một khu đất hình chữ nhật có chiều dài gấp đôi chiều rộng. Nếu tăng chiều dài thêm $6\\text{ m}$ thì diện tích tăng thêm $150\\text{ m}^2$. Tính diện tích khu đất đó.',
    correctAnswer: '1250',
    inputSuffix: 'm²',
    explanation:
      'Chiều rộng: $150 : 6 = 25\\text{ m}$. Chiều dài: $25 \\times 2 = 50\\text{ m}$. Diện tích: $50 \\times 25 = 1250\\text{ m}^2$.',
  },

  // ===================== PHẦN 6: CỤM 17 (10 câu) =====================
  {
    id: 'h17-01',
    examId: 'hay-bo-6',
    order: 12,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 17 · Câu 1] $205 - 72 - 18 - 15 =$',
    correctAnswer: '100',
    explanation: '$205 - (72 + 18 + 15) = 205 - 105 = 100$.',
  },
  {
    id: 'h17-02',
    examId: 'hay-bo-6',
    order: 13,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 17 · Câu 2] $444 \\times 31 + 69 \\times 444 =$',
    correctAnswer: '44400',
    explanation: '$444 \\times (31 + 69) = 44\\,400$.',
  },
  {
    id: 'h17-03',
    examId: 'hay-bo-6',
    order: 14,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 17 · Câu 3] Tìm số bị chia nhỏ nhất trong phép chia có thương bằng $123$ và số chia bằng $6$.',
    correctAnswer: '738',
    explanation:
      'Số bị chia nhỏ nhất khi số dư bằng $0$. Số bị chia là: $123 \\times 6 = 738$.',
  },
  {
    id: 'h17-04',
    examId: 'hay-bo-6',
    order: 15,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 17 · Câu 4] Hình chữ nhật có chu vi $1\\text{ m}$, chiều dài $\\dfrac{3}{10}\\text{ m}$ thì chiều rộng là $\\dots\\text{ dm}$.',
    correctAnswer: '2',
    inputSuffix: 'dm',
    explanation:
      'Đổi $1\\text{ m} = 10\\text{ dm}$; $\\dfrac{3}{10}\\text{ m} = 3\\text{ dm}$. Nửa chu vi: $10 : 2 = 5\\text{ dm}$. Chiều rộng: $5 - 3 = 2\\text{ dm}$.',
  },
  {
    id: 'h17-05',
    examId: 'hay-bo-6',
    order: 16,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 17 · Câu 5] $5$ giờ $20$ phút $- 4$ giờ $55$ phút $= \\dots$ phút',
    correctAnswer: '25',
    inputSuffix: 'phút',
    explanation:
      '$5$ giờ $20$ phút $= 320$ phút; $4$ giờ $55$ phút $= 295$ phút. Hiệu: $320 - 295 = 25$ (phút).',
  },
  {
    id: 'h17-06',
    examId: 'hay-bo-6',
    order: 17,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 17 · Câu 6] $6\\text{ km } 4\\text{ dam} + 5\\text{ hm } 3\\text{ m} = \\dots\\text{ m}$',
    correctAnswer: '6543',
    inputSuffix: 'm',
    explanation:
      '$6\\text{ km } 4\\text{ dam} = 6040\\text{ m}$; $5\\text{ hm } 3\\text{ m} = 503\\text{ m}$. Tổng: $6040 + 503 = 6543\\text{ m}$.',
  },
  {
    id: 'h17-07',
    examId: 'hay-bo-6',
    order: 18,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 17 · Câu 7] $4\\text{ dm}^2 + 2\\text{ mm}^2 = \\dots\\text{ mm}^2$',
    correctAnswer: '40002',
    inputSuffix: 'mm²',
    explanation:
      'Vì $1\\text{ dm}^2 = 10\\,000\\text{ mm}^2$ nên $4 \\times 10\\,000 + 2 = 40\\,002\\text{ mm}^2$.',
  },
  {
    id: 'h17-08',
    examId: 'hay-bo-6',
    order: 19,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 17 · Câu 8] Cho phân số $\\dfrac{19}{31}$. Hãy tìm một số tự nhiên sao cho khi lấy tử số và mẫu số của phân số đã cho cộng với số đó thì được phân số mới có giá trị bằng $\\dfrac{2}{3}$.',
    correctAnswer: '5',
    explanation:
      'Khi cùng cộng tử số và mẫu số với cùng một số thì hiệu mẫu số và tử số không đổi: $31 - 19 = 12$. Phân số mới bằng $\\dfrac{2}{3}$ có hiệu $1$ phần $= 12$. Tử số mới: $2 \\times 12 = 24$. Số cần cộng: $24 - 19 = 5$.',
  },
  {
    id: 'h17-09',
    examId: 'hay-bo-6',
    order: 20,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 17 · Câu 9] Hiện nay bà hơn mẹ $24$ tuổi. Biết $\\dfrac{1}{3}$ tuổi mẹ bằng $\\dfrac{1}{5}$ tuổi bà. Tính tổng số tuổi bà và mẹ.',
    correctAnswer: '96',
    inputSuffix: 'tuổi',
    explanation:
      'Tuổi mẹ $3$ phần, tuổi bà $5$ phần. Một phần: $24 : (5 - 3) = 12$ (tuổi). Tổng số tuổi bà và mẹ: $12 \\times (3 + 5) = 96$ (tuổi).',
  },
  {
    id: 'h17-10',
    examId: 'hay-bo-6',
    order: 21,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 17 · Câu 10] Một hình chữ nhật có chu vi gấp $6$ lần chiều rộng. Chiều dài hơn chiều rộng $25\\text{ cm}$. Chọn bộ thông số đúng của hình chữ nhật đó:',
    options: [
      'Rộng $25\\text{ cm}$; dài $50\\text{ cm}$; diện tích $1250\\text{ cm}^2$',
      'Rộng $20\\text{ cm}$; dài $45\\text{ cm}$; diện tích $900\\text{ cm}^2$',
      'Rộng $25\\text{ cm}$; dài $75\\text{ cm}$; diện tích $1875\\text{ cm}^2$',
      'Rộng $15\\text{ cm}$; dài $40\\text{ cm}$; diện tích $600\\text{ cm}^2$',
    ],
    correctAnswer: 'A',
    explanation:
      'Nửa chu vi gấp $3$ lần chiều rộng nên chiều dài gấp $2$ lần chiều rộng. Rộng $25\\text{ cm}$, dài $50\\text{ cm}$. Chu vi: $150\\text{ cm}$; diện tích: $1250\\text{ cm}^2$. (Ghi chú nguồn: Đề gốc thiếu câu hỏi cụ thể.)',
  },

  // ===================== PHẦN 6: CỤM 18 (9 câu: 1–3, 5–10) =====================
  {
    id: 'h18-01',
    examId: 'hay-bo-6',
    order: 22,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Cụm 18 · Câu 1] Biết $y$ là số chia hết cho $9$ và $400 < y < 414$. Số tự nhiên $y$ thỏa mãn các điều kiện trên là:',
    options: ['$405$', '$406$', '$407$', '$408$'],
    correctAnswer: 'A',
    explanation:
      'Các bội của $9$ gần đó là $396;\\; 405;\\; 414$. Chỉ có $405$ thỏa mãn $400 < y < 414$.',
  },
  {
    id: 'h18-02',
    examId: 'hay-bo-6',
    order: 23,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Cụm 18 · Câu 2] Trong các số $35;\\; 89;\\; 98;\\; 1000;\\; 744;\\; 867;\\; 7536;\\; 84685;\\; 5782;\\; 8401$, tất cả những số chia hết cho $2$ là:',
    options: [
      '$98;\\; 1000;\\; 7536;\\; 5782$',
      '$35;\\; 89;\\; 98;\\; 1000;\\; 744;\\; 867$',
      '$744;\\; 867;\\; 7536;\\; 84685;\\; 5782$',
      '$98;\\; 1000;\\; 744;\\; 7536;\\; 5782$',
    ],
    correctAnswer: 'D',
    explanation:
      'Các số chia hết cho $2$ là các số chẵn tận cùng bằng $0;\\; 2;\\; 4;\\; 6;\\; 8$, gồm: $98;\\; 1000;\\; 744;\\; 7536;\\; 5782$.',
  },
  {
    id: 'h18-03',
    examId: 'hay-bo-6',
    order: 24,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 18 · Câu 3] Một hình chữ nhật có chu vi bằng $\\dfrac{4}{5}\\text{ m}$ và chiều rộng bằng $\\dfrac{4}{5}$ chiều dài. Diện tích hình chữ nhật đó là (tính theo $\\text{m}^2$):',
    options: ['$\\dfrac{16}{25}$', '$\\dfrac{25}{405}$', '$\\dfrac{16}{405}$', '$\\dfrac{16}{225}$'],
    correctAnswer: 'C',
    explanation:
      'Nửa chu vi: $\\dfrac{4}{5} : 2 = \\dfrac{2}{5}\\text{ m}$. Chiều dài: $\\dfrac{2}{5} : 9 \\times 5 = \\dfrac{2}{9}\\text{ m}$; chiều rộng: $\\dfrac{8}{45}\\text{ m}$. Diện tích: $\\dfrac{2}{9} \\times \\dfrac{8}{45} = \\dfrac{16}{405}\\text{ m}^2$.',
  },
  {
    id: 'h18-05',
    examId: 'hay-bo-6',
    order: 25,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 18 · Câu 5] Hình chữ nhật có chiều dài $\\dfrac{18}{7}\\text{ dm}$, chiều rộng $\\dfrac{7}{6}\\text{ dm}$. Diện tích hình chữ nhật là:',
    correctAnswer: '3',
    inputSuffix: 'dm²',
    explanation: '$\\dfrac{18}{7} \\times \\dfrac{7}{6} = 3\\text{ dm}^2$.',
  },
  {
    id: 'h18-06',
    examId: 'hay-bo-6',
    order: 26,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 18 · Câu 6] $\\dfrac{3}{4}$ của $1$ phút là $\\dots$ giây',
    correctAnswer: '45',
    inputSuffix: 'giây',
    explanation: '$60 \\times \\dfrac{3}{4} = 45$ (giây).',
  },
  {
    id: 'h18-07',
    examId: 'hay-bo-6',
    order: 27,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 18 · Câu 7] Để $\\overline{345m}$ là số lớn nhất có $4$ chữ số chia hết cho cả $2$ và $3$ thì $m$ là:',
    correctAnswer: '6',
    inputPrefix: 'm =',
    explanation:
      'Số $\\overline{345m}$ phải chẵn nên $m \\in \\{0; 2; 4; 6; 8\\}$. Tổng chữ số $3 + 4 + 5 + m = 12 + m$ chia hết cho $3$ khi $m = 0$ hoặc $m = 6$. Chọn $m$ lớn nhất là $6$.',
  },
  {
    id: 'h18-08',
    examId: 'hay-bo-6',
    order: 28,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 18 · Câu 8] Hai vòi nước cùng chảy vào bể không có nước. Vòi thứ nhất mỗi giờ được $\\dfrac{1}{5}$ bể. Vòi thứ hai mỗi giờ chảy được $\\dfrac{2}{7}$ bể. Sau $1$ giờ người ta đóng vòi thứ hai lại. Tính lượng nước vòi $1$ cần tiếp tục chảy để bể đầy biết rằng bể đó chứa được $140$ lít nước.',
    correctAnswer: '72',
    inputSuffix: 'lít',
    explanation:
      'Hai vòi chảy trong một giờ được: $\\dfrac{1}{5} + \\dfrac{2}{7} = \\dfrac{17}{35}$ (bể). Lượng nước còn thiếu: $140 \\times \\left(1 - \\dfrac{17}{35}\\right) = 140 \\times \\dfrac{18}{35} = 72$ (lít).',
  },
  {
    id: 'h18-09',
    examId: 'hay-bo-6',
    order: 29,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 18 · Câu 9] Tìm một số có $3$ chữ số biết rằng nếu xóa chữ số $0$ ở bên phải số đó ta được một số mới kém số đã cho $504$ đơn vị.',
    correctAnswer: '560',
    explanation:
      'Số mới bằng $\\dfrac{1}{10}$ số cũ nên hiệu bằng $9$ lần số mới. Số mới: $504 : 9 = 56$. Số cũ: $56 \\times 10 = 560$.',
  },
  {
    id: 'h18-10',
    examId: 'hay-bo-6',
    order: 30,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 18 · Câu 10] Anh Việt có một mảnh đất rừng hình chữ nhật diện tích là $200\\text{ m}^2$. Nay anh khai hoang mở rộng theo cả chiều dài và chiều rộng mỗi chiều $\\dfrac{1}{2}$ số đo độ dài của nó thì được mảnh đất là hình chữ nhật. Vậy mảnh đất mới của anh Việt sẽ $\\dots$',
    correctAnswer: '450',
    inputPrefix: 'Diện tích mới:',
    inputSuffix: 'm²',
    explanation:
      'Mỗi kích thước tăng lên thành $\\dfrac{3}{2}$ ban đầu. Diện tích mới: $200 \\times \\dfrac{3}{2} \\times \\dfrac{3}{2} = 450\\text{ m}^2$. (Ghi chú nguồn: Đề gốc bỏ dở câu hỏi; tính diện tích mảnh đất mới.)',
  },

  // ===================== PHẦN 7: CỤM 19 (10 câu: 1–4, 6, 5, 7–10) =====================
  {
    id: 'h19-01',
    examId: 'hay-bo-7',
    order: 1,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 19 · Câu 1] Một người phải đi một quãng đường dài $280\\text{ km}$ trong $3$ ngày. Ngày thứ nhất người đó đi được $\\dfrac{1}{4}$ quãng đường, ngày thứ hai người đó đi được $\\dfrac{2}{5}$ quãng đường còn lại. Quãng đường đi được trong từng ngày là:',
    options: [
      'Ngày 1: $70\\text{ km}$; ngày 2: $84\\text{ km}$; ngày 3: $126\\text{ km}$',
      'Ngày 1: $70\\text{ km}$; ngày 2: $112\\text{ km}$; ngày 3: $98\\text{ km}$',
      'Ngày 1: $60\\text{ km}$; ngày 2: $88\\text{ km}$; ngày 3: $132\\text{ km}$',
      'Ngày 1: $70\\text{ km}$; ngày 2: $80\\text{ km}$; ngày 3: $130\\text{ km}$',
    ],
    correctAnswer: 'A',
    explanation:
      'Ngày thứ nhất: $280 : 4 = 70\\text{ km}$. Quãng đường còn lại: $280 - 70 = 210\\text{ km}$. Ngày thứ hai: $210 \\times \\dfrac{2}{5} = 84\\text{ km}$. Ngày thứ ba: $210 - 84 = 126\\text{ km}$. (Ghi chú nguồn: Đề gốc thiếu câu hỏi; tính quãng đường từng ngày.)',
  },
  {
    id: 'h19-02',
    examId: 'hay-bo-7',
    order: 2,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 19 · Câu 2] $8\\text{ tấn } 6\\text{ yến} = \\dots\\text{ kg}$',
    correctAnswer: '8060',
    inputSuffix: 'kg',
    explanation: '$8\\text{ tấn} = 8000\\text{ kg}$; $6\\text{ yến} = 60\\text{ kg}$. Tổng: $8060\\text{ kg}$.',
  },
  {
    id: 'h19-03',
    examId: 'hay-bo-7',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 19 · Câu 3] $8 \\times 4 \\times 125 =$',
    correctAnswer: '4000',
    explanation: '$(8 \\times 125) \\times 4 = 1000 \\times 4 = 4000$.',
  },
  {
    id: 'h19-04',
    examId: 'hay-bo-7',
    order: 4,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 19 · Câu 4] $3\\text{ yến } 6\\text{ hg} + 44\\text{ g} = \\dots\\text{ g}$',
    correctAnswer: '30644',
    inputSuffix: 'g',
    explanation: '$30\\,000 + 600 + 44 = 30\\,644\\text{ g}$.',
  },
  {
    id: 'h19-06',
    examId: 'hay-bo-7',
    order: 5,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 19 · Câu 6] $3883\\text{ cm}^2 - 269 \\times 7\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '2000',
    inputSuffix: 'cm²',
    explanation: '$3883 - 269 \\times 7 = 3883 - 1883 = 2000\\text{ cm}^2$.',
  },
  {
    id: 'h19-05',
    examId: 'hay-bo-7',
    order: 6,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Cụm 19 · Câu 5] Có tất cả $24$ quả $3$ loại: táo, cam và đào. Số cam bằng $\\dfrac{1}{2}$ số táo. Số đào gấp $3$ lần số cam. Số quả mỗi loại là:',
    options: [
      '$4$ cam; $8$ táo; $12$ đào',
      '$6$ cam; $12$ táo; $6$ đào',
      '$3$ cam; $6$ táo; $15$ đào',
      '$4$ cam; $12$ táo; $8$ đào',
    ],
    correctAnswer: 'A',
    explanation:
      'Cam $1$ phần, táo $2$ phần, đào $3$ phần. Giá trị một phần: $24 : (1 + 2 + 3) = 4$ (quả). Vậy có $4$ cam, $8$ táo và $12$ đào. (Ghi chú nguồn: Đề gốc thiếu câu hỏi cụ thể.)',
  },
  {
    id: 'h19-07',
    examId: 'hay-bo-7',
    order: 7,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 19 · Câu 7] Nếu $\\dfrac{3}{4}$ của $k$ phút là $45$ giây thì $k$ là:',
    correctAnswer: '1',
    inputPrefix: 'k =',
    explanation: '$45 : 3 \\times 4 = 60$ giây $= 1$ phút. Vậy $k = 1$.',
  },
  {
    id: 'h19-08',
    examId: 'hay-bo-7',
    order: 8,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 19 · Câu 8] Có bao nhiêu số lẻ có $3$ chữ số đều chia hết cho $9$?',
    correctAnswer: '50',
    inputSuffix: 'số',
    explanation:
      'Các bội lẻ của $9$ có ba chữ số là $117;\\; 135;\\; \\dots;\\; 999$. Số lượng: $(999 - 117) : 18 + 1 = 50$ (số).',
  },
  {
    id: 'h19-09',
    examId: 'hay-bo-7',
    order: 9,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 19 · Câu 9] Hồng có $20$ cái nhãn vở. Hoa có số nhãn vở bằng $\\dfrac{1}{2}$ số nhãn vở của Hồng. Huệ có số nhãn vở nhiều hơn mức trung bình của ba bạn là $6$ nhãn vở. Tính số nhãn vở của Huệ.',
    correctAnswer: '24',
    inputSuffix: 'nhãn vở',
    explanation:
      'Hoa có $20 : 2 = 10$ nhãn vở. Nếu bớt $6$ nhãn của Huệ thì phần còn lại của Huệ đúng bằng mức trung bình cộng ban đầu; khi đó tổng của Hồng và Hoa cộng thêm $6$ chính bằng $2$ lần mức trung bình cộng: $20 + 10 + 6 = 36$. Mức trung bình cộng là $36 : 2 = 18$. Huệ có: $18 + 6 = 24$ (nhãn vở).',
  },
  {
    id: 'h19-10',
    examId: 'hay-bo-7',
    order: 10,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 19 · Câu 10] Một vườn trường hình chữ nhật có chiều dài gấp đôi chiều rộng. Nếu tăng chiều dài $3\\text{ m}$ và giữ nguyên chiều rộng thì diện tích vườn trường tăng thêm $60\\text{ m}^2$. Tính diện tích vườn trường.',
    correctAnswer: '800',
    inputSuffix: 'm²',
    explanation:
      'Chiều rộng: $60 : 3 = 20\\text{ m}$. Chiều dài: $20 \\times 2 = 40\\text{ m}$. Diện tích vườn trường: $20 \\times 40 = 800\\text{ m}^2$.',
  },

  // ===================== PHẦN 7: CỤM 20 (10 câu) =====================
  {
    id: 'h20-01',
    examId: 'hay-bo-7',
    order: 11,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 20 · Câu 1] Một hình chữ nhật có diện tích $5\\text{ m}^2$, chiều rộng $\\dfrac{3}{2}\\text{ m}$. Chu vi hình chữ nhật là (tính theo $\\text{m}$):',
    options: ['$\\dfrac{3}{10}\\text{ m}^2$', '$\\dfrac{15}{2}$', '$\\dfrac{29}{6}$', '$\\dfrac{29}{3}$'],
    correctAnswer: 'D',
    explanation:
      'Chiều dài: $5 : \\dfrac{3}{2} = \\dfrac{10}{3}\\text{ m}$. Chu vi: $\\left(\\dfrac{10}{3} + \\dfrac{3}{2}\\right) \\times 2 = \\dfrac{29}{3}\\text{ m}$.',
  },
  {
    id: 'h20-02',
    examId: 'hay-bo-7',
    order: 12,
    type: 'mcq',
    topic: 'average',
    prompt:
      '[Cụm 20 · Câu 2] Cho hai số, biết số lớn là $1516$ và số này lớn hơn trung bình cộng của hai số là $173$. Số bé là:',
    options: ['$1343$', '$1689$', '$1170$', '$3032$'],
    correctAnswer: 'C',
    explanation:
      'Số lớn hơn trung bình cộng $173$ thì số bé kém trung bình cộng $173$. Số bé là: $1516 - 173 \\times 2 = 1170$.',
  },
  {
    id: 'h20-03',
    examId: 'hay-bo-7',
    order: 13,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 20 · Câu 3] Một hình chữ nhật có chiều dài $12\\text{ cm}$, chiều rộng $8\\text{ cm}$. Tính diện tích hình vuông có chu vi bằng chu vi hình chữ nhật trên:',
    options: ['$96\\text{ cm}^2$', '$40\\text{ cm}^2$', '$100\\text{ cm}^2$', '$40\\text{ cm}^2$'],
    correctAnswer: 'C',
    explanation:
      'Chu vi hình chữ nhật: $(12 + 8) \\times 2 = 40\\text{ cm}$. Cạnh hình vuông: $40 : 4 = 10\\text{ cm}$. Diện tích hình vuông: $10 \\times 10 = 100\\text{ cm}^2$.',
  },
  {
    id: 'h20-04',
    examId: 'hay-bo-7',
    order: 14,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 20 · Câu 4] Giá trị của biểu thức $\\dfrac{1}{2} + \\dfrac{1}{4} \\times 3$ là:',
    correctAnswer: '5/4',
    inputPrefix: 'Phân số (a/b):',
    explanation:
      'Thực hiện nhân trước, cộng sau: $\\dfrac{1}{2} + \\dfrac{1}{4} \\times 3 = \\dfrac{2}{4} + \\dfrac{3}{4} = \\dfrac{5}{4}$.',
  },
  {
    id: 'h20-05',
    examId: 'hay-bo-7',
    order: 15,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 20 · Câu 5] $37\\text{ cm}^2 + 82\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '119',
    inputSuffix: 'cm²',
    explanation: '$37 + 82 = 119\\text{ cm}^2$.',
  },
  {
    id: 'h20-06',
    examId: 'hay-bo-7',
    order: 16,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 20 · Câu 6] Tìm $y$ biết: $28 + y \\times 3 + 325 = 325 + 28 + 27 \\times 3$',
    correctAnswer: '27',
    inputPrefix: 'y =',
    explanation: 'Bỏ hai số hạng chung ở hai vế được $y \\times 3 = 27 \\times 3$, suy ra $y = 27$.',
  },
  {
    id: 'h20-07',
    examId: 'hay-bo-7',
    order: 17,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 20 · Câu 7] Một hình bình hành có chiều cao là $24\\text{ m}$, độ dài đáy gấp $3$ lần chiều cao. Diện tích hình bình hành là:',
    correctAnswer: '1728',
    inputSuffix: 'm²',
    explanation: 'Độ dài đáy: $24 \\times 3 = 72\\text{ m}$. Diện tích: $72 \\times 24 = 1728\\text{ m}^2$.',
  },
  {
    id: 'h20-08',
    examId: 'hay-bo-7',
    order: 18,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 20 · Câu 8] Cho phân số $\\dfrac{161}{104}$. Hãy tìm một số tự nhiên sao cho khi lấy tử số của phân số đã cho trừ đi số đó và giữ nguyên mẫu số thì được phân số mới có giá trị bằng $\\dfrac{19}{13}$.',
    correctAnswer: '9',
    explanation: '$\\dfrac{19}{13} = \\dfrac{152}{104}$. Số cần trừ là: $161 - 152 = 9$.',
  },
  {
    id: 'h20-09',
    examId: 'hay-bo-7',
    order: 19,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 20 · Câu 9] Cho một hình chữ nhật có diện tích $24\\text{ cm}^2$. Tăng chiều rộng thêm $\\dfrac{2}{3}$ số đo độ dài của nó và giữ nguyên chiều dài thì được một hình chữ nhật mới. Tính diện tích hình chữ nhật sau khi mở rộng.',
    correctAnswer: '40',
    inputSuffix: 'cm²',
    explanation: '$24 \\times \\left(1 + \\dfrac{2}{3}\\right) = 40\\text{ cm}^2$.',
  },
  {
    id: 'h20-10',
    examId: 'hay-bo-7',
    order: 20,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[Cụm 20 · Câu 10] Từ $8$ giờ sáng đến $5$ giờ chiều cùng ngày kim giờ và kim phút gặp nhau mấy lần?',
    correctAnswer: '8',
    inputSuffix: 'lần',
    explanation:
      'Hai kim gặp nhau mỗi $\\dfrac{720}{11}$ phút kể từ $0$ giờ. Trong khoảng phút $480$ đến $1020$, có các lần thứ $8$ đến thứ $15$. Vậy có $8$ lần.',
  },

  // ===================== PHẦN 7: CỤM 21 (8 câu: 1–4, 6–9) =====================
  {
    id: 'h21-01',
    examId: 'hay-bo-7',
    order: 21,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 21 · Câu 1] Cho dãy số tự nhiên cách đều: $1;\\; 2;\\; 3;\\; 4;\\; 5;\\; \\dots;\\; 100;\\; 101$. Có bao nhiêu số chẵn?',
    correctAnswer: '50',
    inputSuffix: 'số',
    explanation: 'Các số chẵn trong dãy là $2;\\; 4;\\; \\dots;\\; 100$. Số lượng là: $100 : 2 = 50$ (số).',
  },
  {
    id: 'h21-02',
    examId: 'hay-bo-7',
    order: 22,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 21 · Câu 2] Tìm một số biết rằng số đó chia cho $35$ được thương là $16$ và số dư là $32$.',
    correctAnswer: '592',
    explanation: 'Số bị chia $= 35 \\times 16 + 32 = 592$.',
  },
  {
    id: 'h21-03',
    examId: 'hay-bo-7',
    order: 23,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 21 · Câu 3] Một thùng đựng $54$ cái bánh, mỗi cái bánh nặng $\\dfrac{2}{9}\\text{ kg}$. Hỏi thùng bánh đó nặng bao nhiêu ki-lô-gam? (Không tính vỏ thùng)',
    correctAnswer: '12',
    inputSuffix: 'kg',
    explanation:
      'Khối lượng bánh là: $54 \\times \\dfrac{2}{9} = 12\\text{ kg}$. (Ghi chú nguồn: Đề không cho khối lượng vỏ thùng nên chỉ tính khối lượng bánh.)',
  },
  {
    id: 'h21-04',
    examId: 'hay-bo-7',
    order: 24,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 21 · Câu 4] Hình chữ nhật có chu vi $\\dfrac{2}{5}\\text{ m}$, chiều rộng $5\\text{ cm}$ thì chiều dài là $\\dots\\text{ cm}$.',
    correctAnswer: '15',
    inputSuffix: 'cm',
    explanation:
      'Đổi $\\dfrac{2}{5}\\text{ m} = 40\\text{ cm}$. Nửa chu vi: $20\\text{ cm}$. Chiều dài: $20 - 5 = 15\\text{ cm}$.',
  },
  {
    id: 'h21-06',
    examId: 'hay-bo-7',
    order: 25,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 21 · Câu 6] Hiện nay tuổi chị gấp đôi tuổi em và tuổi chị bằng $\\dfrac{1}{4}$ tuổi mẹ. Tính tuổi của em biết mẹ hơn chị $24$ tuổi.',
    correctAnswer: '4',
    inputSuffix: 'tuổi',
    explanation:
      'Mẹ gấp $4$ lần tuổi chị, nên mẹ hơn chị $3$ phần $= 24$ tuổi. Tuổi chị: $24 : 3 = 8$ (tuổi). Tuổi em: $8 : 2 = 4$ (tuổi).',
  },
  {
    id: 'h21-07',
    examId: 'hay-bo-7',
    order: 26,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 21 · Câu 7] Người ta đóng cọc rào quanh một khu vườn hình vuông có chu vi bằng chu vi hình chữ nhật chiều dài $36\\text{ m}$, chiều rộng bằng một nửa chiều dài. Tính số cọc rào cần đóng biết rằng cọc nọ cách cọc kia $2\\text{ m}$.',
    correctAnswer: '54',
    inputSuffix: 'cọc',
    explanation:
      'Chiều rộng hình chữ nhật: $36 : 2 = 18\\text{ m}$. Chu vi khu vườn: $(36 + 18) \\times 2 = 108\\text{ m}$. Vì rào khép kín nên số cọc là: $108 : 2 = 54$ (cọc).',
  },
  {
    id: 'h21-08',
    examId: 'hay-bo-7',
    order: 27,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 21 · Câu 8] Một hình chữ nhật có chu vi $312\\text{ cm}$. Nếu giảm chiều rộng $12\\text{ cm}$ và giảm chiều dài $24\\text{ cm}$ thì được một hình vuông. Tính diện tích hình chữ nhật.',
    correctAnswer: '6048',
    inputSuffix: 'cm²',
    explanation:
      'Nửa chu vi: $312 : 2 = 156\\text{ cm}$. Chiều dài hơn chiều rộng: $24 - 12 = 12\\text{ cm}$. Chiều dài: $(156 + 12) : 2 = 84\\text{ cm}$; chiều rộng: $72\\text{ cm}$. Diện tích: $84 \\times 72 = 6048\\text{ cm}^2$.',
  },
  {
    id: 'h21-09',
    examId: 'hay-bo-7',
    order: 28,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 21 · Câu 9] Một khu đất hình chữ nhật có chiều rộng bằng $12\\text{ m}$. Người ta mở rộng khu đất đó bằng cách tăng chiều rộng lên $3$ lần thì được khu đất mới có diện tích bằng $648\\text{ m}^2$. Tính chu vi khu đất sau khi mở rộng.',
    correctAnswer: '108',
    inputSuffix: 'm',
    explanation:
      'Chiều rộng mới: $12 \\times 3 = 36\\text{ m}$. Chiều dài: $648 : 36 = 18\\text{ m}$. Chu vi mới: $(36 + 18) \\times 2 = 108\\text{ m}$.',
  },

  // ===================== PHẦN 7: CỤM 22 (10 câu) =====================
  {
    id: 'h22-01',
    examId: 'hay-bo-7',
    order: 29,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 22 · Câu 1] $108 \\times 73 + 108 \\times 27 =$',
    correctAnswer: '10800',
    explanation: '$108 \\times (73 + 27) = 10\\,800$.',
  },
  {
    id: 'h22-02',
    examId: 'hay-bo-7',
    order: 30,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 22 · Câu 2] $512 \\times 21 + 512 \\times 79 =$',
    correctAnswer: '51200',
    explanation: '$512 \\times (21 + 79) = 51\\,200$.',
  },
  {
    id: 'h22-03',
    examId: 'hay-bo-7',
    order: 31,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 22 · Câu 3] Tính diện tích hình bình hành biết độ dài đáy là $90\\text{ dm}$ và chiều cao bằng $\\dfrac{1}{3}$ độ dài đáy?',
    correctAnswer: '2700',
    inputSuffix: 'dm²',
    explanation:
      'Chiều cao là: $90 : 3 = 30\\text{ dm}$. Diện tích hình bình hành: $90 \\times 30 = 2700\\text{ dm}^2$.',
  },
  {
    id: 'h22-04',
    examId: 'hay-bo-7',
    order: 32,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 22 · Câu 4] Trong số "Tám triệu năm trăm nghìn" có $\\dots$ chữ số $0$.',
    correctAnswer: '5',
    inputSuffix: 'chữ số 0',
    explanation: 'Viết số: $8\\,500\\,000$. Số này có $5$ chữ số $0$.',
  },
  {
    id: 'h22-05',
    examId: 'hay-bo-7',
    order: 33,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 22 · Câu 5] Tìm $a$: $583 \\times 29 + 583 \\times a = 58300$',
    correctAnswer: '71',
    inputPrefix: 'a =',
    explanation: '$583 \\times (29 + a) = 58\\,300$ nên $29 + a = 100$. Vậy $a = 71$.',
  },
  {
    id: 'h22-06',
    examId: 'hay-bo-7',
    order: 34,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 22 · Câu 6] $286 \\times 39 - 286 \\times 29 =$',
    correctAnswer: '2860',
    explanation: '$286 \\times (39 - 29) = 286 \\times 10 = 2860$.',
  },
  {
    id: 'h22-07',
    examId: 'hay-bo-7',
    order: 35,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 22 · Câu 7] Tìm $a$: $386 \\times 62 + 386 \\times a = 38600$',
    correctAnswer: '38',
    inputPrefix: 'a =',
    explanation: '$386 \\times (62 + a) = 38\\,600$ nên $62 + a = 100$. Vậy $a = 38$.',
  },
  {
    id: 'h22-08',
    examId: 'hay-bo-7',
    order: 36,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 22 · Câu 8] Hai thùng mì chính chứa tất cả $84\\text{ kg}$. Thùng thứ hai chứa $27\\text{ kg}$. Hỏi phải chuyển bao nhiêu ki-lô-gam từ thùng thứ hai sang thùng thứ nhất để số mì chính ở thùng thứ nhất gấp $3$ lần số mì chính của thùng thứ hai?',
    correctAnswer: '6',
    inputSuffix: 'kg',
    explanation:
      'Sau khi chuyển, tổng không đổi là $84\\text{ kg}$, thùng thứ hai chiếm $1$ phần và thùng thứ nhất chiếm $3$ phần. Thùng thứ hai còn: $84 : (1 + 3) = 21\\text{ kg}$. Số ki-lô-gam phải chuyển: $27 - 21 = 6\\text{ kg}$.',
  },
  {
    id: 'h22-09',
    examId: 'hay-bo-7',
    order: 37,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 22 · Câu 9] Có bao nhiêu số chẵn có $4$ chữ số chia hết cho $5$?',
    correctAnswer: '900',
    inputSuffix: 'số',
    explanation:
      'Các số thỏa mãn là $1000;\\; 1010;\\; \\dots;\\; 9990$. Số lượng: $(9990 - 1000) : 10 + 1 = 900$ (số).',
  },
  {
    id: 'h22-10',
    examId: 'hay-bo-7',
    order: 38,
    type: 'fill',
    topic: 'average',
    prompt: '[Cụm 22 · Câu 10] Tìm trung bình cộng của các số tròn chục có hai chữ số.',
    correctAnswer: '50',
    explanation:
      'Dãy các số tròn chục có hai chữ số là $10;\\; 20;\\; \\dots;\\; 90$. Trung bình cộng là: $(10 + 90) : 2 = 50$.',
  },

  // ===================== PHẦN 8: CỤM 23 (8 câu: 1–3, 5–8, 10) =====================
  {
    id: 'h23-01',
    examId: 'hay-bo-8',
    order: 1,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 1] $512 \\times 21 + 512 \\times 79 =$',
    correctAnswer: '51200',
    explanation: '$512 \\times (21 + 79) = 51\\,200$.',
  },
  {
    id: 'h23-02',
    examId: 'hay-bo-8',
    order: 2,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 2] $587 \\times 54 + 587 \\times 45 + 587 =$',
    correctAnswer: '58700',
    explanation: '$587 \\times (54 + 45 + 1) = 58\\,700$.',
  },
  {
    id: 'h23-03',
    examId: 'hay-bo-8',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 3] $108 \\times 73 + 108 \\times 27 =$',
    correctAnswer: '10800',
    explanation: '$108 \\times (73 + 27) = 10\\,800$.',
  },
  {
    id: 'h23-05',
    examId: 'hay-bo-8',
    order: 4,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 5] $11 \\times 96 - 96 =$',
    correctAnswer: '960',
    explanation: '$96 \\times (11 - 1) = 960$.',
  },
  {
    id: 'h23-06',
    examId: 'hay-bo-8',
    order: 5,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 6] Tìm $a$: $256 \\times a + 256 \\times 71 = 25600$',
    correctAnswer: '29',
    inputPrefix: 'a =',
    explanation: '$256 \\times (a + 71) = 25\\,600$ nên $a + 71 = 100$. Vậy $a = 29$.',
  },
  {
    id: 'h23-07',
    examId: 'hay-bo-8',
    order: 6,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 23 · Câu 7] Tìm $a$: $45 \\times a - 45 \\times 45 = 495$',
    correctAnswer: '56',
    inputPrefix: 'a =',
    explanation: '$45 \\times (a - 45) = 495$ nên $a - 45 = 11$. Vậy $a = 56$.',
  },
  {
    id: 'h23-08',
    examId: 'hay-bo-8',
    order: 7,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 23 · Câu 8] Biết trung bình cộng của $2$ số bằng $3009$ và nếu viết thêm chữ số $5$ vào đằng trước số bé ta được số lớn. Tìm số lớn.',
    correctAnswer: '5509',
    explanation:
      'Tổng hai số: $3009 \\times 2 = 6018$. Số bé có ba chữ số nên số lớn hơn số bé $5000$. Số lớn: $(6018 + 5000) : 2 = 5509$.',
  },
  {
    id: 'h23-10',
    examId: 'hay-bo-8',
    order: 8,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 23 · Câu 10] Túi thứ nhất đựng $18\\text{ kg}$ gạo và gấp $3$ lần số gạo ở túi thứ hai. Hỏi phải chuyển bao nhiêu ki-lô-gam gạo ở túi thứ nhất sang túi thứ hai để số gạo ở hai túi bằng nhau?',
    correctAnswer: '6',
    inputSuffix: 'kg',
    explanation:
      'Túi thứ hai đựng: $18 : 3 = 6\\text{ kg}$. Khi hai túi bằng nhau, mỗi túi có: $(18 + 6) : 2 = 12\\text{ kg}$. Cần chuyển: $18 - 12 = 6\\text{ kg}$.',
  },

  // ===================== PHẦN 8: CỤM 24 (7 câu: 2, 4–9) =====================
  {
    id: 'h24-02',
    examId: 'hay-bo-8',
    order: 9,
    type: 'mcq',
    topic: 'average',
    prompt:
      '[Cụm 24 · Câu 2] Số trung bình cộng của hai số bằng $1000$. Nếu số thứ hai giảm đi $468$ đơn vị thì được số thứ nhất. Hai số đó là:',
    options: [
      'Số thứ hai $1234$; số thứ nhất $756$',
      'Số thứ hai $1234$; số thứ nhất $766$',
      'Số thứ hai $1534$; số thứ nhất $746$',
      'Số thứ hai $2234$; số thứ nhất $676$',
    ],
    correctAnswer: 'B',
    explanation:
      'Tổng hai số: $1000 \\times 2 = 2000$. Hiệu hai số: $468$. Số thứ hai là: $(2000 + 468) : 2 = 1234$. Số thứ nhất là: $2000 - 1234 = 766$.',
  },
  {
    id: 'h24-04',
    examId: 'hay-bo-8',
    order: 10,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Cụm 24 · Câu 4] Để đánh số thứ tự các trang của một quyển sách người ta đã phải dùng tất cả $95$ chữ số. Cuốn sách đó có số trang là:',
    options: ['$49$ trang', '$50$ trang', '$51$ trang', '$52$ trang'],
    correctAnswer: 'D',
    explanation:
      'Trang $1$ đến $9$ dùng $9$ chữ số. Số trang có hai chữ số là: $(95 - 9) : 2 = 43$. Tổng số trang: $9 + 43 = 52$ (trang).',
  },
  {
    id: 'h24-05',
    examId: 'hay-bo-8',
    order: 11,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 24 · Câu 5] Thừa số thứ nhất là $328$. Tìm thừa số thứ hai biết rằng nếu tăng thừa số thứ hai lên $3$ đơn vị thì được tích là $6560$.',
    correctAnswer: '17',
    explanation:
      'Thừa số thứ hai sau khi tăng là: $6560 : 328 = 20$. Thừa số thứ hai ban đầu là: $20 - 3 = 17$.',
  },
  {
    id: 'h24-06',
    examId: 'hay-bo-8',
    order: 12,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 24 · Câu 6] Hình chữ nhật có chu vi $\\dfrac{7}{5}\\text{ m}$, chiều dài $4\\text{ dm}$. Chiều rộng hình chữ nhật là:',
    correctAnswer: '3',
    inputSuffix: 'dm',
    explanation:
      'Đổi $\\dfrac{7}{5}\\text{ m} = 14\\text{ dm}$. Nửa chu vi: $7\\text{ dm}$. Chiều rộng: $7 - 4 = 3\\text{ dm}$.',
  },
  {
    id: 'h24-07',
    examId: 'hay-bo-8',
    order: 13,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 24 · Câu 7] Tìm $y$: $y \\times (26 + 327) = 327 \\times 7 + 26 \\times 7$',
    correctAnswer: '7',
    inputPrefix: 'y =',
    explanation: 'Vế phải bằng $7 \\times (327 + 26)$. Hai tổng trong ngoặc giống nhau nên $y = 7$.',
  },
  {
    id: 'h24-08',
    examId: 'hay-bo-8',
    order: 14,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 24 · Câu 8] Một khu đất hình chữ nhật có chiều dài $25\\text{ m}$. Người ta mở rộng khu đất đó bằng cách tăng chiều rộng lên $4$ lần thì diện tích tăng thêm $600\\text{ m}^2$. Tính chu vi khu đất khi chưa mở rộng.',
    correctAnswer: '66',
    inputSuffix: 'm',
    explanation:
      'Chiều rộng tăng thêm $4 - 1 = 3$ lần chiều rộng cũ, nên diện tích tăng thêm bằng $25 \\times 3$ lần chiều rộng cũ. Chiều rộng cũ: $600 : 25 : 3 = 8\\text{ m}$. Chu vi ban đầu: $(25 + 8) \\times 2 = 66\\text{ m}$.',
  },
  {
    id: 'h24-09',
    examId: 'hay-bo-8',
    order: 15,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 24 · Câu 9] Tổng số tuổi bố và Bình là $39$ tuổi. Nếu bố Bình giảm $4$ tuổi thì lúc đó tuổi Bình bằng $\\dfrac{1}{4}$ tuổi bố. Tính tuổi bố Bình.',
    correctAnswer: '32',
    inputSuffix: 'tuổi',
    explanation:
      'Sau khi bố giảm $4$ tuổi, tổng tuổi còn $39 - 4 = 35$ (tuổi). Khi đó Bình $1$ phần, bố $4$ phần. Tuổi bố sau khi giảm: $35 : 5 \\times 4 = 28$ (tuổi). Tuổi thật của bố: $28 + 4 = 32$ (tuổi).',
  },

  // ===================== PHẦN 8: CỤM 25 (8 câu: 2–5, 7–10) =====================
  {
    id: 'h25-02',
    examId: 'hay-bo-8',
    order: 16,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 25 · Câu 2] Kết quả của biểu thức $\\dfrac{1}{2} + \\dfrac{1}{3} + \\dfrac{1}{4}$ là:',
    options: ['$\\dfrac{3}{9}$', '$\\dfrac{13}{12}$', '$\\dfrac{13}{24}$', '$\\dfrac{12}{13}$'],
    correctAnswer: 'B',
    explanation:
      '$\\dfrac{1}{2} + \\dfrac{1}{3} + \\dfrac{1}{4} = \\dfrac{6}{12} + \\dfrac{4}{12} + \\dfrac{3}{12} = \\dfrac{13}{12}$.',
  },
  {
    id: 'h25-03',
    examId: 'hay-bo-8',
    order: 17,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 25 · Câu 3] Rút gọn phân số $\\dfrac{18}{24}$ ta được phân số tối giản là:',
    options: ['$\\dfrac{9}{12}$', '$\\dfrac{6}{8}$', '$\\dfrac{3}{4}$', '$\\dfrac{2}{3}$'],
    correctAnswer: 'C',
    explanation: 'Chia cả tử số và mẫu số cho $6$: $\\dfrac{18}{24} = \\dfrac{3}{4}$.',
  },
  {
    id: 'h25-04',
    examId: 'hay-bo-8',
    order: 18,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Cụm 25 · Câu 4] Một cơ quan mua $9$ hộp bóng điện, mỗi hộp $12$ bóng. Giá tiền mỗi bóng là $3500$ đồng. Hỏi cơ quan đó phải trả bao nhiêu tiền?',
    options: ['$63\\,000$ đồng', '$354\\,000$ đồng', '$378\\,000$ đồng', '$387\\,000$ đồng'],
    correctAnswer: 'C',
    explanation:
      'Số bóng điện là: $9 \\times 12 = 108$ (bóng). Số tiền phải trả: $108 \\times 3500 = 378\\,000$ (đồng).',
  },
  {
    id: 'h25-05',
    examId: 'hay-bo-8',
    order: 19,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 25 · Câu 5] Lớp học có chiều dài $8\\text{ m}$, chiều rộng bằng $\\dfrac{3}{4}$ chiều dài. Diện tích lớp học là:',
    correctAnswer: '48',
    inputSuffix: 'm²',
    explanation:
      'Chiều rộng: $8 \\times \\dfrac{3}{4} = 6\\text{ m}$. Diện tích lớp học: $8 \\times 6 = 48\\text{ m}^2$.',
  },
  {
    id: 'h25-07',
    examId: 'hay-bo-8',
    order: 20,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 25 · Câu 7] Tìm số có hai chữ số biết rằng số đó có hàng chục gấp $6$ lần hàng đơn vị.',
    correctAnswer: '61',
    explanation:
      'Chữ số hàng đơn vị chỉ có thể là $1$; chữ số hàng chục bằng $6 \\times 1 = 6$. Số cần tìm là $61$.',
  },
  {
    id: 'h25-08',
    examId: 'hay-bo-8',
    order: 21,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 25 · Câu 8] Một khu đất hình chữ nhật có chiều dài $25\\text{ m}$. Người ta mở rộng khu đất đó bằng cách tăng chiều rộng lên $4$ lần thì diện tích tăng thêm $600\\text{ m}^2$. Tính chu vi khu đất khi chưa mở rộng.',
    correctAnswer: '66',
    inputSuffix: 'm',
    explanation:
      'Chiều rộng cũ: $600 : 25 : (4 - 1) = 8\\text{ m}$. Chu vi ban đầu: $(25 + 8) \\times 2 = 66\\text{ m}$.',
  },
  {
    id: 'h25-09',
    examId: 'hay-bo-8',
    order: 22,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 25 · Câu 9] Tuổi của anh bằng $\\dfrac{2}{5}$ tuổi cha, tuổi của em bằng $\\dfrac{1}{2}$ tuổi anh. Tính tuổi em biết rằng hiện nay cha $45$ tuổi.',
    correctAnswer: '9',
    inputSuffix: 'tuổi',
    explanation: 'Tuổi anh: $45 \\times \\dfrac{2}{5} = 18$ (tuổi). Tuổi em: $18 : 2 = 9$ (tuổi).',
  },
  {
    id: 'h25-10',
    examId: 'hay-bo-8',
    order: 23,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Cụm 25 · Câu 10] Tìm số bị chia trong phép chia có thương là $25$, số chia là $24$ và số dư là số dư lớn nhất có thể có của phép chia.',
    correctAnswer: '623',
    explanation: 'Số dư lớn nhất: $24 - 1 = 23$. Số bị chia: $24 \\times 25 + 23 = 623$.',
  },

  // ===================== PHẦN 8: CỤM 26 (10 câu) =====================
  {
    id: 'h26-01',
    examId: 'hay-bo-8',
    order: 24,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 26 · Câu 1] $25 \\times 8 \\times 4 \\times 125 =$',
    correctAnswer: '100000',
    explanation: '$(25 \\times 4) \\times (8 \\times 125) = 100 \\times 1000 = 100\\,000$.',
  },
  {
    id: 'h26-02',
    examId: 'hay-bo-8',
    order: 25,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 26 · Câu 2] $32 \\times 4 + 32 \\times 6 + 18 \\times 18 - 18 \\times 8 =$',
    correctAnswer: '500',
    explanation: '$32 \\times (4 + 6) + 18 \\times (18 - 8) = 320 + 180 = 500$.',
  },
  {
    id: 'h26-03',
    examId: 'hay-bo-8',
    order: 26,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 26 · Câu 3] $444 \\times 31 + 69 \\times 444 =$',
    correctAnswer: '44400',
    explanation: '$444 \\times (31 + 69) = 44\\,400$.',
  },
  {
    id: 'h26-04',
    examId: 'hay-bo-8',
    order: 27,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 26 · Câu 4] $56\\text{ cm}^2 + 4\\text{ dm}^2\\; 3\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '459',
    inputSuffix: 'cm²',
    explanation: '$4\\text{ dm}^2\\; 3\\text{ cm}^2 = 403\\text{ cm}^2$. Tổng: $56 + 403 = 459\\text{ cm}^2$.',
  },
  {
    id: 'h26-05',
    examId: 'hay-bo-8',
    order: 28,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 26 · Câu 5] Hình chữ nhật có chu vi $\\dfrac{8}{5}\\text{ m}$, chiều dài $5\\text{ dm}$. Diện tích hình chữ nhật là:',
    correctAnswer: '15',
    inputSuffix: 'dm²',
    explanation:
      'Đổi $\\dfrac{8}{5}\\text{ m} = 16\\text{ dm}$. Nửa chu vi: $8\\text{ dm}$. Chiều rộng: $8 - 5 = 3\\text{ dm}$. Diện tích: $5 \\times 3 = 15\\text{ dm}^2$.',
  },
  {
    id: 'h26-06',
    examId: 'hay-bo-8',
    order: 29,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 26 · Câu 6] $555 \\times 3 + 555 \\times 8 - 555 =$',
    correctAnswer: '5550',
    explanation: '$555 \\times (3 + 8 - 1) = 5550$.',
  },
  {
    id: 'h26-07',
    examId: 'hay-bo-8',
    order: 30,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 26 · Câu 7] Tính: $\\dfrac{3}{7} \\times \\dfrac{14}{3} + \\dfrac{3}{7} \\times \\dfrac{7}{3} =$',
    correctAnswer: '3',
    explanation: '$\\dfrac{3}{7} \\times \\dfrac{14}{3} + \\dfrac{3}{7} \\times \\dfrac{7}{3} = 2 + 1 = 3$.',
  },
  {
    id: 'h26-08',
    examId: 'hay-bo-8',
    order: 31,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 26 · Câu 8] Một tổ sản xuất $10$ ngày đầu mỗi ngày làm được $129$ sản phẩm. Trong $12$ ngày tiếp theo mỗi ngày làm được hơn trung bình số sản phẩm $10$ ngày đầu là $11$ sản phẩm. Hỏi trung bình mỗi ngày tổ đó sản xuất được bao nhiêu sản phẩm?',
    correctAnswer: '135',
    inputSuffix: 'sản phẩm',
    explanation:
      '$10$ ngày đầu làm được: $129 \\times 10 = 1290$ (sản phẩm). Trong $12$ ngày sau, mỗi ngày làm được: $129 + 11 = 140$ (sản phẩm). Tổng cả $22$ ngày: $1290 + 140 \\times 12 = 2970$ (sản phẩm). Trung bình mỗi ngày: $2970 : 22 = 135$ (sản phẩm).',
  },
  {
    id: 'h26-09',
    examId: 'hay-bo-8',
    order: 32,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 26 · Câu 9] Một khu đất hình chữ nhật có chiều rộng bằng $12\\text{ m}$. Người ta mở rộng khu đất đó bằng cách tăng chiều rộng lên $3$ lần thì được khu đất mới có diện tích bằng $648\\text{ m}^2$. Tính chu vi khu đất sau khi mở rộng.',
    correctAnswer: '108',
    inputSuffix: 'm',
    explanation:
      'Chiều rộng mới: $12 \\times 3 = 36\\text{ m}$. Chiều dài: $648 : 36 = 18\\text{ m}$. Chu vi mới: $(36 + 18) \\times 2 = 108\\text{ m}$.',
  },
  {
    id: 'h26-10',
    examId: 'hay-bo-8',
    order: 33,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 26 · Câu 10] Một hình chữ nhật có chu vi $312\\text{ cm}$. Nếu giảm chiều rộng $12\\text{ cm}$ và giảm chiều dài $24\\text{ cm}$ thì được một hình vuông. Tính diện tích hình chữ nhật.',
    correctAnswer: '6048',
    inputSuffix: 'cm²',
    explanation:
      'Nửa chu vi: $312 : 2 = 156\\text{ cm}$. Hiệu hai chiều: $24 - 12 = 12\\text{ cm}$. Chiều dài: $(156 + 12) : 2 = 84\\text{ cm}$; chiều rộng: $72\\text{ cm}$. Diện tích: $84 \\times 72 = 6048\\text{ cm}^2$.',
  },
];

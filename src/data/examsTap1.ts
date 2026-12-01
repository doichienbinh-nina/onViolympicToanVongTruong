import { ExamSet, Question } from '../types/quiz';

export const TAP1_EXAM_SETS: ExamSet[] = [
  {
    id: 'tap1-bo-1',
    code: 'Tập 1 · Bộ 1',
    title: '95 Bài Violympic Tập 1 — Bộ 1: Lập số, Cấu tạo số & Đếm chữ số (ViO4.01 – ViO4.20)',
    round: 'Tuyển tập 95 bài · Tập 1',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '25 câu chọn lọc từ bài ViO4.01 đến ViO4.20 (tách đủ 6 ý bài 08): cấu tạo số, lập số tự nhiên, đếm số chẵn lẻ, đếm chữ số và mở đầu trung bình cộng.',
  },
  {
    id: 'tap1-bo-2',
    code: 'Tập 1 · Bộ 2',
    title: '95 Bài Violympic Tập 1 — Bộ 2: Trung bình cộng & Tổng – Hiệu (ViO4.21 – ViO4.45)',
    round: 'Tuyển tập 95 bài · Tập 1',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '25 câu từ bài ViO4.21 đến ViO4.45: chuyên sâu bài toán trung bình cộng chuyển động, điểm số, số trang sách, tuổi và tìm hai số.',
  },
  {
    id: 'tap1-bo-3',
    code: 'Tập 1 · Bộ 3',
    title: '95 Bài Violympic Tập 1 — Bộ 3: Trung bình cộng nâng cao & Dãy số (ViO4.46 – ViO4.70)',
    round: 'Tuyển tập 95 bài · Tập 1',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '25 câu từ bài ViO4.46 đến ViO4.70: bài toán ít hơn/nhiều hơn trung bình cộng, đổi đơn vị đo, chia hết cho 3 và 5, dãy chữ HOCTOAN và phép nhân.',
  },
  {
    id: 'tap1-bo-4',
    code: 'Tập 1 · Bộ 4',
    title: '95 Bài Violympic Tập 1 — Bộ 4: Tổng hợp nâng cao (ViO4.71 – ViO4.95)',
    round: 'Tuyển tập 95 bài · Tập 1',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '25 câu từ bài ViO4.71 đến ViO4.95: tìm hai số chẵn/lẻ biết khoảng giữa, tổng dãy liên tiếp, viết nhầm phép cộng, lập số nhỏ nhất và đếm chữ số 1.',
  },
];

export const EXAMS_TAP1_QUESTIONS: Question[] = [
  // ===================== TẬP 1 · BỘ 1 (ViO4.01 – ViO4.20, 25 câu) =====================
  {
    id: 't1-01',
    examId: 'tap1-bo-1',
    order: 1,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.01] Khi viết chữ số $5$ vào bên trái một số có ba chữ số thì số mới hơn số cũ bao nhiêu đơn vị?',
    correctAnswer: '5000',
    inputSuffix: 'đơn vị',
    explanation:
      'Viết chữ số $5$ vào trước một số có ba chữ số tức là thêm $5$ nghìn, còn ba chữ số ban đầu giữ nguyên.\n$5 \\times 1\\,000 = 5\\,000$ (đơn vị).',
  },
  {
    id: 't1-02',
    examId: 'tap1-bo-1',
    order: 2,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.02] Tìm một số có ba chữ số biết rằng tổng các chữ số của số đó bằng $26$ và khi đổi chỗ chữ số hàng trăm và chữ số hàng đơn vị cho nhau thì số đó không đổi.',
    correctAnswer: '989',
    explanation:
      'Đổi chỗ hàng trăm và hàng đơn vị mà số không đổi nên hai chữ số này bằng nhau.\nNếu hai chữ số bằng nhau đó không quá $8$ thì tổng các chữ số không quá $8 + 9 + 8 = 25$, trái với đề bài. Vậy chúng đều bằng $9$.\nChữ số hàng chục là: $26 - 9 - 9 = 8$. Số cần tìm là $989$.',
  },
  {
    id: 't1-03',
    examId: 'tap1-bo-1',
    order: 3,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.03] Khi viết thêm chữ số $2$ vào bên trái của một số có năm chữ số thì số đó tăng thêm bao nhiêu đơn vị?',
    correctAnswer: '200000',
    inputSuffix: 'đơn vị',
    explanation:
      'Viết $2$ vào trước số có năm chữ số tức là thêm $2$ ở hàng trăm nghìn.\n$2 \\times 100\\,000 = 200\\,000$ (đơn vị).',
  },
  {
    id: 't1-04',
    examId: 'tap1-bo-1',
    order: 4,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.04] Dãy số tự nhiên liên tiếp từ $325$ đến $796$ có tất cả bao nhiêu số lẻ?',
    correctAnswer: '236',
    inputSuffix: 'số lẻ',
    explanation:
      'Các số lẻ cần đếm là $325;\\; 327;\\; \\dots;\\; 795$, hai số liền nhau hơn kém $2$ đơn vị.\nSố lượng: $(795 - 325) : 2 + 1 = 236$ (số).',
  },
  {
    id: 't1-05',
    examId: 'tap1-bo-1',
    order: 5,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.05] Tìm số có ba chữ số, biết tổng các chữ số của số đó bằng $26$ và khi đổi chỗ chữ số hàng chục và hàng đơn vị thì số đó không đổi.',
    correctAnswer: '899',
    explanation:
      'Hàng chục và hàng đơn vị phải bằng nhau. Nếu chúng không quá $8$ thì tổng ba chữ số không quá $9 + 8 + 8 = 25$.\nVậy hai chữ số cuối đều là $9$. Chữ số hàng trăm là $26 - 9 - 9 = 8$. Số cần tìm là $899$.',
  },
  {
    id: 't1-06',
    examId: 'tap1-bo-1',
    order: 6,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.06] Khi viết thêm chữ số $3$ vào bên phải số $8723$ thì số này tăng thêm bao nhiêu đơn vị?',
    correctAnswer: '78510',
    inputSuffix: 'đơn vị',
    explanation:
      'Viết thêm $3$ vào bên phải $8723$ được số $87\\,233$.\nSố mới tăng thêm: $87\\,233 - 8\\,723 = 78\\,510$ (đơn vị).',
  },
  {
    id: 't1-07',
    examId: 'tap1-bo-1',
    order: 7,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.07] Dãy số tự nhiên liên tiếp từ $324$ đến $987$ có tất cả bao nhiêu số chẵn?',
    correctAnswer: '332',
    inputSuffix: 'số chẵn',
    explanation:
      'Các số chẵn cần đếm là $324;\\; 326;\\; \\dots;\\; 986$.\nSố lượng: $(986 - 324) : 2 + 1 = 332$ (số).',
  },
  {
    id: 't1-08a',
    examId: 'tap1-bo-1',
    order: 8,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08a] Số bé nhất có năm chữ số là số nào?',
    correctAnswer: '10000',
    explanation: 'Số nhỏ nhất có năm chữ số có hàng chục nghìn là $1$, các hàng còn lại là $0$: $10\\,000$.',
  },
  {
    id: 't1-08b',
    examId: 'tap1-bo-1',
    order: 9,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08b] Số lớn nhất có sáu chữ số là số nào?',
    correctAnswer: '999999',
    explanation: 'Chọn tất cả sáu chữ số đều là $9$: $999\\,999$.',
  },
  {
    id: 't1-08c',
    examId: 'tap1-bo-1',
    order: 10,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08c] Số lớn nhất có sáu chữ số khác nhau là số nào?',
    correctAnswer: '987654',
    explanation: 'Chọn sáu chữ số lớn nhất khác nhau, xếp theo thứ tự giảm dần: $987\\,654$.',
  },
  {
    id: 't1-08d',
    examId: 'tap1-bo-1',
    order: 11,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08d] Số nhỏ nhất có năm chữ số khác nhau là số nào?',
    correctAnswer: '10234',
    explanation: 'Chọn chữ số đầu là $1$, tiếp theo là $0$ rồi $2, 3, 4$: $10\\,234$.',
  },
  {
    id: 't1-08e',
    examId: 'tap1-bo-1',
    order: 12,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08e] Số bé nhất có ba chữ số trong đó có mặt chữ số $3$ là số nào?',
    correctAnswer: '103',
    explanation: 'Chọn hàng trăm là $1$, hàng chục là $0$, hàng đơn vị là $3$: $103$.',
  },
  {
    id: 't1-08f',
    examId: 'tap1-bo-1',
    order: 13,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.08f] Số lớn nhất có bốn chữ số trong đó có mặt chữ số $4$ là số nào?',
    correctAnswer: '9994',
    explanation: 'Để số lớn nhất, chọn ba chữ số đầu là $9$, đặt $4$ ở hàng đơn vị: $9\\,994$.',
  },
  {
    id: 't1-09',
    examId: 'tap1-bo-1',
    order: 14,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.09] Tìm số có hai chữ số biết rằng chữ số hàng chục gấp hai lần chữ số hàng đơn vị và nếu đổi chỗ hai chữ số đó cho nhau thì được số mới nhỏ hơn số ban đầu $27$ đơn vị.',
    correctAnswer: '63',
    explanation:
      'Khi đổi chỗ hai chữ số, hiệu hai số bằng $9$ lần hiệu hai chữ số (vì hàng chục có giá trị gấp $10$ lần hàng đơn vị).\nHiệu hai chữ số: $27 : 9 = 3$. Hàng chục gấp đôi hàng đơn vị nên hàng đơn vị là $3$, hàng chục là $6$.\nSố cần tìm là $63$ (kiểm tra: $63 - 36 = 27$).',
  },
  {
    id: 't1-10',
    examId: 'tap1-bo-1',
    order: 15,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.10] Cho ba chữ số: $3$; $1$ và $8$. Có thể lập được bao nhiêu số có ba chữ số có đủ cả ba chữ số trên?',
    correctAnswer: '6',
    inputSuffix: 'số',
    explanation:
      'Có $3$ cách chọn hàng trăm. Mỗi cách có $2$ cách chọn hàng chục và $1$ cách chọn hàng đơn vị.\n$3 \\times 2 \\times 1 = 6$ (số): $138;\\; 183;\\; 318;\\; 381;\\; 813;\\; 831$.',
  },
  {
    id: 't1-11',
    examId: 'tap1-bo-1',
    order: 16,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.11] Cho dãy các số tự nhiên liên tiếp từ $276$ đến $354$. Hỏi dãy trên có bao nhiêu số có hàng trăm bằng $3$?',
    correctAnswer: '55',
    inputSuffix: 'số',
    explanation: 'Những số có hàng trăm bằng $3$ trong dãy là từ $300$ đến $354$.\n$354 - 300 + 1 = 55$ (số).',
  },
  {
    id: 't1-12',
    examId: 'tap1-bo-1',
    order: 17,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.12] Khi viết tất cả các số tự nhiên chẵn có hai chữ số thì phải viết tất cả bao nhiêu chữ số?',
    correctAnswer: '90',
    inputSuffix: 'chữ số',
    explanation:
      'Các số chẵn có hai chữ số là $10;\\; 12;\\; \\dots;\\; 98$.\nCó $(98 - 10) : 2 + 1 = 45$ số. Mỗi số có $2$ chữ số nên cần $45 \\times 2 = 90$ chữ số.',
  },
  {
    id: 't1-13',
    examId: 'tap1-bo-1',
    order: 18,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.13] Khi viết các số tự nhiên liên tiếp từ $1$ đến $39$ phải viết tất cả bao nhiêu chữ số?',
    correctAnswer: '69',
    inputSuffix: 'chữ số',
    explanation:
      'Từ $1$ đến $9$ có $9$ số, cần $9$ chữ số. Từ $10$ đến $39$ có $39 - 10 + 1 = 30$ số, cần $30 \\times 2 = 60$ chữ số.\nTổng cộng: $9 + 60 = 69$ (chữ số).',
  },
  {
    id: 't1-14',
    examId: 'tap1-bo-1',
    order: 19,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.14] Cho bốn chữ số $1;\\; 5;\\; 8;\\; 9$. Có thể viết được bao nhiêu số có bốn chữ số khác nhau từ các chữ số đó?',
    correctAnswer: '24',
    inputSuffix: 'số',
    explanation:
      'Chọn hàng nghìn có $4$ cách, hàng trăm có $3$ cách, hàng chục có $2$ cách, hàng đơn vị còn $1$ cách.\n$4 \\times 3 \\times 2 \\times 1 = 24$ (số).',
  },
  {
    id: 't1-15',
    examId: 'tap1-bo-1',
    order: 20,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.15] Tìm hiệu của số lẻ bé nhất có bốn chữ số và số chẵn bé nhất có ba chữ số.',
    correctAnswer: '901',
    explanation:
      'Số lẻ bé nhất có bốn chữ số là $1\\,001$. Số chẵn bé nhất có ba chữ số là $100$.\nHiệu: $1\\,001 - 100 = 901$.',
  },
  {
    id: 't1-16',
    examId: 'tap1-bo-1',
    order: 21,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.16] Khi viết các số tự nhiên lẻ liên tiếp từ $1$ đến $71$ thì phải viết tất cả bao nhiêu chữ số?',
    correctAnswer: '67',
    inputSuffix: 'chữ số',
    explanation:
      'Có $5$ số lẻ một chữ số: $1;\\; 3;\\; 5;\\; 7;\\; 9$.\nTừ $11$ đến $71$ có $(71 - 11) : 2 + 1 = 31$ số lẻ hai chữ số.\nSố chữ số cần viết: $5 + 31 \\times 2 = 67$.',
  },
  {
    id: 't1-17',
    examId: 'tap1-bo-1',
    order: 22,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.17] Trung bình cộng của hai số lẻ liên tiếp bằng số chẵn lớn nhất có ba chữ số. Tìm hai số lẻ đó.',
    correctAnswer: '997 và 999',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['997', '999'],
    explanation:
      'Số chẵn lớn nhất có ba chữ số là $998$. Hai số lẻ liên tiếp hơn kém nhau $2$ đơn vị, mỗi số cách trung bình cộng $1$ đơn vị.\nSố bé: $998 - 1 = 997$. Số lớn: $998 + 1 = 999$.',
  },
  {
    id: 't1-18',
    examId: 'tap1-bo-1',
    order: 23,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.18] Lớp 4A có $20$ học sinh giỏi, như vậy lớp 4A có số học sinh giỏi nhiều hơn lớp 4B $1$ bạn và ít hơn lớp 4C $4$ bạn. Hỏi trung bình mỗi lớp có bao nhiêu học sinh giỏi?',
    correctAnswer: '21',
    inputSuffix: 'học sinh giỏi',
    explanation:
      'Lớp 4B có: $20 - 1 = 19$ (học sinh giỏi). Lớp 4C có: $20 + 4 = 24$ (học sinh giỏi).\nTrung bình mỗi lớp có: $(20 + 19 + 24) : 3 = 21$ (học sinh giỏi).',
  },
  {
    id: 't1-19',
    examId: 'tap1-bo-1',
    order: 24,
    type: 'fill',
    topic: 'average',
    prompt: '[ViO4.19] Tính trung bình cộng của các số tự nhiên liên tiếp từ $1$ đến $17$?',
    correctAnswer: '9',
    explanation:
      'Dãy số liên tiếp cách đều; ghép số đầu với số cuối đều có tổng $18$. Trung bình cộng bằng nửa tổng hai đầu dãy.\n$(1 + 17) : 2 = 9$.',
  },
  {
    id: 't1-20',
    examId: 'tap1-bo-1',
    order: 25,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.20] Một đoàn xe chở hai chuyến hàng. Chuyến thứ nhất gồm $5$ xe, mỗi xe chở được $351\\text{ kg}$ hàng. Chuyến thứ hai gồm $4$ xe, mỗi xe chở được $225\\text{ kg}$ hàng. Hỏi trung bình mỗi xe của đoàn xe đó chở được bao nhiêu $\\text{kg}$ hàng?',
    correctAnswer: '295',
    inputSuffix: 'kg',
    explanation:
      'Khối lượng hàng chuyến thứ nhất: $351 \\times 5 = 1\\,755\\text{ (kg)}$. Chuyến thứ hai: $225 \\times 4 = 900\\text{ (kg)}$.\nTổng số xe (lượt xe): $5 + 4 = 9$.\nTrung bình mỗi xe: $(1\\,755 + 900) : 9 = 295\\text{ (kg)}$.',
  },

  // ===================== TẬP 1 · BỘ 2 (ViO4.21 – ViO4.45, 25 câu) =====================
  {
    id: 't1-21',
    examId: 'tap1-bo-2',
    order: 1,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.21] Trí, Mạnh, Tài cùng nhau thu gom giấy vụn. Trí thu gom được $24\\text{ kg}$ giấy vụn, Mạnh thu gom được $20\\text{ kg}$ giấy vụn. Tài thu gom được nhiều hơn Trí $4\\text{ kg}$. Tính số ki-lô-gam giấy vụn trung bình mà mỗi bạn thu gom được?',
    correctAnswer: '24',
    inputSuffix: 'kg',
    explanation:
      'Tài thu gom: $24 + 4 = 28\\text{ (kg)}$.\nTrung bình mỗi bạn: $(24 + 20 + 28) : 3 = 24\\text{ (kg)}$.',
  },
  {
    id: 't1-22',
    examId: 'tap1-bo-2',
    order: 2,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.22] Một đội công nhân chia làm ba tổ tham gia trồng cây. Tổ một gồm $3$ người, mỗi người trồng được $72$ cây. Tổ hai gồm $4$ người, mỗi người trồng được $65$ cây. Tổ ba gồm $3$ người, mỗi người trồng được $68$ cây. Hỏi trung bình mỗi công nhân trồng được bao nhiêu cây?',
    correctAnswer: '68',
    inputSuffix: 'cây',
    explanation:
      'Ba tổ lần lượt trồng: $72 \\times 3 = 216$; $65 \\times 4 = 260$; $68 \\times 3 = 204$ (cây).\nTổng số công nhân: $3 + 4 + 3 = 10$ (người).\nTrung bình: $(216 + 260 + 204) : 10 = 68$ (cây).',
  },
  {
    id: 't1-23',
    examId: 'tap1-bo-2',
    order: 3,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.23] Sau ba bài kiểm tra Toán đầu tiên, Bình tính điểm trung bình thì được $5$ điểm. Hỏi bài kiểm tra Toán tiếp theo, Bình phải được bao nhiêu điểm để trung bình điểm kiểm tra Toán của cả bốn lần là $6$ điểm?',
    correctAnswer: '9',
    inputSuffix: 'điểm',
    explanation:
      'Tổng điểm ba lần đầu: $5 \\times 3 = 15$ (điểm). Tổng điểm cần có sau bốn lần: $6 \\times 4 = 24$ (điểm).\nĐiểm lần thứ tư: $24 - 15 = 9$ (điểm).',
  },
  {
    id: 't1-24',
    examId: 'tap1-bo-2',
    order: 4,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.24] Một ô tô từ thành phố này đến một thành phố khác trong $6$ giờ. $3$ giờ đầu, mỗi giờ ô tô đi được $42\\text{ km}$. Hai giờ sau, mỗi giờ ô tô đi được $38\\text{ km}$. Hỏi giờ thứ sáu ô tô đi được bao nhiêu ki-lô-mét biết rằng trung bình mỗi giờ ô tô đi được $41\\text{ km}$?',
    correctAnswer: '44',
    inputSuffix: 'km',
    explanation:
      'Quãng đường cả $6$ giờ: $41 \\times 6 = 246\\text{ (km)}$.\nBa giờ đầu đi $42 \\times 3 = 126\\text{ km}$; hai giờ sau đi $38 \\times 2 = 76\\text{ km}$.\nGiờ thứ sáu đi: $246 - 126 - 76 = 44\\text{ (km)}$.',
  },
  {
    id: 't1-25',
    examId: 'tap1-bo-2',
    order: 5,
    type: 'fill',
    topic: 'average',
    prompt: '[ViO4.25] Tìm trung bình cộng của các số lẻ có hai chữ số lớn hơn $79$.',
    correctAnswer: '90',
    explanation:
      'Các số cần tìm trung bình là $81;\\; 83;\\; \\dots;\\; 99$. Đây là dãy cách đều.\nTrung bình cộng: $(81 + 99) : 2 = 90$.',
  },
  {
    id: 't1-26',
    examId: 'tap1-bo-2',
    order: 6,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.26] Trung bình cộng của các số có ba chữ số và không nhỏ hơn $500$ là bao nhiêu? (Nhập số thập phân hoặc phân số, ví dụ 749,5 hoặc 1499/2)',
    correctAnswer: '749,5',
    acceptedAnswers: ['749.5', '1499/2'],
    explanation:
      'Các số có ba chữ số không nhỏ hơn $500$ là $500;\\; 501;\\; \\dots;\\; 999$. Trung bình cộng bằng nửa tổng số đầu và số cuối.\n$(500 + 999) : 2 = 1\\,499 : 2 = 749{,}5$ (hay $\\dfrac{1499}{2}$, tức $749$ và một nửa; không làm tròn).',
  },
  {
    id: 't1-27',
    examId: 'tap1-bo-2',
    order: 7,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.27] Can thứ nhất đựng $13$ lít nước, can thứ hai đựng $16$ lít nước. Hỏi can thứ ba đựng bao nhiêu lít nước, biết rằng trung bình mỗi can đựng $17$ lít nước?',
    correctAnswer: '22',
    inputSuffix: 'lít',
    explanation:
      'Tổng số nước của ba can: $17 \\times 3 = 51$ (lít).\nCan thứ ba: $51 - 13 - 16 = 22$ (lít).',
  },
  {
    id: 't1-28',
    examId: 'tap1-bo-2',
    order: 8,
    type: 'fill',
    topic: 'average',
    prompt: '[ViO4.28] Trung bình cộng của ba số là $25$, trung bình cộng của số thứ nhất và số thứ hai là $22$. Tìm số thứ ba.',
    correctAnswer: '31',
    explanation:
      'Tổng ba số: $25 \\times 3 = 75$. Tổng hai số đầu: $22 \\times 2 = 44$.\nSố thứ ba: $75 - 44 = 31$.',
  },
  {
    id: 't1-29',
    examId: 'tap1-bo-2',
    order: 9,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.29] Quãng đường từ A đến B dài $120\\text{ km}$. Một ô tô đi từ A đến B mất $3$ giờ, sau đó lại đi từ B về A mất $2$ giờ. Hỏi trung bình cả đi và về mỗi giờ ô tô đi được bao nhiêu ki-lô-mét?',
    correctAnswer: '48',
    inputSuffix: 'km',
    explanation:
      'Quãng đường cả đi lẫn về: $120 \\times 2 = 240\\text{ (km)}$.\nTổng thời gian: $3 + 2 = 5$ (giờ). Trung bình mỗi giờ: $240 : 5 = 48\\text{ (km)}$.',
  },
  {
    id: 't1-30',
    examId: 'tap1-bo-2',
    order: 10,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.30] Trung bình cộng tuổi của ông Mai, tuổi của bố Mai và tuổi của Mai là $36$ tuổi. Trung bình cộng tuổi của bố Mai và tuổi của Mai là $23$ tuổi. Ông Mai hơn Mai $55$ tuổi. Tính tuổi của Mai.',
    correctAnswer: '7',
    inputSuffix: 'tuổi',
    explanation:
      'Tổng tuổi ba người: $36 \\times 3 = 108$ (tuổi). Tổng tuổi bố và Mai: $23 \\times 2 = 46$ (tuổi).\nÔng Mai: $108 - 46 = 62$ (tuổi). Tuổi Mai: $62 - 55 = 7$ (tuổi).',
  },
  {
    id: 't1-31',
    examId: 'tap1-bo-2',
    order: 11,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.31] Tổng của hai số tự nhiên là $346$. Biết số bé là số có hai chữ số và khi viết thêm chữ số $2$ vào trước số bé thì được số lớn. Tìm hai số đó.',
    correctAnswer: '73 và 273',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['73', '273'],
    explanation:
      'Viết $2$ trước số có hai chữ số làm số đó tăng $200$. Vậy hiệu hai số bằng $200$.\nSố bé: $(346 - 200) : 2 = 73$. Số lớn: $73 + 200 = 273$.',
  },
  {
    id: 't1-32',
    examId: 'tap1-bo-2',
    order: 12,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.32] Một phân xưởng trong quý I sản xuất được $347$ sản phẩm, quý II sản xuất hơn quý I là $22$ sản phẩm. Quý III phân xưởng sản xuất được số sản phẩm bằng trung bình cộng hai quý đầu. Quý IV phân xưởng sản xuất được $430$ sản phẩm. Hỏi trung bình mỗi quý phân xưởng sản xuất được bao nhiêu sản phẩm?',
    correctAnswer: '376',
    inputSuffix: 'sản phẩm',
    explanation:
      'Quý II: $347 + 22 = 369$ (sản phẩm). Quý III: $(347 + 369) : 2 = 358$ (sản phẩm).\nTrung bình mỗi quý: $(347 + 369 + 358 + 430) : 4 = 376$ (sản phẩm).',
  },
  {
    id: 't1-33',
    examId: 'tap1-bo-2',
    order: 13,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[ViO4.33] Một cuốn sách được ghi số trang bắt đầu từ số $1$. Để ghi số trang của cuốn sách này trung bình mỗi trang phải dùng $2$ chữ số. Hỏi cuốn sách đó có bao nhiêu trang?',
    correctAnswer: '108',
    inputSuffix: 'trang',
    explanation:
      'Nếu mỗi trang dùng đúng $2$ chữ số thì $9$ trang đầu ($1$ đến $9$) thiếu tổng cộng $9$ chữ số so với mức trung bình.\nCác trang $10$ đến $99$ dùng đúng $2$ chữ số. Từ trang $100$, mỗi trang dùng $3$ chữ số, tức bù được $1$ chữ số cho mỗi trang.\nCần thêm $9$ trang kể từ trang $100$. Số trang: $99 + 9 = 108$ (kiểm tra: $9 + 90 \\times 2 + 9 \\times 3 = 216$ chữ số, $216 : 108 = 2$).',
  },
  {
    id: 't1-34',
    examId: 'tap1-bo-2',
    order: 14,
    type: 'mcq',
    topic: 'average',
    prompt:
      '[ViO4.34] Sau hai bài kiểm tra Toán đầu tiên, Bích tính điểm trung bình thì được $7$ điểm. Hỏi sau bài kiểm tra tiếp theo thì điểm trung bình ba bài kiểm tra Toán của Bích có thể được $9$ không? Tại sao? Biết điểm tối đa cho một bài kiểm tra là $10$.',
    options: [
      'Không thể, vì lần thứ ba cần $13$ điểm, vượt quá điểm tối đa $10$',
      'Có thể, nếu bài kiểm tra thứ ba Bích đạt $10$ điểm',
      'Có thể, nếu bài kiểm tra thứ ba Bích đạt $9$ điểm',
      'Không thể, vì lần thứ ba cần $11$ điểm, vượt quá điểm tối đa $10$',
    ],
    correctAnswer: 'A',
    explanation:
      'Tổng điểm hai lần đầu: $7 \\times 2 = 14$ (điểm). Để trung bình ba lần là $9$, tổng điểm phải là $9 \\times 3 = 27$ (điểm).\nLần thứ ba cần $27 - 14 = 13$ điểm, vượt quá điểm tối đa $10$. Vậy không thể.',
  },
  {
    id: 't1-35',
    examId: 'tap1-bo-2',
    order: 15,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.35] Có ba bao gạo. Bao gạo thứ nhất đựng được $13\\text{ kg}$ gạo, bao gạo thứ hai đựng được số gạo gấp đôi bao thứ nhất, bao gạo thứ ba đựng kém bao gạo thứ hai $11\\text{ kg}$. Hỏi trung bình mỗi bao gạo đựng được bao nhiêu ki-lô-gam gạo?',
    correctAnswer: '18',
    inputSuffix: 'kg',
    explanation:
      'Bao thứ hai: $13 \\times 2 = 26\\text{ (kg)}$. Bao thứ ba: $26 - 11 = 15\\text{ (kg)}$.\nTrung bình mỗi bao: $(13 + 26 + 15) : 3 = 18\\text{ (kg)}$.',
  },
  {
    id: 't1-36',
    examId: 'tap1-bo-2',
    order: 16,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.36] Trung bình cộng của hai số là số chẵn nhỏ nhất có ba chữ số, các chữ số khác nhau. Biết số bé bé hơn trung bình cộng của hai số là $19$ đơn vị. Tìm hai số đó.',
    correctAnswer: '83 và 121',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['83', '121'],
    explanation:
      'Số chẵn nhỏ nhất có ba chữ số khác nhau là $102$. Hai số cách đều trung bình cộng.\nSố bé: $102 - 19 = 83$. Số lớn: $102 + 19 = 121$.',
  },
  {
    id: 't1-37',
    examId: 'tap1-bo-2',
    order: 17,
    type: 'dual-fill',
    topic: 'operations',
    prompt:
      '[ViO4.37] Tổng của hai số bằng $1996$. Tìm hai số đó biết rằng nếu gấp $5$ lần số hạng thứ nhất rồi cộng với số hạng thứ hai thì được kết quả bằng $6752$.',
    correctAnswer: '1189 và 807',
    dualLabels: ['(số thứ nhất)', '(số thứ hai)'],
    dualAnswers: ['1189', '807'],
    explanation:
      'Gấp số thứ nhất lên $5$ lần làm tổng tăng thêm $4$ lần số thứ nhất.\nSố thứ nhất: $(6\\,752 - 1\\,996) : 4 = 1\\,189$.\nSố thứ hai: $1\\,996 - 1\\,189 = 807$.',
  },
  {
    id: 't1-38',
    examId: 'tap1-bo-2',
    order: 18,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.38] Tổng của hai số bằng $358$. Biết số bé là số có hai chữ số và nếu viết thêm chữ số $3$ vào trước số bé ta được số lớn. Tìm hai số.',
    correctAnswer: '29 và 329',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['29', '329'],
    explanation:
      'Viết $3$ vào trước số có hai chữ số làm số tăng $300$. Hiệu hai số là $300$.\nSố bé: $(358 - 300) : 2 = 29$. Số lớn: $29 + 300 = 329$.',
  },
  {
    id: 't1-39',
    examId: 'tap1-bo-2',
    order: 19,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.39] Trung bình cộng của hai số là số nhỏ nhất có ba chữ số khác nhau. Biết số lớn lớn hơn trung bình cộng của hai số là $35$ đơn vị. Tìm hai số đó.',
    correctAnswer: '67 và 137',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['67', '137'],
    explanation:
      'Số nhỏ nhất có ba chữ số khác nhau là $102$. Hai số cách đều trung bình cộng $35$ đơn vị.\nSố bé: $102 - 35 = 67$. Số lớn: $102 + 35 = 137$.',
  },
  {
    id: 't1-40',
    examId: 'tap1-bo-2',
    order: 20,
    type: 'dual-fill',
    topic: 'operations',
    prompt:
      '[ViO4.40] Tổng của hai số bằng $3668$. Tìm hai số đó biết rằng nếu gấp $4$ lần số thứ nhất rồi cộng với số thứ hai thì được kết quả là $8975$.',
    correctAnswer: '1769 và 1899',
    dualLabels: ['(số thứ nhất)', '(số thứ hai)'],
    dualAnswers: ['1769', '1899'],
    explanation:
      'Gấp số thứ nhất lên $4$ lần làm tổng tăng thêm $3$ lần số thứ nhất.\nSố thứ nhất: $(8\\,975 - 3\\,668) : 3 = 1\\,769$.\nSố thứ hai: $3\\,668 - 1\\,769 = 1\\,899$.',
  },
  {
    id: 't1-41',
    examId: 'tap1-bo-2',
    order: 21,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.41] Có bao nhiêu số lẻ có hai chữ số và lớn hơn $21$?',
    correctAnswer: '39',
    inputSuffix: 'số',
    explanation:
      'Các số lẻ hai chữ số lớn hơn $21$ là $23;\\; 25;\\; \\dots;\\; 99$.\nSố lượng: $(99 - 23) : 2 + 1 = 39$ (số).',
  },
  {
    id: 't1-42',
    examId: 'tap1-bo-2',
    order: 22,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.42] Trung bình cộng tuổi của Hạnh và tuổi của mẹ Hạnh hiện nay là $24$ tuổi. Biết mẹ sinh Hạnh khi mẹ $26$ tuổi. Tính tuổi Hạnh sau $3$ năm nữa.',
    correctAnswer: '14',
    inputSuffix: 'tuổi',
    explanation:
      'Mẹ luôn hơn Hạnh $26$ tuổi. Tổng tuổi hiện nay: $24 \\times 2 = 48$ (tuổi).\nTuổi Hạnh hiện nay: $(48 - 26) : 2 = 11$ (tuổi).\nSau $3$ năm: $11 + 3 = 14$ (tuổi).',
  },
  {
    id: 't1-43',
    examId: 'tap1-bo-2',
    order: 23,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.43] Tổng của hai số là $964$. Biết rằng nếu xóa chữ số $9$ ở hàng trăm của số lớn được số bé. Tìm hai số đó.',
    correctAnswer: '32 và 932',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['32', '932'],
    explanation:
      'Xóa chữ số $9$ ở hàng trăm làm số giảm $900$ đơn vị. Hiệu hai số là $900$.\nSố bé: $(964 - 900) : 2 = 32$. Số lớn: $32 + 900 = 932$.',
  },
  {
    id: 't1-44',
    examId: 'tap1-bo-2',
    order: 24,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.44] Trung bình cộng của ba số là $36$. Số thứ nhất bằng $39$. Số thứ hai gấp đôi số thứ ba. Tìm số thứ hai và số thứ ba.',
    correctAnswer: '46 và 23',
    dualLabels: ['(số thứ hai)', '(số thứ ba)'],
    dualAnswers: ['46', '23'],
    explanation:
      'Tổng ba số: $36 \\times 3 = 108$. Tổng số thứ hai và thứ ba: $108 - 39 = 69$.\nSố thứ ba ứng với $1$ phần, số thứ hai ứng với $2$ phần. Tổng là $3$ phần.\nSố thứ ba: $69 : 3 = 23$. Số thứ hai: $23 \\times 2 = 46$.',
  },
  {
    id: 't1-45',
    examId: 'tap1-bo-2',
    order: 25,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[ViO4.45] Con lợn và con chó cân nặng tổng cộng $104\\text{ kg}$, con lợn đó và con bò nặng $233\\text{ kg}$, con chó đó và con bò đó nặng $179\\text{ kg}$. Tính cân nặng của mỗi con vật.',
    options: [
      'Lợn $79\\text{ kg}$; chó $25\\text{ kg}$; bò $154\\text{ kg}$',
      'Lợn $74\\text{ kg}$; chó $30\\text{ kg}$; bò $149\\text{ kg}$',
      'Lợn $81\\text{ kg}$; chó $23\\text{ kg}$; bò $152\\text{ kg}$',
      'Lợn $79\\text{ kg}$; chó $29\\text{ kg}$; bò $150\\text{ kg}$',
    ],
    correctAnswer: 'A',
    explanation:
      'Cộng ba tổng đã cho, mỗi con vật được tính hai lần. Tổng khối lượng ba con: $(104 + 233 + 179) : 2 = 258\\text{ (kg)}$.\nLợn: $258 - 179 = 79\\text{ (kg)}$. Chó: $258 - 233 = 25\\text{ (kg)}$. Bò: $258 - 104 = 154\\text{ (kg)}$.',
  },

  // ===================== TẬP 1 · BỘ 3 (ViO4.46 – ViO4.70, 25 câu) =====================
  {
    id: 't1-46',
    examId: 'tap1-bo-3',
    order: 1,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.46] Tìm hai số có hiệu bằng $155$ và nếu lấy số thứ nhất cộng với số thứ hai và cộng thêm tổng của chúng thì được kết quả bằng $2010$.',
    correctAnswer: '425 và 580',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['425', '580'],
    explanation:
      'Theo đề, hai lần tổng của hai số bằng $2\\,010$. Tổng hai số: $2\\,010 : 2 = 1\\,005$.\nSố bé: $(1\\,005 - 155) : 2 = 425$. Số lớn: $425 + 155 = 580$.',
  },
  {
    id: 't1-47',
    examId: 'tap1-bo-3',
    order: 2,
    type: 'fill',
    topic: 'average',
    prompt: '[ViO4.47] Tính trung bình cộng các số chẵn từ $4$ đến $268$.',
    correctAnswer: '136',
    explanation: 'Dãy số chẵn từ $4$ đến $268$ là dãy cách đều.\nTrung bình cộng: $(4 + 268) : 2 = 136$.',
  },
  {
    id: 't1-48',
    examId: 'tap1-bo-3',
    order: 3,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.48] Có $4$ thùng dầu, trung bình mỗi thùng chứa $21$ lít dầu. Nếu không tính thùng thứ nhất thì trung bình mỗi thùng dầu còn lại chứa $19$ lít dầu. Tính lượng dầu chứa trong thùng thứ nhất.',
    correctAnswer: '27',
    inputSuffix: 'lít',
    explanation:
      'Bốn thùng chứa: $21 \\times 4 = 84$ (lít). Ba thùng còn lại chứa: $19 \\times 3 = 57$ (lít).\nThùng thứ nhất: $84 - 57 = 27$ (lít).',
  },
  {
    id: 't1-49',
    examId: 'tap1-bo-3',
    order: 4,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.49] Tìm một số có hai chữ số, biết rằng khi viết thêm chữ số $5$ vào bên phải số đó ta được số mới hơn số phải tìm $248$ đơn vị.',
    correctAnswer: '27',
    explanation:
      'Viết thêm $5$ ở bên phải làm số mới bằng $10$ lần số cũ cộng $5$. Hiệu $248$ bằng $9$ lần số cũ cộng $5$.\nSố cần tìm: $(248 - 5) : 9 = 27$ (kiểm tra: $275 - 27 = 248$).',
  },
  {
    id: 't1-50',
    examId: 'tap1-bo-3',
    order: 5,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.50] Tuổi trung bình của $11$ cầu thủ một đội bóng là $19$ tuổi. Nếu không kể thủ môn thì tuổi trung bình của $10$ cầu thủ là $18$ tuổi. Hỏi thủ môn bao nhiêu tuổi?',
    correctAnswer: '29',
    inputSuffix: 'tuổi',
    explanation:
      'Tổng tuổi $11$ cầu thủ: $19 \\times 11 = 209$ (tuổi). Tổng tuổi $10$ cầu thủ còn lại: $18 \\times 10 = 180$ (tuổi).\nTuổi thủ môn: $209 - 180 = 29$ (tuổi).',
  },
  {
    id: 't1-51',
    examId: 'tap1-bo-3',
    order: 6,
    type: 'fill',
    topic: 'measurement',
    prompt:
      '[ViO4.51] Hai vòi nước cùng chảy vào một bể. Vòi thứ nhất mỗi phút chảy được $24$ lít nước, sau $2$ giờ $25$ phút cả hai vòi chảy được vào bể $7540$ lít nước. Hỏi trung bình mỗi phút vòi thứ hai chảy vào bể bao nhiêu lít nước?',
    correctAnswer: '28',
    inputSuffix: 'lít',
    explanation:
      'Đổi $2$ giờ $25$ phút $= 145$ phút.\nMỗi phút cả hai vòi chảy: $7\\,540 : 145 = 52$ (lít).\nMỗi phút vòi thứ hai chảy: $52 - 24 = 28$ (lít).',
  },
  {
    id: 't1-52',
    examId: 'tap1-bo-3',
    order: 7,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.52] Ba bạn Hùng, Thắng, Minh góp tiền ủng hộ người nghèo. Hùng góp $45000$ đồng, Thắng góp $38000$ đồng, Minh góp số tiền kém mức trung bình cộng của ba bạn là $3000$ đồng. Hỏi Minh góp bao nhiêu tiền?',
    correctAnswer: '37000',
    inputSuffix: 'đồng',
    explanation:
      'Nếu Minh góp thêm $3\\,000$ đồng thì số tiền của Minh đúng bằng trung bình cộng ban đầu của ba bạn. Khi đó tổng tiền của Hùng và Thắng bằng hai lần trung bình cộng ban đầu cộng thêm $3\\,000$ đồng.\nTrung bình cộng ban đầu: $(45\\,000 + 38\\,000 - 3\\,000) : 2 = 40\\,000$ (đồng).\nMinh góp: $40\\,000 - 3\\,000 = 37\\,000$ (đồng).',
  },
  {
    id: 't1-53',
    examId: 'tap1-bo-3',
    order: 8,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.53] Số trung bình cộng của $4$ số là $144$. Số thứ tư bằng trung bình cộng của $3$ số kia nhưng chỉ bằng một nửa số thứ nhất. Tìm số thứ nhất.',
    correctAnswer: '288',
    explanation:
      'Số thứ tư bằng trung bình cộng ba số đầu, nên cũng bằng trung bình cộng của cả bốn số, tức $144$.\nSố thứ nhất gấp đôi số thứ tư: $144 \\times 2 = 288$.',
  },
  {
    id: 't1-54',
    examId: 'tap1-bo-3',
    order: 9,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.54] Một quyển sách dày $180$ trang. Tính số chữ số để đánh số thứ tự các trang của quyển sách đó. (Quyển sách bắt đầu đánh số từ trang $1$)',
    correctAnswer: '432',
    inputSuffix: 'chữ số',
    explanation:
      'Trang $1$–$9$ cần $9$ chữ số. Trang $10$–$99$ cần $90 \\times 2 = 180$ chữ số.\nTrang $100$–$180$ có $81$ trang, cần $81 \\times 3 = 243$ chữ số.\nTổng cộng: $9 + 180 + 243 = 432$ (chữ số).',
  },
  {
    id: 't1-55',
    examId: 'tap1-bo-3',
    order: 10,
    type: 'fill',
    topic: 'measurement',
    prompt:
      '[ViO4.55] Có $3$ bao gạo. Bao gạo thứ nhất nặng $5$ yến, bao gạo thứ hai nặng $37\\text{ kg}$, bao gạo thứ ba nặng $45\\text{ kg}$. Hỏi trung bình mỗi bao gạo nặng bao nhiêu ki-lô-gam?',
    correctAnswer: '44',
    inputSuffix: 'kg',
    explanation: 'Đổi $5$ yến $= 50\\text{ kg}$.\nTrung bình mỗi bao: $(50 + 37 + 45) : 3 = 44\\text{ (kg)}$.',
  },
  {
    id: 't1-56',
    examId: 'tap1-bo-3',
    order: 11,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.56] Hãy cho biết có bao nhiêu số tự nhiên có $4$ chữ số chia hết cho $3$.',
    correctAnswer: '3000',
    inputSuffix: 'số',
    explanation:
      'Số có bốn chữ số nhỏ nhất chia hết cho $3$ là $1\\,002$; lớn nhất là $9\\,999$. Hai số liên tiếp trong dãy hơn kém $3$ đơn vị.\nSố lượng: $(9\\,999 - 1\\,002) : 3 + 1 = 3\\,000$ (số).',
  },
  {
    id: 't1-57',
    examId: 'tap1-bo-3',
    order: 12,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.57] Hãy cho biết có bao nhiêu số tự nhiên có $3$ chữ số chia hết cho $5$.',
    correctAnswer: '180',
    inputSuffix: 'số',
    explanation:
      'Các số có ba chữ số chia hết cho $5$ là $100;\\; 105;\\; \\dots;\\; 995$.\nSố lượng: $(995 - 100) : 5 + 1 = 180$ (số).',
  },
  {
    id: 't1-58',
    examId: 'tap1-bo-3',
    order: 13,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.58] Lớp 4A có $27$ học sinh, lớp 4B có $32$ học sinh, lớp 4C có $33$ học sinh, số học sinh lớp 4D nhiều hơn trung bình cộng số học sinh của $4$ lớp là $4$ bạn. Hỏi lớp 4D có bao nhiêu học sinh?',
    correctAnswer: '36',
    inputSuffix: 'học sinh',
    explanation:
      'Ba lớp đầu có: $27 + 32 + 33 = 92$ (học sinh).\nNếu bớt lớp 4D đi $4$ bạn, số học sinh lớp đó bằng trung bình cộng ban đầu. Ba lớp đầu có tổng bằng $3$ lần trung bình cộng ban đầu trừ $4$.\nTrung bình cộng ban đầu: $(92 + 4) : 3 = 32$ (học sinh). Lớp 4D: $32 + 4 = 36$ (học sinh).',
  },
  {
    id: 't1-59',
    examId: 'tap1-bo-3',
    order: 14,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.59] Lớp 4A có $32$ học sinh, lớp 4B có $34$ học sinh, lớp 4C có $31$ học sinh, số học sinh lớp 4D ít hơn trung bình cộng số học sinh của $4$ lớp là $4$ bạn. Hỏi lớp 4D có bao nhiêu học sinh?',
    correctAnswer: '27',
    inputSuffix: 'học sinh',
    explanation:
      'Ba lớp đầu có: $32 + 34 + 31 = 97$ (học sinh).\nLớp 4D ít hơn trung bình cộng $4$ bạn, nên tổng ba lớp đầu bằng $3$ lần trung bình cộng cộng thêm $4$.\nTrung bình cộng: $(97 - 4) : 3 = 31$ (học sinh). Lớp 4D: $31 - 4 = 27$ (học sinh).',
  },
  {
    id: 't1-60',
    examId: 'tap1-bo-3',
    order: 15,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.60] Trung bình cộng của hai số là số lớn nhất có $4$ chữ số mà các chữ số khác nhau. Biết số lớn là số nhỏ nhất có $5$ chữ số mà các chữ số khác nhau. Tìm hai số đó.',
    correctAnswer: '9518 và 10234',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['9518', '10234'],
    explanation:
      'Số lớn nhất có bốn chữ số khác nhau là $9\\,876$. Số nhỏ nhất có năm chữ số khác nhau là $10\\,234$.\nTổng hai số: $9\\,876 \\times 2 = 19\\,752$. Số bé: $19\\,752 - 10\\,234 = 9\\,518$.',
  },
  {
    id: 't1-61',
    examId: 'tap1-bo-3',
    order: 16,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.61] Cho hai số có tổng bằng $23972$, biết số bé là số có $4$ chữ số và nếu viết thêm chữ số $2$ vào trước số bé ta được số lớn. Tìm hai số đó.',
    correctAnswer: '1986 và 21986',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['1986', '21986'],
    explanation:
      'Viết $2$ vào trước số có bốn chữ số làm tăng $20\\,000$ đơn vị. Hiệu hai số là $20\\,000$.\nSố bé: $(23\\,972 - 20\\,000) : 2 = 1\\,986$. Số lớn: $1\\,986 + 20\\,000 = 21\\,986$.',
  },
  {
    id: 't1-62',
    examId: 'tap1-bo-3',
    order: 17,
    type: 'fill',
    topic: 'measurement',
    prompt:
      '[ViO4.62] Một ô tô chở $65$ tạ hàng vào kho. Ô tô đó đã chở được $2400\\text{ kg}$ hàng, số hàng còn lại chở trong $5$ ngày sau. Hỏi trong $5$ ngày đó, trung bình mỗi ngày ô tô chở được bao nhiêu yến hàng?',
    correctAnswer: '82',
    inputSuffix: 'yến',
    explanation:
      'Đổi $65$ tạ $= 6\\,500\\text{ kg}$. Số hàng còn lại: $6\\,500 - 2\\,400 = 4\\,100\\text{ (kg)}$.\nTrung bình mỗi ngày: $4\\,100 : 5 = 820\\text{ (kg)} = 82$ yến.',
  },
  {
    id: 't1-63',
    examId: 'tap1-bo-3',
    order: 18,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.63] Trung bình cộng của hai số lẻ là $850$. Tìm hai số đó, biết rằng giữa chúng có $50$ số lẻ khác.',
    correctAnswer: '799 và 901',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['799', '901'],
    explanation:
      'Giữa hai số lẻ có $50$ số lẻ khác nên có $51$ khoảng cách, mỗi khoảng $2$ đơn vị. Hiệu: $51 \\times 2 = 102$.\nMỗi số cách trung bình cộng $102 : 2 = 51$ đơn vị.\nSố bé: $850 - 51 = 799$. Số lớn: $850 + 51 = 901$.',
  },
  {
    id: 't1-64',
    examId: 'tap1-bo-3',
    order: 19,
    type: 'dual-fill',
    topic: 'logic-time',
    prompt:
      '[ViO4.64] Người ta viết liên tiếp các cụm từ HOCTOAN thành dãy HOCTOANHOCTOAN… Hỏi chữ cái thứ $2017$ trong dãy đó thuộc cụm từ HOCTOAN thứ bao nhiêu và là chữ cái nào?',
    correctAnswer: 'Cụm thứ 289, chữ H',
    dualLabels: ['(cụm thứ)', '(chữ cái)'],
    dualAnswers: ['289', 'H'],
    explanation:
      'Cụm HOCTOAN gồm $7$ chữ cái. Chia $2\\,017 : 7 = 288$ dư $1$.\nSau $288$ cụm đầy đủ, chữ cái thứ $2\\,017$ là chữ đầu tiên của cụm thứ $289$, tức chữ H.',
  },
  {
    id: 't1-65',
    examId: 'tap1-bo-3',
    order: 20,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[ViO4.65] Tìm tích của hai số, biết rằng nếu tăng thừa số thứ nhất thêm $5$ đơn vị và giữ nguyên thừa số thứ hai tích tăng thêm $430$ đơn vị, còn nếu giữ nguyên thừa số thứ nhất và tăng thừa số thứ hai thêm $2$ đơn vị thì tích tăng thêm $470$ đơn vị.',
    correctAnswer: '20210',
    explanation:
      'Khi tăng thừa số thứ nhất $5$ đơn vị, tích tăng bằng $5$ lần thừa số thứ hai. Thừa số thứ hai: $430 : 5 = 86$.\nTương tự, thừa số thứ nhất: $470 : 2 = 235$.\nTích: $235 \\times 86 = 20\\,210$.',
  },
  {
    id: 't1-66',
    examId: 'tap1-bo-3',
    order: 21,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[ViO4.66] Khi nhân một số tự nhiên với $66$, một bạn học sinh đã viết các tích riêng thẳng cột như trong phép cộng nên được kết quả là $3312$. Tìm tích đúng.',
    correctAnswer: '18216',
    explanation:
      'Khi viết hai tích riêng thẳng cột, bạn đã nhân số cần tìm với $6 + 6 = 12$ thay vì $66$.\nSố cần tìm: $3\\,312 : 12 = 276$. Tích đúng: $276 \\times 66 = 18\\,216$.',
  },
  {
    id: 't1-67',
    examId: 'tap1-bo-3',
    order: 22,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt: '[ViO4.67] Tìm hai số biết tổng của chúng bằng $319$ và hiệu của chúng bằng $65$.',
    correctAnswer: '127 và 192',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['127', '192'],
    explanation:
      'Áp dụng tìm hai số khi biết tổng và hiệu.\nSố bé: $(319 - 65) : 2 = 127$. Số lớn: $127 + 65 = 192$.',
  },
  {
    id: 't1-68',
    examId: 'tap1-bo-3',
    order: 23,
    type: 'fill',
    topic: 'average',
    prompt: '[ViO4.68] Trung bình cộng của $13$ số tự nhiên liên tiếp bằng $1945$. Tìm số lớn nhất trong $13$ số đó.',
    correctAnswer: '1951',
    explanation:
      'Dãy $13$ số liên tiếp có số ở giữa (thứ $7$) bằng trung bình cộng, tức $1\\,945$.\nTừ số giữa đến số lớn nhất có $6$ khoảng, mỗi khoảng $1$ đơn vị.\nSố lớn nhất: $1\\,945 + 6 = 1\\,951$.',
  },
  {
    id: 't1-69',
    examId: 'tap1-bo-3',
    order: 24,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.69] Tìm hai số biết tổng của chúng bằng $498$; số bé là số có hai chữ số và nếu viết thêm chữ số $3$ vào trước số bé thì ta được số lớn.',
    correctAnswer: '99 và 399',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['99', '399'],
    explanation:
      'Viết $3$ vào trước số có hai chữ số làm tăng $300$ đơn vị. Hiệu hai số là $300$.\nSố bé: $(498 - 300) : 2 = 99$. Số lớn: $99 + 300 = 399$.',
  },
  {
    id: 't1-70',
    examId: 'tap1-bo-3',
    order: 25,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.70] Tìm hai số biết số lớn hơn số bé $20$ đơn vị và biết nếu thêm vào số lớn $31$ đơn vị và thêm vào số bé $75$ đơn vị thì ta được hai số mới có tổng bằng $2014$.',
    correctAnswer: '944 và 964',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['944', '964'],
    explanation:
      'Tổng ban đầu của hai số: $2\\,014 - 31 - 75 = 1\\,908$.\nHiệu ban đầu là $20$. Số bé: $(1\\,908 - 20) : 2 = 944$. Số lớn: $944 + 20 = 964$.',
  },

  // ===================== TẬP 1 · BỘ 4 (ViO4.71 – ViO4.95, 25 câu) =====================
  {
    id: 't1-71',
    examId: 'tap1-bo-4',
    order: 1,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.71] Cho ba số có tổng bằng $557$. Biết số thứ nhất hơn số thứ hai $74$ đơn vị và kém số thứ ba $37$ đơn vị. Tìm số thứ hai.',
    correctAnswer: '124',
    explanation:
      'So với số thứ hai, số thứ nhất hơn $74$ và số thứ ba hơn $74 + 37 = 111$ đơn vị.\nNếu bớt hai số đó lần lượt $74$ và $111$ thì cả ba số bằng số thứ hai.\nSố thứ hai: $(557 - 74 - 111) : 3 = 124$.',
  },
  {
    id: 't1-72',
    examId: 'tap1-bo-4',
    order: 2,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.72] Một vận động viên chạy đường dài, trong $7$ phút đầu mỗi phút chạy được $420\\text{ m}$; $5$ phút sau, mỗi phút chạy được $96\\text{ m}$. Hỏi trung bình mỗi phút vận động viên đó chạy được bao nhiêu mét?',
    correctAnswer: '285',
    inputSuffix: 'm',
    explanation:
      'Quãng đường $7$ phút đầu: $420 \\times 7 = 2\\,940\\text{ (m)}$. Quãng đường $5$ phút sau: $96 \\times 5 = 480\\text{ (m)}$.\nTrung bình mỗi phút: $(2\\,940 + 480) : (7 + 5) = 285\\text{ (m)}$.',
  },
  {
    id: 't1-73',
    examId: 'tap1-bo-4',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[ViO4.73] Cho hai số có tích bằng $12878$. Nếu thừa số thứ nhất tăng thêm $63$ đơn vị thì tích mới bằng $21509$. Tính tổng của hai số đó.',
    correctAnswer: '231',
    explanation:
      'Tích tăng thêm: $21\\,509 - 12\\,878 = 8\\,631$. Phần tăng này bằng $63$ lần thừa số thứ hai.\nThừa số thứ hai: $8\\,631 : 63 = 137$. Thừa số thứ nhất: $12\\,878 : 137 = 94$.\nTổng hai số: $94 + 137 = 231$.',
  },
  {
    id: 't1-74',
    examId: 'tap1-bo-4',
    order: 4,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.74] Phân xưởng A có $75$ người, mỗi người dệt được $192$ cái áo. Phân xưởng B có $120$ người và dệt được số áo bằng số áo của phân xưởng A. Hỏi trung bình mỗi người phân xưởng B dệt được bao nhiêu cái áo?',
    correctAnswer: '120',
    inputSuffix: 'cái áo',
    explanation:
      'Phân xưởng A dệt: $75 \\times 192 = 14\\,400$ (cái áo). Phân xưởng B dệt được bằng số đó.\nTrung bình mỗi người ở B: $14\\,400 : 120 = 120$ (cái áo).',
  },
  {
    id: 't1-75',
    examId: 'tap1-bo-4',
    order: 5,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.75] Người ta mở một vòi nước chảy vào bể. Biết rằng trong $45$ phút đầu, mỗi phút vòi chảy được $84$ lít và $45$ phút sau mỗi phút vòi chảy được $100$ lít nước. Hỏi trung bình mỗi phút vòi chảy được bao nhiêu lít nước vào bể?',
    correctAnswer: '92',
    inputSuffix: 'lít',
    explanation:
      'Hai khoảng thời gian đều dài $45$ phút, nên trung bình lượng nước mỗi phút bằng trung bình cộng của $84$ và $100$.\n$(84 + 100) : 2 = 92$ (lít).',
  },
  {
    id: 't1-76',
    examId: 'tap1-bo-4',
    order: 6,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.76] Cho hai số có trung bình cộng bằng $326$ và hiệu của chúng bằng $108$. Tìm hai số đó.',
    correctAnswer: '272 và 380',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['272', '380'],
    explanation:
      'Tổng hai số: $326 \\times 2 = 652$. Hiệu hai số là $108$.\nSố bé: $(652 - 108) : 2 = 272$. Số lớn: $272 + 108 = 380$.',
  },
  {
    id: 't1-77',
    examId: 'tap1-bo-4',
    order: 7,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.77] Cho hai số có tổng bằng $4836$. Biết nếu thêm chữ số $3$ vào trước số bé thì ta được số lớn. Tìm hai số đó.',
    correctAnswer: '918 và 3918',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['918', '3918'],
    explanation:
      'Số bé phải có ba chữ số: nếu có không quá hai chữ số thì tổng không vượt $99 + 399 = 498$; nếu có từ bốn chữ số trở lên thì số lớn đã vượt $4\\,836$.\nViết $3$ vào trước số có ba chữ số làm tăng $3\\,000$ đơn vị. Số bé: $(4\\,836 - 3\\,000) : 2 = 918$. Số lớn: $918 + 3\\,000 = 3\\,918$.',
  },
  {
    id: 't1-78',
    examId: 'tap1-bo-4',
    order: 8,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.78] Cho hai số chẵn có trung bình cộng là $504$ và giữa chúng có $31$ số chẵn khác. Tìm $2$ số chẵn đó.',
    correctAnswer: '472 và 536',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['472', '536'],
    explanation:
      'Giữa hai số có $31$ số chẵn khác nên có $32$ khoảng cách, mỗi khoảng $2$ đơn vị. Hiệu: $32 \\times 2 = 64$.\nMỗi số cách trung bình cộng $32$ đơn vị. Số bé: $504 - 32 = 472$. Số lớn: $504 + 32 = 536$.',
  },
  {
    id: 't1-79',
    examId: 'tap1-bo-4',
    order: 9,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.79] Cho hai số tự nhiên có tổng bằng $2013$ và biết giữa chúng có tất cả $272$ số tự nhiên khác. Tìm hai số đó.',
    correctAnswer: '870 và 1143',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['870', '1143'],
    explanation:
      'Giữa hai số có $272$ số tự nhiên khác nên hiệu hai số là $272 + 1 = 273$.\nSố bé: $(2\\,013 - 273) : 2 = 870$. Số lớn: $870 + 273 = 1\\,143$.',
  },
  {
    id: 't1-80',
    examId: 'tap1-bo-4',
    order: 10,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.80] Cho ba số có tổng bằng $272$. Biết số thứ nhất kém số thứ hai $36$ đơn vị và hơn số thứ ba $43$ đơn vị. Tìm số thứ ba?',
    correctAnswer: '50',
    explanation:
      'Số thứ nhất hơn số thứ ba $43$ đơn vị. Số thứ hai hơn số thứ ba $43 + 36 = 79$ đơn vị.\nSố thứ ba: $(272 - 43 - 79) : 3 = 50$.',
  },
  {
    id: 't1-81',
    examId: 'tap1-bo-4',
    order: 11,
    type: 'dual-fill',
    topic: 'average',
    prompt:
      '[ViO4.81] Trung bình cộng của hai số là số lớn nhất có ba chữ số. Biết số lớn là số chẵn nhỏ nhất có bốn chữ số khác nhau. Tìm hai số đó.',
    correctAnswer: '974 và 1024',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['974', '1024'],
    explanation:
      'Số lớn nhất có ba chữ số là $999$. Số chẵn nhỏ nhất có bốn chữ số khác nhau là $1\\,024$ (chọn $1, 0, 2$ rồi chữ số chẵn nhỏ nhất còn lại là $4$).\nTổng hai số: $999 \\times 2 = 1\\,998$. Số bé: $1\\,998 - 1\\,024 = 974$.',
  },
  {
    id: 't1-82',
    examId: 'tap1-bo-4',
    order: 12,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.82] Tìm một số tự nhiên có hai chữ số. Biết rằng nếu thêm chữ số $6$ vào bên phải số đó ta được một số mới hơn số cần tìm $771$ đơn vị.',
    correctAnswer: '85',
    explanation:
      'Thêm $6$ ở bên phải làm số mới bằng $10$ lần số cũ cộng $6$. Hiệu hai số bằng $9$ lần số cũ cộng $6$.\nSố cần tìm: $(771 - 6) : 9 = 85$ (kiểm tra: $856 - 85 = 771$).',
  },
  {
    id: 't1-83',
    examId: 'tap1-bo-4',
    order: 13,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.83] Trung bình cộng của hai số lẻ là $143$. Tìm hai số đó biết rằng giữa chúng có $5$ số lẻ.',
    correctAnswer: '137 và 149',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['137', '149'],
    explanation:
      'Giữa hai số lẻ có $5$ số lẻ khác nên có $6$ khoảng, mỗi khoảng $2$ đơn vị. Hiệu: $6 \\times 2 = 12$.\nMỗi số cách trung bình cộng $6$ đơn vị. Số bé: $143 - 6 = 137$. Số lớn: $143 + 6 = 149$.',
  },
  {
    id: 't1-84',
    examId: 'tap1-bo-4',
    order: 14,
    type: 'dual-fill',
    topic: 'word-problems',
    prompt:
      '[ViO4.84] Hiệu hai số bằng $107$. Nếu lấy số lớn cộng với số bé rồi cộng với tổng của hai số thì được $2014$. Tìm hai số đó.',
    correctAnswer: '450 và 557',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['450', '557'],
    explanation:
      'Hai lần tổng hai số bằng $2\\,014$. Tổng: $2\\,014 : 2 = 1\\,007$.\nSố bé: $(1\\,007 - 107) : 2 = 450$. Số lớn: $450 + 107 = 557$.',
  },
  {
    id: 't1-85',
    examId: 'tap1-bo-4',
    order: 15,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.85] Cho hai số có trung bình cộng bằng $495$ và hiệu của chúng bằng $238$. Tìm hai số đó.',
    correctAnswer: '376 và 614',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['376', '614'],
    explanation:
      'Tổng hai số: $495 \\times 2 = 990$. Hiệu hai số là $238$.\nSố bé: $(990 - 238) : 2 = 376$. Số lớn: $376 + 238 = 614$.',
  },
  {
    id: 't1-86',
    examId: 'tap1-bo-4',
    order: 16,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.86] Tìm số tự nhiên nhỏ nhất có các chữ số khác nhau mà tổng các chữ số của nó bằng $29$.',
    correctAnswer: '5789',
    explanation:
      'Ba chữ số khác nhau có tổng lớn nhất là $9 + 8 + 7 = 24$, chưa đủ $29$. Vậy số cần tìm phải có ít nhất bốn chữ số.\nNếu chữ số hàng nghìn không quá $4$, tổng bốn chữ số không quá $4 + 7 + 8 + 9 = 28$. Chọn hàng nghìn là $5$ thì ba chữ số còn lại phải có tổng $24$, chỉ có $7, 8, 9$.\nXếp ba chữ số cuối tăng dần để được số bé nhất: $5\\,789$.',
  },
  {
    id: 't1-87',
    examId: 'tap1-bo-4',
    order: 17,
    type: 'dual-fill',
    topic: 'average',
    prompt: '[ViO4.87] Cho hai số chẵn có trung bình cộng bằng $614$ và giữa chúng có $27$ số chẵn. Tìm hai số đó.',
    correctAnswer: '586 và 642',
    dualLabels: ['(số bé)', '(số lớn)'],
    dualAnswers: ['586', '642'],
    explanation:
      'Giữa hai số chẵn có $27$ số chẵn nên có $28$ khoảng, mỗi khoảng $2$ đơn vị. Hiệu: $28 \\times 2 = 56$.\nSố bé: $614 - 28 = 586$. Số lớn: $614 + 28 = 642$.',
  },
  {
    id: 't1-88',
    examId: 'tap1-bo-4',
    order: 18,
    type: 'fill',
    topic: 'average',
    prompt:
      '[ViO4.88] Ba đội trồng rừng, đội Một trồng được $1356$ cây, đội Hai trồng được ít hơn đội Một $246$ cây, đội Ba trồng số cây bằng $\\dfrac{1}{3}$ tổng số cây của đội Một và đội Hai. Hỏi trung bình mỗi đội trồng được bao nhiêu cây?',
    correctAnswer: '1096',
    inputSuffix: 'cây',
    explanation:
      'Đội Hai trồng: $1\\,356 - 246 = 1\\,110$ (cây). Tổng hai đội đầu: $1\\,356 + 1\\,110 = 2\\,466$ (cây).\nĐội Ba trồng một phần ba tổng hai đội đầu: $2\\,466 : 3 = 822$ (cây).\nTrung bình mỗi đội: $(2\\,466 + 822) : 3 = 1\\,096$ (cây).',
  },
  {
    id: 't1-89',
    examId: 'tap1-bo-4',
    order: 19,
    type: 'fill',
    topic: 'logic-time',
    prompt: '[ViO4.89] Cho dãy số $5;\\; 10;\\; 15;\\; 20;\\; \\dots$ Tìm số hạng thứ $125$ của dãy số đó.',
    correctAnswer: '625',
    explanation:
      'Dãy gồm các bội dương của $5$, số thứ nhất là $5 \\times 1$, số thứ hai là $5 \\times 2$, …\nSố hạng thứ $125$: $5 \\times 125 = 625$.',
  },
  {
    id: 't1-90',
    examId: 'tap1-bo-4',
    order: 20,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.90] Viết số tự nhiên nhỏ nhất có $6$ chữ số được viết bởi hai chữ số $0$, hai chữ số $2$ và hai chữ số $4$.',
    correctAnswer: '200244',
    explanation:
      'Chữ số đầu không thể là $0$, nên chọn $2$ là chữ số đầu nhỏ nhất.\nXếp các chữ số còn lại theo thứ tự tăng dần: $0;\\; 0;\\; 2;\\; 4;\\; 4$. Số cần tìm là $200\\,244$.',
  },
  {
    id: 't1-91',
    examId: 'tap1-bo-4',
    order: 21,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[ViO4.91] Khi cộng một số tự nhiên với $207$, bạn An đã viết nhầm số $207$ thành $2007$ nên được kết quả là $2015$. Hãy tìm tổng đúng.',
    correctAnswer: '215',
    explanation:
      'Số viết nhầm lớn hơn số đúng: $2\\,007 - 207 = 1\\,800$.\nTổng đúng: $2\\,015 - 1\\,800 = 215$.',
  },
  {
    id: 't1-92',
    examId: 'tap1-bo-4',
    order: 22,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.92] Tìm một số có hai chữ số, biết khi viết số đó theo thứ tự ngược lại ta được số mới kém số phải tìm $18$ đơn vị và tổng hai chữ số của số đó bằng $8$.',
    correctAnswer: '53',
    explanation:
      'Đổi chỗ hai chữ số làm số giảm $18$, nên hiệu chữ số hàng chục và hàng đơn vị là $18 : 9 = 2$.\nTổng hai chữ số là $8$. Hàng đơn vị: $(8 - 2) : 2 = 3$. Hàng chục: $3 + 2 = 5$.\nSố cần tìm là $53$ (kiểm tra: $53 - 35 = 18$; $5 + 3 = 8$).',
  },
  {
    id: 't1-93',
    examId: 'tap1-bo-4',
    order: 23,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[ViO4.93] Tìm số có ba chữ số viết bởi ba chữ số $1;\\; 6;\\; 8$ mỗi chữ số có mặt đúng một lần biết rằng nếu xóa chữ số $6$ đi ta được một số mới kém số ban đầu $780$ đơn vị.',
    correctAnswer: '861',
    explanation:
      'Thử sáu số lập từ $1, 6, 8$; khi xóa $6$, số mới chỉ có thể là $18$ hoặc $81$.\nNếu số mới là $18$ thì số ban đầu phải là $18 + 780 = 798$, không đúng các chữ số đề cho. Nếu số mới là $81$ thì số ban đầu là $81 + 780 = 861$, đúng yêu cầu.',
  },
  {
    id: 't1-94',
    examId: 'tap1-bo-4',
    order: 24,
    type: 'fill',
    topic: 'numbers',
    prompt: '[ViO4.94] Khi viết các số tự nhiên từ $100$ đến $150$, phải viết tất cả bao nhiêu chữ số $1$?',
    correctAnswer: '66',
    inputSuffix: 'chữ số 1',
    explanation:
      'Từ $100$ đến $150$ có $150 - 100 + 1 = 51$ số, mỗi số có một chữ số $1$ ở hàng trăm.\nHàng chục là $1$ ở $110$–$119$: $10$ lần. Hàng đơn vị là $1$ ở $101;\\; 111;\\; 121;\\; 131;\\; 141$: $5$ lần.\nTổng số chữ số $1$: $51 + 10 + 5 = 66$.',
  },
  {
    id: 't1-95',
    examId: 'tap1-bo-4',
    order: 25,
    type: 'fill',
    topic: 'operations',
    prompt: '[ViO4.95] Tìm một số tự nhiên biết rằng tổng của các số tự nhiên liên tiếp từ $1$ đến số đó bằng $190$?',
    correctAnswer: '19',
    explanation:
      'Ghép dãy $1$ đến $n$ với dãy viết ngược lại, mỗi cặp có tổng $n + 1$. Vì vậy hai lần tổng bằng $n \\times (n + 1)$.\nCần tìm hai số tự nhiên liên tiếp có tích $190 \\times 2 = 380$. Ta có $19 \\times 20 = 380$.\nVậy số cần tìm là $19$ (kiểm tra: $19 \\times 20 : 2 = 190$).',
  },
];

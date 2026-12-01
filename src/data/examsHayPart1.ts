import { ExamSet, Question } from '../types/quiz';

export const HAY_EXAM_SETS_PART1: ExamSet[] = [
  {
    id: 'hay-bo-1',
    code: 'Đề số 13',
    title: 'Đề luyện thi số 13 — Trồng cây, Số trang & Phân số (Đề 1, Đề 2 & Cụm 03)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '31 câu chọn lọc từ Đề 1, Đề 2 và Cụm 03: trồng cây khép kín, đánh số trang sách, đổi đơn vị đo, phân số, chia hết cho 2–5–9 và trung bình cộng.',
  },
  {
    id: 'hay-bo-2',
    code: 'Đề số 14',
    title: 'Đề luyện thi số 14 — Tính nhanh, Chia hết & Hình bình hành (Cụm 04 – Cụm 06)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '27 câu từ Cụm 04 đến Cụm 06: tính nhanh phân phối, dãy số cách đều, lập số, dấu hiệu chia hết, trồng cây hai bên đường và diện tích hình bình hành.',
  },
  {
    id: 'hay-bo-3',
    code: 'Đề số 15',
    title: 'Đề luyện thi số 15 — Phân số, Mở rộng hình & Đồng hồ (Cụm 07 – Cụm 09)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '29 câu từ Cụm 07 đến Cụm 09: cấu tạo số, phép tính phân số, trung bình cộng, mở rộng hình chữ nhật, bài toán tuổi và kim đồng hồ gặp nhau.',
  },
  {
    id: 'hay-bo-4',
    code: 'Đề số 16',
    title: 'Đề luyện thi số 16 — Hai vòi nước, Chuyển bi & Phân số (Cụm 10 – Cụm 12)',
    round: 'Tuyển tập 20 Đề Hay',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description:
      '27 câu từ Cụm 10 đến Cụm 12: bài toán hai vòi nước, chuyển bi, thêm bớt chữ số, chu vi – diện tích hình chữ nhật và biến đổi tử mẫu phân số.',
  },
];

export const EXAMS_HAY_PART1: Question[] = [
  // ===================== PHẦN 1: ĐỀ 1 (10 câu) =====================
  {
    id: 'h01-01',
    examId: 'hay-bo-1',
    order: 1,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Đề 1 · Câu 1] Một cái hồ có chu vi là $1017\\text{ m}$. Xung quanh hồ người ta trồng toàn nhãn lồng, biết cây nọ cách cây kia $9\\text{ m}$. Hỏi xung quanh hồ có bao nhiêu cây nhãn?',
    options: ['$112$ cây', '$113$ cây', '$114$ cây', '$115$ cây'],
    correctAnswer: 'B',
    explanation:
      'Số khoảng cách giữa các cây là: $1017 : 9 = 113$ (khoảng cách). Vì trồng quanh hồ khép kín nên số cây bằng số khoảng cách, tức $113$ cây.',
  },
  {
    id: 'h01-02',
    examId: 'hay-bo-1',
    order: 2,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Đề 1 · Câu 2] Để đánh số thứ tự các trang của một quyển sách người ta đã phải dùng tất cả $95$ chữ số. Cuốn sách đó có số trang là:',
    options: ['$49$ trang', '$50$ trang', '$51$ trang', '$52$ trang'],
    correctAnswer: 'D',
    explanation:
      'Từ trang $1$ đến trang $9$ dùng $9$ chữ số. Còn lại $95 - 9 = 86$ chữ số để đánh số các trang có hai chữ số. Số trang có hai chữ số là $86 : 2 = 43$. Tổng số trang là: $9 + 43 = 52$ (trang).',
  },
  {
    id: 'h01-03',
    examId: 'hay-bo-1',
    order: 3,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Đề 1 · Câu 3] Một hình chữ nhật có chu vi bằng $\\dfrac{4}{5}\\text{ m}$ và chiều rộng bằng $\\dfrac{4}{5}$ chiều dài. Diện tích hình chữ nhật đó là:',
    options: [
      '$\\dfrac{16}{25}\\text{ m}^2$',
      '$\\dfrac{25}{405}\\text{ m}^2$',
      '$\\dfrac{16}{405}\\text{ m}^2$',
      '$\\dfrac{16}{225}\\text{ m}^2$',
    ],
    correctAnswer: 'C',
    explanation:
      'Nửa chu vi: $\\dfrac{4}{5} : 2 = \\dfrac{2}{5}\\text{ m}$. Chiều rộng $4$ phần, chiều dài $5$ phần. Chiều dài: $\\dfrac{2}{5} : 9 \\times 5 = \\dfrac{2}{9}\\text{ m}$. Chiều rộng: $\\dfrac{2}{5} : 9 \\times 4 = \\dfrac{8}{45}\\text{ m}$. Diện tích: $\\dfrac{2}{9} \\times \\dfrac{8}{45} = \\dfrac{16}{405}\\text{ m}^2$.',
  },
  {
    id: 'h01-04',
    examId: 'hay-bo-1',
    order: 4,
    type: 'mcq',
    topic: 'numbers',
    prompt:
      '[Đề 1 · Câu 4] Tìm số tự nhiên có ba chữ số biết rằng nếu viết thêm chữ số $3$ vào bên trái số đó thì được một số gấp $25$ lần số cần tìm.',
    options: ['$125$', '$1253$', '$1235$', '$152$'],
    correctAnswer: 'A',
    explanation:
      'Viết thêm chữ số $3$ vào bên trái số có ba chữ số làm số đó tăng $3000$. Hiệu số phần bằng nhau: $25 - 1 = 24$ (phần). Số cần tìm là: $3000 : 24 = 125$.',
  },
  {
    id: 'h01-05',
    examId: 'hay-bo-1',
    order: 5,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Đề 1 · Câu 5] $3\\text{ km } 4\\text{ dam} + 2\\text{ hm } 5\\text{ m} = \\dots\\text{ m}$',
    correctAnswer: '3245',
    inputSuffix: 'm',
    explanation:
      'Đổi $3\\text{ km } 4\\text{ dam} = 3040\\text{ m}$; $2\\text{ hm } 5\\text{ m} = 205\\text{ m}$. Tổng là: $3040 + 205 = 3245\\text{ m}$.',
  },
  {
    id: 'h01-06',
    examId: 'hay-bo-1',
    order: 6,
    type: 'fill',
    topic: 'operations',
    prompt: '[Đề 1 · Câu 6] Tìm $y$ biết: $1000 - 345 + 345 : y = 655 + 345 : 5$',
    correctAnswer: '5',
    inputPrefix: 'y =',
    explanation:
      'Ta có $1000 - 345 = 655$. Hai vế cùng có $655$ nên $345 : y = 345 : 5$. Suy ra $y = 5$.',
  },
  {
    id: 'h01-07',
    examId: 'hay-bo-1',
    order: 7,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Đề 1 · Câu 7] Hình chữ nhật có chu vi $\\dfrac{3}{5}\\text{ m}$, chiều rộng $10\\text{ cm}$ thì chiều dài là $\\dots\\text{ dm}$.',
    correctAnswer: '2',
    inputSuffix: 'dm',
    explanation:
      'Đổi $\\dfrac{3}{5}\\text{ m} = 6\\text{ dm}$; $10\\text{ cm} = 1\\text{ dm}$. Nửa chu vi là $6 : 2 = 3\\text{ dm}$. Chiều dài là: $3 - 1 = 2\\text{ dm}$.',
  },
  {
    id: 'h01-08',
    examId: 'hay-bo-1',
    order: 8,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Đề 1 · Câu 8] Cho phân số $\\dfrac{27}{57}$. Hãy tìm một số tự nhiên sao cho khi lấy mẫu số của phân số đã cho cộng với số đó và giữ nguyên tử số thì được phân số mới có giá trị bằng $\\dfrac{3}{7}$.',
    correctAnswer: '6',
    explanation:
      'Quy đồng tử số: $\\dfrac{3}{7} = \\dfrac{27}{63}$. Mẫu số phải tăng thêm là: $63 - 57 = 6$.',
  },
  {
    id: 'h01-09',
    examId: 'hay-bo-1',
    order: 9,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Đề 1 · Câu 9] Tính: $\\dfrac{1}{3} \\times 16 : \\dfrac{3}{8}$',
    correctAnswer: '128/9',
    inputPrefix: 'Phân số (a/b):',
    explanation:
      'Ta có $\\dfrac{1}{3} \\times 16 : \\dfrac{3}{8} = \\dfrac{16}{3} \\times \\dfrac{8}{3} = \\dfrac{128}{9}$.',
  },
  {
    id: 'h01-10',
    examId: 'hay-bo-1',
    order: 10,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Đề 1 · Câu 10] Có bao nhiêu số chẵn có $3$ chữ số chia hết cho $5$?',
    correctAnswer: '90',
    inputSuffix: 'số',
    explanation:
      'Số chẵn chia hết cho $5$ có tận cùng bằng $0$. Các số đó là $100; 110; \\dots; 990$. Số lượng là: $(990 - 100) : 10 + 1 = 90$ (số).',
  },

  // ===================== PHẦN 1: ĐỀ 2 (11 câu) =====================
  {
    id: 'h02-01',
    examId: 'hay-bo-1',
    order: 11,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Đề 2 · Câu 1] $78\\text{ m}^2\\; 25\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '780025',
    inputSuffix: 'cm²',
    explanation:
      'Vì $1\\text{ m}^2 = 10\\,000\\text{ cm}^2$ nên $78\\text{ m}^2\\; 25\\text{ cm}^2 = 78 \\times 10\\,000 + 25 = 780\\,025\\text{ cm}^2$.',
  },
  {
    id: 'h02-02',
    examId: 'hay-bo-1',
    order: 12,
    type: 'fill',
    topic: 'average',
    prompt: '[Đề 2 · Câu 2] Tìm trung bình cộng của các số tự nhiên từ $1$ đến $9$.',
    correctAnswer: '5',
    explanation:
      'Đây là dãy số cách đều nên trung bình cộng bằng $(1 + 9) : 2 = 5$.',
  },
  {
    id: 'h02-03',
    examId: 'hay-bo-1',
    order: 13,
    type: 'fill',
    topic: 'operations',
    prompt: '[Đề 2 · Câu 3] $658 \\times 19 + 658 \\times 81 =$',
    correctAnswer: '65800',
    explanation:
      'Áp dụng tính chất phân phối: $658 \\times (19 + 81) = 658 \\times 100 = 65\\,800$.',
  },
  {
    id: 'h02-04',
    examId: 'hay-bo-1',
    order: 14,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Đề 2 · Câu 4] $3$ giờ kém $25$ phút $- 1$ giờ $45$ phút $= \\dots$ phút',
    correctAnswer: '50',
    inputSuffix: 'phút',
    explanation:
      '$3$ giờ kém $25$ phút $= 2$ giờ $35$ phút $= 155$ phút. $1$ giờ $45$ phút $= 105$ phút. Hiệu là: $155 - 105 = 50$ (phút).',
  },
  {
    id: 'h02-05',
    examId: 'hay-bo-1',
    order: 15,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Đề 2 · Câu 5] Thảo được mẹ cho một số tiền. Thảo ăn sáng hết $\\dfrac{2}{3}$ số tiền đó, nửa số tiền còn lại Thảo dùng để mua giấy màu. Cuối cùng Thảo còn lại $2$ nghìn đồng.',
    correctAnswer: '12000',
    inputPrefix: 'Số tiền mẹ cho:',
    inputSuffix: 'đồng',
    explanation:
      'Sau khi ăn sáng còn $\\dfrac{1}{3}$ số tiền; sau khi mua giấy màu còn một nửa của $\\dfrac{1}{3}$, tức $\\dfrac{1}{6}$ số tiền. Số tiền lúc đầu là: $2000 \\times 6 = 12\\,000$ đồng. (Ghi chú nguồn: Đề gốc thiếu câu hỏi; giải theo ý tìm số tiền mẹ cho.)',
  },
  {
    id: 'h02-06',
    examId: 'hay-bo-1',
    order: 16,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Đề 2 · Câu 6] Nếu $\\dfrac{3}{4}$ của $k$ phút là $45$ giây thì $k$ là:',
    correctAnswer: '1',
    inputPrefix: 'k =',
    explanation:
      '$k$ phút bằng $45 : 3 \\times 4 = 60$ giây $= 1$ phút. Vậy $k = 1$.',
  },
  {
    id: 'h02-07',
    examId: 'hay-bo-1',
    order: 17,
    type: 'fill',
    topic: 'operations',
    prompt:
      '[Đề 2 · Câu 7] Cho một phép chia có thương bằng $12$. Tìm số bị chia biết rằng nếu ta tăng thương lên $5$ đơn vị thì số bị chia tăng $665$ đơn vị.',
    correctAnswer: '1596',
    explanation:
      'Khi thương tăng thêm $5$ đơn vị, số bị chia tăng thêm $5$ lần số chia. Số chia là: $665 : 5 = 133$. Vì đây là phép chia hết, số bị chia là: $133 \\times 12 = 1596$.',
  },
  {
    id: 'h02-08',
    examId: 'hay-bo-1',
    order: 18,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Đề 2 · Câu 8] Tính diện tích vườn nhà ông biết rằng, ông để một nửa tổng diện tích trồng chuối, $\\dfrac{2}{3}$ diện tích còn lại trồng na, phần đất còn lại $30\\text{ m}^2$ để trồng cà.',
    correctAnswer: '180',
    inputSuffix: 'm²',
    explanation:
      'Sau khi trồng chuối còn $\\dfrac{1}{2}$ diện tích vườn. Đất trồng cà chiếm $\\dfrac{1}{3}$ của $\\dfrac{1}{2}$, tức $\\dfrac{1}{6}$ diện tích vườn. Diện tích vườn là: $30 \\times 6 = 180\\text{ m}^2$.',
  },
  {
    id: 'h02-09',
    examId: 'hay-bo-1',
    order: 19,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Đề 2 · Câu 9] Bác Tuấn có một cái ao hình chữ nhật diện tích là $180\\text{ m}^2$. Nay bác mở rộng theo chiều dài thêm $\\dfrac{2}{5}$ số đo độ dài của nó để ao vẫn là hình chữ nhật. Vậy cái ao mới của bác sẽ có diện tích là:',
    correctAnswer: '252',
    inputSuffix: 'm²',
    explanation:
      'Chiều dài mới bằng $1 + \\dfrac{2}{5} = \\dfrac{7}{5}$ chiều dài cũ, chiều rộng không đổi. Diện tích mới là: $180 \\times \\dfrac{7}{5} = 252\\text{ m}^2$.',
  },
  {
    id: 'h02-10',
    examId: 'hay-bo-1',
    order: 20,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Đề 2 · Câu 10] Có hai hộp kẹo, biết $\\dfrac{1}{5}$ số kẹo trong hộp thứ nhất bằng $\\dfrac{1}{3}$ số kẹo trong hộp thứ hai. Biết hộp thứ nhất hơn hộp thứ hai $46$ cái. Hỏi cả hai hộp có bao nhiêu cái kẹo?',
    correctAnswer: '184',
    inputSuffix: 'cái',
    explanation:
      'Số kẹo hộp thứ nhất gồm $5$ phần, hộp thứ hai gồm $3$ phần. Giá trị một phần: $46 : (5 - 3) = 23$ (cái). Tổng số kẹo cả hai hộp: $23 \\times (5 + 3) = 184$ (cái).',
  },
  {
    id: 'h02-11',
    examId: 'hay-bo-1',
    order: 21,
    type: 'mcq',
    topic: 'average',
    prompt:
      '[Đề 2 · Câu 11] Trung bình cộng của ba số bằng $35$. Biết tổng của số thứ nhất và số thứ hai là $60$, tổng của số thứ hai và số thứ ba là $65$. Ba số thứ nhất, thứ hai và thứ ba lần lượt là:',
    options: ['$40;\\; 20;\\; 25$', '$40;\\; 20;\\; 45$', '$25;\\; 20;\\; 40$', '$65;\\; 40;\\; 20$'],
    correctAnswer: 'B',
    explanation:
      'Tổng ba số là: $35 \\times 3 = 105$. Số thứ nhất là: $105 - 65 = 40$. Số thứ ba là: $105 - 60 = 45$. Số thứ hai là: $60 - 40 = 20$. Ba số lần lượt là $40;\\; 20;\\; 45$.',
  },

  // ===================== PHẦN 1: CỤM 03 (10 câu) =====================
  {
    id: 'h03-01',
    examId: 'hay-bo-1',
    order: 22,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 03 · Câu 1] $3\\text{ m}^2\\; 5\\text{ dm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '30500',
    inputSuffix: 'cm²',
    explanation:
      '$3\\text{ m}^2 = 30\\,000\\text{ cm}^2$; $5\\text{ dm}^2 = 500\\text{ cm}^2$. Tổng là: $30\\,000 + 500 = 30\\,500\\text{ cm}^2$.',
  },
  {
    id: 'h03-02',
    examId: 'hay-bo-1',
    order: 23,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 03 · Câu 2] $81\\text{ dm}^2\\; 5\\text{ cm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '8105',
    inputSuffix: 'cm²',
    explanation:
      '$81 \\times 100 + 5 = 8105\\text{ cm}^2$.',
  },
  {
    id: 'h03-03',
    examId: 'hay-bo-1',
    order: 24,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 03 · Câu 3] $65\\text{ m}^2\\; 4\\text{ dm}^2 = \\dots\\text{ dm}^2$',
    correctAnswer: '6504',
    inputSuffix: 'dm²',
    explanation:
      '$65 \\times 100 + 4 = 6504\\text{ dm}^2$.',
  },
  {
    id: 'h03-04',
    examId: 'hay-bo-1',
    order: 25,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 03 · Câu 4] Tìm số $\\overline{7a5b}$ biết số đó chia hết cho $2$; $5$ và $9$.',
    correctAnswer: '7650',
    explanation:
      'Chia hết cho cả $2$ và $5$ thì $b = 0$. Tổng các chữ số là $7 + a + 5 + 0 = 12 + a$, chia hết cho $9$ khi $a = 6$. Số cần tìm là $7650$.',
  },
  {
    id: 'h03-05',
    examId: 'hay-bo-1',
    order: 26,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 03 · Câu 5] Tính diện tích hình chữ nhật biết số đo chiều dài là $5\\text{ dm } 8\\text{ cm}$, chiều rộng là $25\\text{ cm}$. Diện tích hình chữ nhật đó là $\\dots\\text{ cm}^2$.',
    correctAnswer: '1450',
    inputSuffix: 'cm²',
    explanation:
      'Đổi $5\\text{ dm } 8\\text{ cm} = 58\\text{ cm}$. Diện tích hình chữ nhật là: $58 \\times 25 = 1450\\text{ cm}^2$.',
  },
  {
    id: 'h03-06',
    examId: 'hay-bo-1',
    order: 27,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 03 · Câu 6] Chu vi mảnh đất hình chữ nhật là $240\\text{ m}$. Biết chiều dài hơn chiều rộng $30\\text{ m}$. Diện tích hình chữ nhật là $\\dots\\text{ m}^2$.',
    correctAnswer: '3375',
    inputSuffix: 'm²',
    explanation:
      'Nửa chu vi: $240 : 2 = 120\\text{ m}$. Chiều dài: $(120 + 30) : 2 = 75\\text{ m}$. Chiều rộng: $120 - 75 = 45\\text{ m}$. Diện tích: $75 \\times 45 = 3375\\text{ m}^2$.',
  },
  {
    id: 'h03-07',
    examId: 'hay-bo-1',
    order: 28,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 03 · Câu 7] Tìm số $\\overline{1a5b}$ biết số đó chia hết cho $2$ và $9$ còn chia cho $5$ dư $1$.',
    correctAnswer: '1656',
    explanation:
      'Chia hết cho $2$ và chia cho $5$ dư $1$ nên chữ số tận cùng $b = 6$. Tổng các chữ số là $1 + a + 5 + 6 = 12 + a$, chia hết cho $9$ khi $a = 6$. Số cần tìm là $1656$.',
  },
  {
    id: 'h03-08',
    examId: 'hay-bo-1',
    order: 29,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 03 · Câu 8] Trung bình cộng số vở của $3$ bạn Nga, Hà, Huyền là $20$ quyển. Biết số vở của Nga là $18$ quyển và kém số vở của Hà $3$ quyển. Tính số vở của Huyền.',
    correctAnswer: '21',
    inputSuffix: 'quyển',
    explanation:
      'Tổng số vở của $3$ bạn: $20 \\times 3 = 60$ (quyển). Hà có $18 + 3 = 21$ (quyển). Huyền có: $60 - 18 - 21 = 21$ (quyển).',
  },
  {
    id: 'h03-09',
    examId: 'hay-bo-1',
    order: 30,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 03 · Câu 9] Tìm một số biết rằng nếu viết thêm một chữ số $5$ vào bên trái số đó ta được một số mới. Tổng của số mới và số đã cho là $6472$ đơn vị.',
    correctAnswer: '736',
    explanation:
      'Vì tổng bằng $6472$, số cũ phải có ba chữ số (nếu ít hơn thì tổng không tới $6472$, nếu nhiều hơn thì số mới ít nhất $50\\,000$). Số mới hơn số cũ $5000$ đơn vị. Số cũ là: $(6472 - 5000) : 2 = 736$.',
  },
  {
    id: 'h03-10',
    examId: 'hay-bo-1',
    order: 31,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 03 · Câu 10] Trung bình cộng số gạo đựng ở $3$ bao là $42\\text{ kg}$. Biết số gạo ở bao thứ nhất bằng $1$ nửa số gạo ở bao thứ hai và bằng $25\\text{ kg}$. Tính số gạo ở bao thứ ba.',
    correctAnswer: '51',
    inputSuffix: 'kg',
    explanation:
      'Tổng số gạo của $3$ bao: $42 \\times 3 = 126\\text{ kg}$. Bao thứ hai có: $25 \\times 2 = 50\\text{ kg}$. Bao thứ ba có: $126 - 25 - 50 = 51\\text{ kg}$.',
  },

  // ===================== PHẦN 2: CỤM 04 (10 câu) =====================
  {
    id: 'h04-01',
    examId: 'hay-bo-2',
    order: 1,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 04 · Câu 1] $123 \\times 12 + 456 =$',
    correctAnswer: '1932',
    explanation: '$123 \\times 12 + 456 = 1476 + 456 = 1932$.',
  },
  {
    id: 'h04-02',
    examId: 'hay-bo-2',
    order: 2,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 04 · Câu 2] $1875 : 2 + 125 : 2 =$',
    correctAnswer: '1000',
    explanation: '$(1875 + 125) : 2 = 2000 : 2 = 1000$.',
  },
  {
    id: 'h04-03',
    examId: 'hay-bo-2',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 04 · Câu 3] $634 \\times 11 - 634 =$',
    correctAnswer: '6340',
    explanation: '$634 \\times (11 - 1) = 634 \\times 10 = 6340$.',
  },
  {
    id: 'h04-04',
    examId: 'hay-bo-2',
    order: 4,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 04 · Câu 4] $34 \\times 11 + 66 \\times 11 =$',
    correctAnswer: '1100',
    explanation: '$(34 + 66) \\times 11 = 100 \\times 11 = 1100$.',
  },
  {
    id: 'h04-05',
    examId: 'hay-bo-2',
    order: 5,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 04 · Câu 5] Cho số $145$, số này sẽ gấp lên $\\dots$ lần nếu viết thêm chữ số $0$ vào bên phải số đó.',
    correctAnswer: '10',
    inputSuffix: 'lần',
    explanation:
      'Số $145$ viết thêm chữ số $0$ vào bên phải thành $1450$. Vì $1450 : 145 = 10$ nên số đó gấp lên $10$ lần.',
  },
  {
    id: 'h04-06',
    examId: 'hay-bo-2',
    order: 6,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[Cụm 04 · Câu 6] Cho dãy số: $2;\\; 4;\\; 6;\\; 8;\\; \\dots;\\; 1996;\\; 1998;\\; 2000$. Dãy đã cho có $\\dots$ số.',
    correctAnswer: '1000',
    inputSuffix: 'số',
    explanation:
      'Số các số hạng trong dãy cách đều $2$ đơn vị là: $(2000 - 2) : 2 + 1 = 1000$ (số).',
  },
  {
    id: 'h04-07',
    examId: 'hay-bo-2',
    order: 7,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 04 · Câu 7] Lớp 4A1 và lớp 4A2 góp tất cả được $93$ quyển truyện vào thư viện của trường. Trong đó lớp 4A2 góp được nhiều hơn lớp 4A1 là $15$ quyển. Hỏi lớp 4A2 góp được bao nhiêu quyển truyện?',
    correctAnswer: '54',
    inputSuffix: 'quyển',
    explanation:
      'Số quyển truyện lớp 4A2 góp được là: $(93 + 15) : 2 = 54$ (quyển).',
  },
  {
    id: 'h04-08',
    examId: 'hay-bo-2',
    order: 8,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 04 · Câu 8] Từ $3$ chữ số $5;\\; 7;\\; 3$ có thể lập được $\\dots$ số có $3$ chữ số khác nhau.',
    correctAnswer: '6',
    inputSuffix: 'số',
    explanation:
      'Có $3$ cách chọn chữ số hàng trăm, $2$ cách chọn hàng chục và $1$ cách chọn hàng đơn vị. Lập được $3 \\times 2 \\times 1 = 6$ (số).',
  },
  {
    id: 'h04-09',
    examId: 'hay-bo-2',
    order: 9,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 04 · Câu 9] Từ $1$ đến $2000$ có bao nhiêu số chẵn?',
    correctAnswer: '1000',
    inputSuffix: 'số',
    explanation:
      'Các số chẵn từ $1$ đến $2000$ là $2; 4; \\dots; 2000$. Số lượng là: $2000 : 2 = 1000$ (số).',
  },
  {
    id: 'h04-10',
    examId: 'hay-bo-2',
    order: 10,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 04 · Câu 10] Hải có một số nhãn vở. Hải cho Huy $\\dfrac{1}{4}$ số nhãn vở, cho Hà $12$ nhãn vở thì Hải còn lại $15$ nhãn vở. Hỏi lúc đầu Hải có bao nhiêu nhãn vở?',
    correctAnswer: '36',
    inputSuffix: 'nhãn vở',
    explanation:
      'Sau khi cho Huy, Hải còn $12 + 15 = 27$ nhãn vở, bằng $\\dfrac{3}{4}$ số nhãn vở ban đầu. Lúc đầu Hải có: $27 : 3 \\times 4 = 36$ (nhãn vở).',
  },

  // ===================== PHẦN 2: CỤM 05 (8 câu: 1–6, 8, 10) =====================
  {
    id: 'h05-01',
    examId: 'hay-bo-2',
    order: 11,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 05 · Câu 1] $34 \\times 11 + 66 \\times 11 =$',
    correctAnswer: '1100',
    explanation: '$(34 + 66) \\times 11 = 100 \\times 11 = 1100$.',
  },
  {
    id: 'h05-02',
    examId: 'hay-bo-2',
    order: 12,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 05 · Câu 2] $523 + 6 \\times 523 + 523 \\times 3 =$',
    correctAnswer: '5230',
    explanation: '$523 \\times (1 + 6 + 3) = 523 \\times 10 = 5230$.',
  },
  {
    id: 'h05-03',
    examId: 'hay-bo-2',
    order: 13,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 05 · Câu 3] $(34 + 66) \\times 5 \\times 20 =$',
    correctAnswer: '10000',
    explanation: '$(34 + 66) \\times (5 \\times 20) = 100 \\times 100 = 10\\,000$.',
  },
  {
    id: 'h05-04',
    examId: 'hay-bo-2',
    order: 14,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 05 · Câu 4] $8920 - 235 \\times 6 =$',
    correctAnswer: '7510',
    explanation: '$8920 - 235 \\times 6 = 8920 - 1410 = 7510$.',
  },
  {
    id: 'h05-05',
    examId: 'hay-bo-2',
    order: 15,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 05 · Câu 5] Số tròn chục liền trước số $400$ là:',
    correctAnswer: '390',
    explanation: 'Số tròn chục liền trước số $400$ là $400 - 10 = 390$.',
  },
  {
    id: 'h05-06',
    examId: 'hay-bo-2',
    order: 16,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[Cụm 05 · Câu 6] Cho dãy số: $2;\\; 4;\\; 6;\\; 8;\\; \\dots;\\; 1996;\\; 1998;\\; 2000$. Dãy đã cho có $\\dots$ số.',
    correctAnswer: '1000',
    inputSuffix: 'số',
    explanation: '$(2000 - 2) : 2 + 1 = 1000$ (số).',
  },
  {
    id: 'h05-08',
    examId: 'hay-bo-2',
    order: 17,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 05 · Câu 8] Tổng của số lẻ lớn nhất có ba chữ số và số nhỏ nhất có $3$ chữ số khác nhau là:',
    correctAnswer: '1101',
    explanation:
      'Số lẻ lớn nhất có ba chữ số là $999$. Số nhỏ nhất có ba chữ số khác nhau là $102$. Tổng là: $999 + 102 = 1101$.',
  },
  {
    id: 'h05-10',
    examId: 'hay-bo-2',
    order: 18,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 05 · Câu 10] Trong cuộc thi học sinh giỏi cấp trường, có $142$ thí sinh dự thi. Hỏi người ta phải dùng tất cả bao nhiêu chữ số để đánh số báo danh các thí sinh? (Giả sử đánh số báo danh từ $1$)',
    correctAnswer: '318',
    inputSuffix: 'chữ số',
    explanation:
      'Số báo danh từ $1$ đến $9$ dùng $9$ chữ số; từ $10$ đến $99$ dùng $90 \\times 2 = 180$ chữ số; từ $100$ đến $142$ dùng $43 \\times 3 = 129$ chữ số. Tổng cộng: $9 + 180 + 129 = 318$ (chữ số).',
  },

  // ===================== PHẦN 2: CỤM 06 (9 câu) =====================
  {
    id: 'h06-01',
    examId: 'hay-bo-2',
    order: 19,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 06 · Câu 1] Một hình bình hành có độ dài đáy là $6\\text{ cm}$, chiều cao là $4\\text{ cm}$. Diện tích hình bình hành là:',
    options: ['$24\\text{ cm}^2$', '$9\\text{ cm}^2$', '$10\\text{ cm}^2$', '$12\\text{ cm}^2$'],
    correctAnswer: 'A',
    explanation: 'Diện tích hình bình hành là: $6 \\times 4 = 24\\text{ cm}^2$.',
  },
  {
    id: 'h06-02',
    examId: 'hay-bo-2',
    order: 20,
    type: 'mcq',
    topic: 'operations',
    prompt: '[Cụm 06 · Câu 2] Cho biết: $517 \\times y = 151481$, giá trị đúng của $y$ là:',
    options: ['$193$', '$194$', '$283$', '$293$'],
    correctAnswer: 'D',
    explanation: '$y = 151481 : 517 = 293$. Kiểm tra: $517 \\times 293 = 151481$.',
  },
  {
    id: 'h06-03',
    examId: 'hay-bo-2',
    order: 21,
    type: 'mcq',
    topic: 'measurement',
    prompt: '[Cụm 06 · Câu 3] $912\\text{ m}^2 = \\dots\\text{ dm}^2$. Số thích hợp để điền:',
    options: ['$9120$', '$91200$', '$912000$', '$9120000$'],
    correctAnswer: 'B',
    explanation: 'Vì $1\\text{ m}^2 = 100\\text{ dm}^2$ nên $912\\text{ m}^2 = 912 \\times 100 = 91\\,200\\text{ dm}^2$.',
  },
  {
    id: 'h06-04',
    examId: 'hay-bo-2',
    order: 22,
    type: 'mcq',
    topic: 'measurement',
    prompt: '[Cụm 06 · Câu 4] $5000\\text{ dm}^2 = \\dots\\text{ m}^2$. Số thích hợp để điền:',
    options: ['$50$', '$500$', '$5000$', '$50000$'],
    correctAnswer: 'A',
    explanation: '$5000 : 100 = 50\\text{ m}^2$.',
  },
  {
    id: 'h06-05',
    examId: 'hay-bo-2',
    order: 23,
    type: 'mcq',
    topic: 'numbers',
    prompt: '[Cụm 06 · Câu 5] Số có chữ số hàng đơn vị là $4$ hoặc $9$ chia cho $5$ có số dư là:',
    options: ['$1$', '$2$', '$3$', '$4$'],
    correctAnswer: 'D',
    explanation: 'Mọi số có chữ số tận cùng là $4$ hoặc $9$ khi chia cho $5$ đều dư $4$.',
  },
  {
    id: 'h06-06',
    examId: 'hay-bo-2',
    order: 24,
    type: 'mcq',
    topic: 'numbers',
    prompt: '[Cụm 06 · Câu 6] Trong các số $3451;\\; 2050;\\; 2229;\\; 66816$, số chia hết cho $9$ là:',
    options: ['$3451$', '$2050$', '$2229$', '$66816$'],
    correctAnswer: 'D',
    explanation:
      'Tổng các chữ số lần lượt là $13;\\; 7;\\; 15$ và $27$. Chỉ có $27$ chia hết cho $9$ nên số cần chọn là $66816$.',
  },
  {
    id: 'h06-07',
    examId: 'hay-bo-2',
    order: 25,
    type: 'mcq',
    topic: 'numbers',
    prompt: '[Cụm 06 · Câu 7] Kết luận nào sau đây là sai?',
    options: [
      'Mọi số chia hết cho $9$ thì chia hết cho $3$',
      'Mọi số chia hết cho $3$ thì chia hết cho $9$',
      'Mọi số chia hết cho $10$ thì chia hết cho $5$',
      'Mọi số chia hết cho $10$ thì chia hết cho $2$',
    ],
    correctAnswer: 'B',
    explanation:
      'Kết luận sai là "Mọi số chia hết cho $3$ thì chia hết cho $9$". Ví dụ số $3$ chia hết cho $3$ nhưng không chia hết cho $9$.',
  },
  {
    id: 'h06-08',
    examId: 'hay-bo-2',
    order: 26,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Cụm 06 · Câu 8] Người ta trồng cây ở hai bên của một quãng đường dài $900\\text{ m}$. Biết rằng cây nọ cách cây kia $15\\text{ m}$ và mỗi đầu đường đều có cây. Số cây cần:',
    options: ['$120$', '$60$', '$122$', '$121$'],
    correctAnswer: 'C',
    explanation:
      'Mỗi bên đường có $900 : 15 + 1 = 61$ (cây). Trồng cả hai bên đường cần: $61 \\times 2 = 122$ (cây).',
  },
  {
    id: 'h06-09',
    examId: 'hay-bo-2',
    order: 27,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 06 · Câu 9] Trong hình trên, biết diện tích hình chữ nhật $ABCD$ là $168\\text{ cm}^2$. Chiều rộng $AD$ là $8\\text{ cm}$, độ dài đoạn $AM$ là $5\\text{ cm}$. Diện tích hình bình hành $MBNC$ là:',
    diagram: {
      kind: 'rect-parallelogram-mbnd',
      caption: 'Hình chữ nhật ABCD có AD = 8 cm, AM = 5 cm và hình bình hành MBND',
    },
    options: ['$128\\text{ cm}^2$', '$40\\text{ cm}^2$', '$21\\text{ cm}^2$', '$40\\text{ cm}^2$'],
    correctAnswer: 'A',
    explanation:
      'Chiều dài $AB = 168 : 8 = 21\\text{ cm}$. Độ dài đáy $MB = 21 - 5 = 16\\text{ cm}$. Hình bình hành trong hình có đáy $MB$ và chiều cao $AD = 8\\text{ cm}$ nên diện tích là $16 \\times 8 = 128\\text{ cm}^2$. (Lưu ý nguồn: tên $MBNC$ trong đề gốc không đúng thứ tự đỉnh, hình thể hiện $MBND$.)',
  },

  // ===================== PHẦN 3: CỤM 07 (9 câu: 1–8, 10) =====================
  {
    id: 'h07-01',
    examId: 'hay-bo-3',
    order: 1,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 07 · Câu 1] Tìm $a$, biết: $451 < a < 460$ và $a$ là số chia hết cho $9$.',
    correctAnswer: '459',
    inputPrefix: 'a =',
    explanation:
      'Các bội liên tiếp của $9$ gần đó là $450;\\; 459;\\; 468$. Chỉ có $459$ nằm giữa $451$ và $460$.',
  },
  {
    id: 'h07-02',
    examId: 'hay-bo-3',
    order: 2,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 07 · Câu 2] $485 \\times 9 + 485 =$',
    correctAnswer: '4850',
    explanation: '$485 \\times (9 + 1) = 485 \\times 10 = 4850$.',
  },
  {
    id: 'h07-03',
    examId: 'hay-bo-3',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 07 · Câu 3] $108 \\times 73 + 108 \\times 27 =$',
    correctAnswer: '10800',
    explanation: '$108 \\times (73 + 27) = 108 \\times 100 = 10\\,800$.',
  },
  {
    id: 'h07-04',
    examId: 'hay-bo-3',
    order: 4,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 07 · Câu 4] $7\\text{ dm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '700',
    inputSuffix: 'cm²',
    explanation: '$7 \\times 100 = 700\\text{ cm}^2$.',
  },
  {
    id: 'h07-05',
    examId: 'hay-bo-3',
    order: 5,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 07 · Câu 5] Tìm $a$: $45 \\times a - 45 \\times 45 = 495$',
    correctAnswer: '56',
    inputPrefix: 'a =',
    explanation:
      '$45 \\times (a - 45) = 495$ nên $a - 45 = 495 : 45 = 11$. Vậy $a = 45 + 11 = 56$.',
  },
  {
    id: 'h07-06',
    examId: 'hay-bo-3',
    order: 6,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 07 · Câu 6] Tìm $a$: $256 \\times a + 256 \\times 71 = 25600$',
    correctAnswer: '29',
    inputPrefix: 'a =',
    explanation:
      '$256 \\times (a + 71) = 25\\,600$ nên $a + 71 = 100$. Vậy $a = 100 - 71 = 29$.',
  },
  {
    id: 'h07-07',
    examId: 'hay-bo-3',
    order: 7,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 07 · Câu 7] Điền số thích hợp vào chỗ chấm: $\\overline{5a} + \\overline{a5} = (5 + a) \\times \\dots$',
    correctAnswer: '11',
    explanation:
      'Hiểu $\\overline{5a}$ và $\\overline{a5}$ là các số có hai chữ số: $50 + a + 10 \\times a + 5 = 55 + 11 \\times a = (5 + a) \\times 11$. Số cần điền là $11$.',
  },
  {
    id: 'h07-08',
    examId: 'hay-bo-3',
    order: 8,
    type: 'fill',
    topic: 'numbers',
    prompt: '[Cụm 07 · Câu 8] Có bao nhiêu số lẻ có $4$ chữ số đều chia hết cho $9$?',
    correctAnswer: '500',
    inputSuffix: 'số',
    explanation:
      'Số lẻ nhỏ nhất có bốn chữ số chia hết cho $9$ là $1017$; số lớn nhất là $9999$. Hai số liên tiếp hơn kém nhau $18$ đơn vị. Số lượng: $(9999 - 1017) : 18 + 1 = 500$ (số).',
  },
  {
    id: 'h07-10',
    examId: 'hay-bo-3',
    order: 9,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 07 · Câu 10] Biết trung bình cộng của $2$ số bằng $3009$ và nếu viết thêm chữ số $5$ vào đằng trước số bé ta được số lớn. Tìm số lớn.',
    correctAnswer: '5509',
    explanation:
      'Tổng hai số là: $3009 \\times 2 = 6018$. Số bé có ba chữ số (nếu ít hơn thì tổng nhỏ hơn $6018$, nhiều hơn thì tổng lớn hơn). Số lớn hơn số bé $5000$. Số lớn là: $(6018 + 5000) : 2 = 5509$.',
  },

  // ===================== PHẦN 3: CỤM 08 (10 câu) =====================
  {
    id: 'h08-01',
    examId: 'hay-bo-3',
    order: 10,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 08 · Câu 1] Bớt $\\dfrac{1}{4}$ từ $1$ ta được:',
    options: ['$\\dfrac{3}{4}$', '$\\dfrac{1}{2}$', '$\\dfrac{1}{4}$', '$1$'],
    correctAnswer: 'A',
    explanation: '$1 - \\dfrac{1}{4} = \\dfrac{3}{4}$.',
  },
  {
    id: 'h08-02',
    examId: 'hay-bo-3',
    order: 11,
    type: 'mcq',
    topic: 'measurement',
    prompt: '[Cụm 08 · Câu 2] Đổi $107$ phút $= \\dots$ giờ $\\dots$ phút, kết quả là:',
    options: ['$10$ giờ $7$ phút', '$1$ giờ $47$ phút', '$1$ giờ $17$ phút', '$1$ giờ $7$ phút'],
    correctAnswer: 'B',
    explanation: 'Vì $107 = 60 + 47$ nên $107$ phút $= 1$ giờ $47$ phút.',
  },
  {
    id: 'h08-03',
    examId: 'hay-bo-3',
    order: 12,
    type: 'mcq',
    topic: 'fractions',
    prompt: '[Cụm 08 · Câu 3] Tổng của $\\dfrac{2}{7}$ và $\\dfrac{4}{5}$ là:',
    options: ['$\\dfrac{6}{12}$', '$\\dfrac{38}{35}$', '$\\dfrac{6}{35}$', '$\\dfrac{18}{35}$'],
    correctAnswer: 'B',
    explanation: '$\\dfrac{2}{7} + \\dfrac{4}{5} = \\dfrac{10}{35} + \\dfrac{28}{35} = \\dfrac{38}{35}$.',
  },
  {
    id: 'h08-04',
    examId: 'hay-bo-3',
    order: 13,
    type: 'mcq',
    topic: 'average',
    prompt:
      '[Cụm 08 · Câu 4] Trung bình cộng của các số trong dãy: $1;\\; 4;\\; 7;\\; 10;\\; \\dots;\\; 43$ là:',
    options: ['$20$', '$21$', '$22$', '$23$'],
    correctAnswer: 'C',
    explanation: 'Đây là dãy cách đều $3$ đơn vị nên trung bình cộng bằng $(1 + 43) : 2 = 22$.',
  },
  {
    id: 'h08-05',
    examId: 'hay-bo-3',
    order: 14,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 08 · Câu 5] Tìm $y$ biết: $28 + y \\times 3 + 325 = 325 + 28 + 27 \\times 3$',
    correctAnswer: '27',
    inputPrefix: 'y =',
    explanation:
      'Bỏ các số hạng giống nhau ở hai vế ta được $y \\times 3 = 27 \\times 3$. Vậy $y = 27$.',
  },
  {
    id: 'h08-06',
    examId: 'hay-bo-3',
    order: 15,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 08 · Câu 6] $662 \\times 31 + 69 \\times 662 =$',
    correctAnswer: '66200',
    explanation: '$662 \\times (31 + 69) = 662 \\times 100 = 66\\,200$.',
  },
  {
    id: 'h08-07',
    examId: 'hay-bo-3',
    order: 16,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 08 · Câu 7] Tìm $y$ biết: $y \\times (233 + 327) = 327 \\times 99 + 99 \\times 233$',
    correctAnswer: '99',
    inputPrefix: 'y =',
    explanation:
      'Vế phải bằng $99 \\times (327 + 233)$. Hai tổng trong ngoặc bằng nhau nên $y = 99$.',
  },
  {
    id: 'h08-08',
    examId: 'hay-bo-3',
    order: 17,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 08 · Câu 8] Một hình chữ nhật có diện tích $12\\text{ cm}^2$. Nếu kéo dài chiều rộng thêm $\\dfrac{1}{3}$ số đo độ dài của nó và giữ nguyên chiều dài thì được một hình vuông. Tính diện tích hình vuông.',
    correctAnswer: '16',
    inputSuffix: 'cm²',
    explanation:
      'Chiều rộng mới gấp $1 + \\dfrac{1}{3} = \\dfrac{4}{3}$ chiều rộng cũ, chiều dài không đổi. Diện tích hình vuông là: $12 \\times \\dfrac{4}{3} = 16\\text{ cm}^2$.',
  },
  {
    id: 'h08-09',
    examId: 'hay-bo-3',
    order: 18,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 08 · Câu 9] Tính: $\\dfrac{10}{3} : \\dfrac{1}{6} : \\dfrac{5}{9}$',
    correctAnswer: '36',
    explanation:
      '$\\dfrac{10}{3} : \\dfrac{1}{6} : \\dfrac{5}{9} = \\dfrac{10}{3} \\times 6 \\times \\dfrac{9}{5} = 36$.',
  },
  {
    id: 'h08-10',
    examId: 'hay-bo-3',
    order: 19,
    type: 'fill',
    topic: 'fractions',
    prompt: '[Cụm 08 · Câu 10] Tính: $\\dfrac{1}{3} \\times 16 : \\dfrac{8}{3}$',
    correctAnswer: '2',
    explanation:
      '$\\dfrac{1}{3} \\times 16 : \\dfrac{8}{3} = \\dfrac{16}{3} \\times \\dfrac{3}{8} = 2$.',
  },

  // ===================== PHẦN 3: CỤM 09 (10 câu) =====================
  {
    id: 'h09-01',
    examId: 'hay-bo-3',
    order: 20,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 09 · Câu 1] Phân số thích hợp để viết vào chỗ chấm của $\\dfrac{3}{4} \\times \\left(\\dfrac{2}{5} + \\dfrac{5}{7}\\right) = \\dfrac{3}{4} \\times \\dfrac{2}{5} + \\dfrac{5}{7} \\times \\dots$',
    options: ['$\\dfrac{2}{5}$', '$\\dfrac{3}{4}$', '$\\dfrac{5}{2}$', '$\\dfrac{5}{24}$'],
    correctAnswer: 'B',
    explanation:
      'Theo tính chất phân phối của phép nhân đối với phép cộng: $\\dfrac{3}{4} \\times \\left(\\dfrac{2}{5} + \\dfrac{5}{7}\\right) = \\dfrac{3}{4} \\times \\dfrac{2}{5} + \\dfrac{5}{7} \\times \\dfrac{3}{4}$.',
  },
  {
    id: 'h09-02',
    examId: 'hay-bo-3',
    order: 21,
    type: 'mcq',
    topic: 'operations',
    prompt: '[Cụm 09 · Câu 2] $234 \\times 5 + 234 \\times 2 + 234 \\times 3 = ?$',
    options: ['$1170$', '$1638$', '$2106$', '$2340$'],
    correctAnswer: 'D',
    explanation: '$234 \\times (5 + 2 + 3) = 234 \\times 10 = 2340$.',
  },
  {
    id: 'h09-03',
    examId: 'hay-bo-3',
    order: 22,
    type: 'mcq',
    topic: 'measurement',
    prompt: '[Cụm 09 · Câu 3] Phép tính nào dưới đây có kết quả lớn hơn $10\\text{ km}$?',
    options: [
      '$5000\\text{ m} + 4990\\text{ m}$',
      '$16\\text{ km} - 5320\\text{ m}$',
      '$100\\text{ km} : 10$',
      '$3203\\text{ m} \\times 2$',
    ],
    correctAnswer: 'B',
    explanation:
      'Đổi $10\\text{ km} = 10\\,000\\text{ m}$. Các kết quả lần lượt là $9990\\text{ m}$; $10\\,680\\text{ m}$; $10\\,000\\text{ m}$; $6406\\text{ m}$. Chỉ có $16\\text{ km} - 5320\\text{ m} = 10\\,680\\text{ m} > 10\\text{ km}$.',
  },
  {
    id: 'h09-04',
    examId: 'hay-bo-3',
    order: 23,
    type: 'mcq',
    topic: 'word-problems',
    prompt:
      '[Cụm 09 · Câu 4] Tổng số tuổi của hai anh em là $18$ tuổi. Biết rằng $\\dfrac{2}{3}$ số tuổi của em bằng $\\dfrac{1}{3}$ số tuổi của anh. Tính tuổi mỗi người.',
    options: [
      'Anh $10$ tuổi, em $8$ tuổi',
      'Anh $11$ tuổi, em $7$ tuổi',
      'Anh $12$ tuổi, em $6$ tuổi',
      'Anh $15$ tuổi, em $3$ tuổi',
    ],
    correctAnswer: 'C',
    explanation:
      'Vì $\\dfrac{2}{3}$ tuổi em bằng $\\dfrac{1}{3}$ tuổi anh nên tuổi anh gấp $2$ lần tuổi em. Tuổi em là: $18 : 3 = 6$ (tuổi). Tuổi anh là: $6 \\times 2 = 12$ (tuổi).',
  },
  {
    id: 'h09-05',
    examId: 'hay-bo-3',
    order: 24,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 09 · Câu 5] Tổng số tuổi bố và tuổi con bằng $46$. Nếu tăng tuổi con lên $4$ tuổi thì tuổi con bằng $\\dfrac{1}{4}$ tuổi bố. Hỏi bố hơn con bao nhiêu tuổi?',
    correctAnswer: '34',
    inputSuffix: 'tuổi',
    explanation:
      'Tổng số tuổi sau khi tăng tuổi con là: $46 + 4 = 50$ (tuổi). Tuổi bố: $50 : 5 \\times 4 = 40$ (tuổi). Tuổi con thật: $46 - 40 = 6$ (tuổi). Bố hơn con: $40 - 6 = 34$ (tuổi).',
  },
  {
    id: 'h09-06',
    examId: 'hay-bo-3',
    order: 25,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 09 · Câu 6] $662 \\times 31 + 69 \\times 662 =$',
    correctAnswer: '66200',
    explanation: '$662 \\times (31 + 69) = 66\\,200$.',
  },
  {
    id: 'h09-07',
    examId: 'hay-bo-3',
    order: 26,
    type: 'fill',
    topic: 'average',
    prompt: '[Cụm 09 · Câu 7] Tìm trung bình cộng của các số sau: $42;\\; 68;\\; 43;\\; 56;\\; 71$.',
    correctAnswer: '56',
    explanation: '$(42 + 68 + 43 + 56 + 71) : 5 = 280 : 5 = 56$.',
  },
  {
    id: 'h09-08',
    examId: 'hay-bo-3',
    order: 27,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 09 · Câu 8] Cho phân số $\\dfrac{161}{104}$. Hãy tìm một số tự nhiên sao cho khi lấy tử số của phân số đã cho trừ đi số đó và giữ nguyên mẫu số thì được phân số mới có giá trị bằng $\\dfrac{19}{13}$.',
    correctAnswer: '9',
    explanation:
      'Quy đồng mẫu số: $\\dfrac{19}{13} = \\dfrac{152}{104}$. Tử số phải giảm đi: $161 - 152 = 9$.',
  },
  {
    id: 'h09-09',
    examId: 'hay-bo-3',
    order: 28,
    type: 'fill',
    topic: 'logic-time',
    prompt:
      '[Cụm 09 · Câu 9] Từ $8$ giờ sáng đến $5$ giờ chiều cùng ngày kim giờ và kim phút gặp nhau mấy lần?',
    correctAnswer: '8',
    inputSuffix: 'lần',
    explanation:
      'Hai kim gặp nhau sau mỗi $\\dfrac{720}{11}$ phút. Từ $0$ giờ, các lần gặp có thời điểm là bội của $\\dfrac{720}{11}$ phút. Trong khoảng từ $480$ đến $1020$ phút (tức $8$ giờ đến $17$ giờ), các bội thứ $8$ đến thứ $15$ nằm trong khoảng này. Vậy có $15 - 8 + 1 = 8$ (lần).',
  },
  {
    id: 'h09-10',
    examId: 'hay-bo-3',
    order: 29,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 09 · Câu 10] Cho một hình chữ nhật có diện tích $24\\text{ cm}^2$. Tăng chiều rộng thêm $\\dfrac{2}{3}$ số đo độ dài của nó và giữ nguyên chiều dài thì được một hình chữ nhật mới. Tính diện tích hình chữ nhật sau khi mở rộng.',
    correctAnswer: '40',
    inputSuffix: 'cm²',
    explanation:
      'Diện tích mới bằng: $24 \\times \\left(1 + \\dfrac{2}{3}\\right) = 24 \\times \\dfrac{5}{3} = 40\\text{ cm}^2$.',
  },

  // ===================== PHẦN 4: CỤM 10 (9 câu: 1–4, 6–10) =====================
  {
    id: 'h10-01',
    examId: 'hay-bo-4',
    order: 1,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 10 · Câu 1] $376 \\times 4 + 376 \\times 6 =$',
    correctAnswer: '3760',
    explanation: '$376 \\times (4 + 6) = 376 \\times 10 = 3760$.',
  },
  {
    id: 'h10-02',
    examId: 'hay-bo-4',
    order: 2,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 10 · Câu 2] $48 \\times 5 : 2 \\times 4 =$',
    correctAnswer: '480',
    explanation: 'Tính từ trái sang phải: $48 \\times 5 : 2 \\times 4 = 240 : 2 \\times 4 = 120 \\times 4 = 480$.',
  },
  {
    id: 'h10-03',
    examId: 'hay-bo-4',
    order: 3,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 10 · Câu 3] $444 \\times 31 + 69 \\times 444 =$',
    correctAnswer: '44400',
    explanation: '$444 \\times (31 + 69) = 444 \\times 100 = 44\\,400$.',
  },
  {
    id: 'h10-04',
    examId: 'hay-bo-4',
    order: 4,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 10 · Câu 4] $4\\text{ hm } 5\\text{ m} + 5\\text{ km } 3\\text{ dm} = \\dots\\text{ dm}$',
    correctAnswer: '54053',
    inputSuffix: 'dm',
    explanation:
      '$4\\text{ hm } 5\\text{ m} = 4050\\text{ dm}$; $5\\text{ km } 3\\text{ dm} = 50\\,003\\text{ dm}$. Tổng là: $4050 + 50\\,003 = 54\\,053\\text{ dm}$.',
  },
  {
    id: 'h10-06',
    examId: 'hay-bo-4',
    order: 5,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 10 · Câu 6] $37\\text{ cm}^2 + 82\\text{ dm}^2 = \\dots\\text{ cm}^2$',
    correctAnswer: '8237',
    inputSuffix: 'cm²',
    explanation: '$82\\text{ dm}^2 = 8200\\text{ cm}^2$. Tổng là: $37 + 8200 = 8237\\text{ cm}^2$.',
  },
  {
    id: 'h10-07',
    examId: 'hay-bo-4',
    order: 6,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 10 · Câu 7] $555 \\times 3 + 555 \\times 8 - 555 =$',
    correctAnswer: '5550',
    explanation: '$555 \\times (3 + 8 - 1) = 555 \\times 10 = 5550$.',
  },
  {
    id: 'h10-08',
    examId: 'hay-bo-4',
    order: 7,
    type: 'fill',
    topic: 'word-problems',
    prompt:
      '[Cụm 10 · Câu 8] Năm nay con ít hơn mẹ $24$ tuổi và tuổi con bằng $\\dfrac{1}{4}$ tuổi mẹ. Hỏi hai năm nữa con bao nhiêu tuổi?',
    correctAnswer: '10',
    inputSuffix: 'tuổi',
    explanation:
      'Mẹ hơn con $4 - 1 = 3$ phần, ứng với $24$ tuổi. Tuổi con hiện nay là: $24 : 3 = 8$ (tuổi). Hai năm nữa tuổi con là: $8 + 2 = 10$ (tuổi).',
  },
  {
    id: 'h10-09',
    examId: 'hay-bo-4',
    order: 8,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 10 · Câu 9] Số nhỏ nhất có $3$ chữ số mà chia cho $2;\\; 3;\\; 4;\\; 5$ và $6$ đều dư $1$ là số:',
    correctAnswer: '121',
    explanation:
      'Số cần tìm trừ đi $1$ chia hết cho $2;\\; 3;\\; 4;\\; 5;\\; 6$, tức chia hết cho $60$. Bội nhỏ nhất của $60$ để cộng $1$ được số có ba chữ số là $120$. Số cần tìm là: $120 + 1 = 121$.',
  },
  {
    id: 'h10-10',
    examId: 'hay-bo-4',
    order: 9,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 10 · Câu 10] Hiệu hai số là $81$. Nếu xóa bỏ chữ số $9$ của hàng đơn vị của số lớn ta được số nhỏ. Tìm tổng của hai số đó.',
    correctAnswer: '97',
    explanation:
      'Khi viết chữ số $9$ vào bên phải số bé, số lớn bằng $10$ lần số bé cộng $9$. Vậy $9$ lần số bé cộng $9$ bằng $81$. Số bé: $(81 - 9) : 9 = 8$. Số lớn: $89$. Tổng hai số: $8 + 89 = 97$.',
  },

  // ===================== PHẦN 4: CỤM 11 (8 câu: 3–10) =====================
  {
    id: 'h11-03',
    examId: 'hay-bo-4',
    order: 10,
    type: 'mcq',
    topic: 'fractions',
    prompt:
      '[Cụm 11 · Câu 3] Một cái bình chứa $\\dfrac{5}{6}$ lít sữa, một cái chai chứa $\\dfrac{2}{3}$ lít sữa. Hỏi chai chứa ít hơn bình bao nhiêu lít sữa?',
    options: ['$\\dfrac{1}{3}$ lít', '$\\dfrac{1}{6}$ lít', '$\\dfrac{7}{9}$ lít', '$1$ lít'],
    correctAnswer: 'B',
    explanation: '$\\dfrac{5}{6} - \\dfrac{2}{3} = \\dfrac{5}{6} - \\dfrac{4}{6} = \\dfrac{1}{6}$ (lít).',
  },
  {
    id: 'h11-04',
    examId: 'hay-bo-4',
    order: 11,
    type: 'mcq',
    topic: 'geometry',
    prompt:
      '[Cụm 11 · Câu 4] Một hình chữ nhật có chu vi gấp $6$ lần chiều rộng. Chiều dài hơn chiều rộng $25\\text{ cm}$. Diện tích hình chữ nhật là:',
    options: ['$36\\text{ cm}^2$', '$150\\text{ cm}^2$', '$1250\\text{ cm}^2$', '$3750\\text{ cm}^2$'],
    correctAnswer: 'C',
    explanation:
      'Nửa chu vi gấp $3$ lần chiều rộng nên chiều dài gấp $2$ lần chiều rộng. Hiệu là $1$ phần $= 25\\text{ cm}$. Chiều dài: $50\\text{ cm}$. Diện tích: $25 \\times 50 = 1250\\text{ cm}^2$.',
  },
  {
    id: 'h11-05',
    examId: 'hay-bo-4',
    order: 12,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 11 · Câu 5] $\\dfrac{3}{2}$ của $X$ ngày là $36$ giờ thì $X$ là:',
    correctAnswer: '1',
    inputPrefix: 'X =',
    explanation:
      'Ta có $36$ giờ $= \\dfrac{3}{2}$ ngày, hay $36 : 3 \\times 2 = 24$ giờ $= 1$ ngày. Vậy $X = 1$.',
  },
  {
    id: 'h11-06',
    examId: 'hay-bo-4',
    order: 13,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 11 · Câu 6] Hình chữ nhật có chu vi $\\dfrac{6}{5}\\text{ m}$, chiều dài $4\\text{ dm}$. Chiều rộng hình chữ nhật là $\\dots\\text{ dm}$.',
    correctAnswer: '2',
    inputSuffix: 'dm',
    explanation:
      'Đổi $\\dfrac{6}{5}\\text{ m} = 12\\text{ dm}$. Nửa chu vi là $6\\text{ dm}$. Chiều rộng: $6 - 4 = 2\\text{ dm}$.',
  },
  {
    id: 'h11-07',
    examId: 'hay-bo-4',
    order: 14,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 11 · Câu 7] Hình chữ nhật có chiều dài $\\dfrac{18}{7}\\text{ dm}$, chiều rộng $\\dfrac{7}{6}\\text{ dm}$. Tính diện tích hình chữ nhật.',
    correctAnswer: '3',
    inputSuffix: 'dm²',
    explanation: '$\\dfrac{18}{7} \\times \\dfrac{7}{6} = 3\\text{ dm}^2$.',
  },
  {
    id: 'h11-08',
    examId: 'hay-bo-4',
    order: 15,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 11 · Câu 8] Hai vòi nước cùng chảy vào bể không có nước. Vòi thứ nhất mỗi giờ được $\\dfrac{1}{5}$ bể. Vòi thứ hai mỗi giờ chảy được $\\dfrac{2}{7}$ bể. Sau $1$ giờ người ta đóng vòi thứ hai lại. Tính lượng nước vòi $1$ cần tiếp tục chảy để bể đầy biết rằng bể đó chứa được $140$ lít nước.',
    correctAnswer: '72',
    inputSuffix: 'lít',
    explanation:
      'Sau $1$ giờ, hai vòi chảy được: $\\dfrac{1}{5} + \\dfrac{2}{7} = \\dfrac{17}{35}$ (bể). Phần bể còn lại: $1 - \\dfrac{17}{35} = \\dfrac{18}{35}$ (bể). Lượng nước vòi $1$ cần chảy thêm: $140 \\times \\dfrac{18}{35} = 72$ (lít).',
  },
  {
    id: 'h11-09',
    examId: 'hay-bo-4',
    order: 16,
    type: 'fill',
    topic: 'average',
    prompt:
      '[Cụm 11 · Câu 9] Nếu An cho Bình $14$ hòn bi thì số bi của $2$ bạn bằng nhau. Biết trung bình cộng số bi của An và Bình là $56$ viên. Tìm số bi của An.',
    correctAnswer: '70',
    inputSuffix: 'viên',
    explanation:
      'Tổng số bi không đổi. Sau khi An cho Bình $14$ viên, hai bạn bằng nhau và mỗi bạn có đúng bằng trung bình cộng là $56$ viên. Lúc đầu An có: $56 + 14 = 70$ (viên).',
  },
  {
    id: 'h11-10',
    examId: 'hay-bo-4',
    order: 17,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 11 · Câu 10] Tìm một số có $3$ chữ số biết rằng nếu xóa chữ số $0$ ở bên phải số đó ta được một số mới kém số đã cho $504$ đơn vị.',
    correctAnswer: '560',
    explanation:
      'Xóa chữ số $0$ ở bên phải làm số cũ giảm đi $9$ lần số mới. Số mới là: $504 : 9 = 56$. Số ban đầu là: $56 \\times 10 = 560$.',
  },

  // ===================== PHẦN 4: CỤM 12 (10 câu: 1, 2, 4, 3, 5–10) =====================
  {
    id: 'h12-01',
    examId: 'hay-bo-4',
    order: 18,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 12 · Câu 1] Một hình chữ nhật có chu vi bằng $180\\text{ m}$. Chiều dài gấp rưỡi chiều rộng. Tính diện tích hình chữ nhật.',
    correctAnswer: '1944',
    inputSuffix: 'm²',
    explanation:
      'Nửa chu vi: $180 : 2 = 90\\text{ m}$. Chiều dài $3$ phần, chiều rộng $2$ phần. Chiều rộng: $90 : 5 \\times 2 = 36\\text{ m}$; chiều dài: $54\\text{ m}$. Diện tích: $54 \\times 36 = 1944\\text{ m}^2$.',
  },
  {
    id: 'h12-02',
    examId: 'hay-bo-4',
    order: 19,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 12 · Câu 2] Tính: $320 : (64 : 2) - 2 \\times 5 + 1900$',
    correctAnswer: '1900',
    explanation: '$320 : 32 - 10 + 1900 = 10 - 10 + 1900 = 1900$.',
  },
  {
    id: 'h12-04',
    examId: 'hay-bo-4',
    order: 20,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 12 · Câu 4] $2$ giờ $10$ phút $- 1$ giờ $15$ phút $= \\dots$ phút',
    correctAnswer: '55',
    inputSuffix: 'phút',
    explanation:
      '$2$ giờ $10$ phút $= 130$ phút; $1$ giờ $15$ phút $= 75$ phút. Hiệu: $130 - 75 = 55$ (phút).',
  },
  {
    id: 'h12-03',
    examId: 'hay-bo-4',
    order: 21,
    type: 'fill',
    topic: 'measurement',
    prompt:
      '[Cụm 12 · Câu 3] Một chiếc thuyền chở $36$ thùng hàng. Mỗi thùng hàng nặng $\\dfrac{5}{9}$ tạ. Hỏi chiếc thuyền đó chở bao nhiêu tấn hàng?',
    correctAnswer: '2',
    inputSuffix: 'tấn',
    explanation:
      'Khối lượng hàng chở được là: $36 \\times \\dfrac{5}{9} = 20$ (tạ). Đổi $20$ tạ $= 2$ tấn.',
  },
  {
    id: 'h12-05',
    examId: 'hay-bo-4',
    order: 22,
    type: 'fill',
    topic: 'numbers',
    prompt:
      '[Cụm 12 · Câu 5] Tìm một số có $2$ chữ số biết rằng nếu viết thêm chữ số $0$ vào bên phải số đó ta được một số hơn số đã cho $504$ đơn vị.',
    correctAnswer: '56',
    explanation:
      'Thêm chữ số $0$ vào bên phải làm số mới gấp $10$ lần số ban đầu. Số ban đầu là: $504 : (10 - 1) = 56$.',
  },
  {
    id: 'h12-06',
    examId: 'hay-bo-4',
    order: 23,
    type: 'fill',
    topic: 'operations',
    prompt: '[Cụm 12 · Câu 6] Tính: $16 \\times 2 + 8 \\times 4 + 32 \\times 3$',
    correctAnswer: '160',
    explanation: '$16 \\times 2 + 8 \\times 4 + 32 \\times 3 = 32 + 32 + 96 = 160$.',
  },
  {
    id: 'h12-07',
    examId: 'hay-bo-4',
    order: 24,
    type: 'fill',
    topic: 'measurement',
    prompt: '[Cụm 12 · Câu 7] $3\\text{ yến } 6\\text{ hg} + 44\\text{ g} = \\dots\\text{ g}$',
    correctAnswer: '30644',
    inputSuffix: 'g',
    explanation:
      '$3\\text{ yến} = 30\\,000\\text{ g}$; $6\\text{ hg} = 600\\text{ g}$. Tổng: $30\\,000 + 600 + 44 = 30\\,644\\text{ g}$.',
  },
  {
    id: 'h12-08',
    examId: 'hay-bo-4',
    order: 25,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 12 · Câu 8] Một hình chữ nhật có chiều dài bằng $\\dfrac{3}{2}$ chiều rộng. Nếu kéo dài chiều rộng thêm $23\\text{ m}$ và chiều dài thêm $7\\text{ m}$ ta được một hình vuông. Tính diện tích hình vuông.',
    correctAnswer: '3025',
    inputSuffix: 'm²',
    explanation:
      'Vì hai cạnh sau khi tăng bằng nhau nên chiều dài cũ hơn chiều rộng cũ: $23 - 7 = 16\\text{ m}$. Chiều dài $3$ phần, rộng $2$ phần. Rộng: $16 \\times 2 = 32\\text{ m}$; dài: $48\\text{ m}$. Cạnh hình vuông: $48 + 7 = 55\\text{ m}$. Diện tích hình vuông: $55 \\times 55 = 3025\\text{ m}^2$.',
  },
  {
    id: 'h12-09',
    examId: 'hay-bo-4',
    order: 26,
    type: 'fill',
    topic: 'geometry',
    prompt:
      '[Cụm 12 · Câu 9] Cho một hình chữ nhật, nếu ta giảm chiều dài $6\\text{ m}$ và tăng chiều rộng $10\\text{ m}$ thì ta được một hình vuông có chu vi $240\\text{ m}$. Tính diện tích hình chữ nhật.',
    correctAnswer: '3300',
    inputSuffix: 'm²',
    explanation:
      'Cạnh hình vuông là: $240 : 4 = 60\\text{ m}$. Chiều dài ban đầu: $60 + 6 = 66\\text{ m}$. Chiều rộng ban đầu: $60 - 10 = 50\\text{ m}$. Diện tích hình chữ nhật: $66 \\times 50 = 3300\\text{ m}^2$.',
  },
  {
    id: 'h12-10',
    examId: 'hay-bo-4',
    order: 27,
    type: 'fill',
    topic: 'fractions',
    prompt:
      '[Cụm 12 · Câu 10] Cho phân số $\\dfrac{31}{35}$. Hãy tìm một số tự nhiên sao cho khi lấy tử số và mẫu số của phân số đã cho trừ đi số đó thì được phân số mới có giá trị bằng $\\dfrac{5}{6}$.',
    correctAnswer: '11',
    explanation:
      'Khi cùng trừ tử số và mẫu số đi cùng một số thì hiệu mẫu số và tử số không đổi và bằng $35 - 31 = 4$. Phân số mới bằng $\\dfrac{5}{6}$ nên tử số $5$ phần, mẫu số $6$ phần; một phần bằng $4$. Tử số mới: $5 \\times 4 = 20$. Số cần trừ là: $31 - 20 = 11$.',
  },
];

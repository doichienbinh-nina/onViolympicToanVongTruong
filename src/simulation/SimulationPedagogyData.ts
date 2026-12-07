import { fmtVi } from './SimulationAnimationEngine';
import {
  SimulationAccessMode,
  SimulationRecord,
  SimulationTemplateId,
} from './types';

export interface SimulationReadout {
  label: string;
  value: string;
  unit?: string;
}

export interface DiscoveryQuestion {
  question: string;
  hint: string;
}

export interface LabChallenge {
  prompt: string;
  unit: string;
  expectedValue: number;
  tolerance?: number;
  explanation: string;
}

export interface TemplatePedagogyProfile {
  objectives: string[];
  labSteps: [string, string, string, string];
  discoveryQuestions: DiscoveryQuestion[];
  assumptions: string[];
  tableColumns: string[];
}

export interface ComputedModelSnapshot {
  readouts: SimulationReadout[];
  recordRow: string[];
  challenge?: LabChallenge;
}

const DEFAULT_PEDAGOGY: TemplatePedagogyProfile = {
  objectives: [
    'Sau thí nghiệm, học sinh quan sát trực quan mối liên hệ giữa các đại lượng trong bài toán Lớp 4.',
    'Học sinh tự thao tác thay đổi dữ kiện, ghi số liệu và rút ra quy luật giải đúng bản chất.',
  ],
  labSteps: [
    'Chuẩn bị: Đọc kỹ dữ kiện ban đầu, đơn vị đo và quan sát mô hình trực quan.',
    'Tiến hành: Kéo trực tiếp đối tượng trên hình hoặc thay đổi thanh trượt/ô nhập số.',
    'Quan sát: Theo dõi thẻ số đo cập nhật tức thì và bấm "Ghi số liệu" để so sánh các lần thử.',
    'Kết luận: Tự phát biểu quy luật toán học và kiểm chứng lại bằng phép tính ngược.',
  ],
  discoveryQuestions: [
    {
      question: 'Khi tăng một đại lượng đầu vào lên gấp đôi, kết quả thay đổi như thế nào?',
      hint: 'Hãy thử ghi lại 2 dòng số liệu vào bảng rồi so sánh tỉ số giữa chúng.',
    },
    {
      question: 'Làm sao để kiểm tra ngược lại kết quả vừa tìm được có đúng với đề bài không?',
      hint: 'Thay kết quả tìm được ngược trở lại mô hình xem mọi điều kiện có khớp hoàn toàn không.',
    },
  ],
  assumptions: [
    'Phạm vi kiến thức: Toán Lớp 4 theo chương trình GDPT 2018 (tập số tự nhiên, chưa xét số âm).',
    'Ký hiệu và đơn vị tuân thủ chuẩn SGK Việt Nam; số thập phân dùng dấu phẩy (ví dụ 2,50).',
  ],
  tableColumns: ['Lần', 'Thông số 1', 'Thông số 2', 'Đại lượng đo'],
};

const PEDAGOGY_BY_TEMPLATE: Partial<Record<SimulationTemplateId, TemplatePedagogyProfile>> = {
  SUM_DIFFERENCE_BAR_MODEL: {
    objectives: [
      'Sau thí nghiệm, học sinh biểu diễn được hai đại lượng bằng sơ đồ đoạn thẳng Tổng – Hiệu.',
      'Học sinh tự phát hiện tại sao cần cắt bớt Hiệu (hoặc bù thêm Hiệu) trước khi chia cho 2.',
    ],
    labSteps: [
      'Chuẩn bị: Quan sát hai đoạn thẳng Số bé, Số lớn và phần nhô ra biểu thị Hiệu.',
      'Tiến hành: Chuyển giữa Cách 1 (Cắt bớt Hiệu) và Cách 2 (Bù thêm Hiệu), hoặc đổi Tổng/Hiệu.',
      'Quan sát: So sánh tổng độ dài hai đoạn sau khi làm bằng nhau và ghi số liệu vào bảng.',
      'Kết luận: Số bé = (Tổng − Hiệu) : 2; Số lớn = (Tổng + Hiệu) : 2.',
    ],
    discoveryQuestions: [
      {
        question: 'Nếu giữ nguyên Tổng và tăng Hiệu thêm 4 đơn vị thì Số lớn và Số bé thay đổi thế nào?',
        hint: 'Số lớn tăng thêm 2 đơn vị còn Số bé giảm đi 2 đơn vị để Tổng không đổi.',
      },
      {
        question: 'Tại sao Tổng và Hiệu của hai số tự nhiên phải cùng chẵn hoặc cùng lẻ?',
        hint: 'Vì (Tổng + Hiệu) phải chia hết cho 2 thì Số lớn mới là số tự nhiên.',
      },
    ],
    assumptions: [
      'Hai số đều là số tự nhiên dương, thỏa mãn Hiệu < Tổng và (Tổng + Hiệu) là số chẵn.',
      'Độ dài đoạn thẳng minh họa theo tỉ lệ trực quan có ngưỡng tối thiểu để dễ đọc nhãn.',
    ],
    tableColumns: ['Lần', 'Tổng', 'Hiệu', 'Số bé / Số lớn'],
  },
  ANGLE_MEASUREMENT: {
    objectives: [
      'Sau thí nghiệm, học sinh sử dụng thành thạo thước đo góc 180° và ê ke 90° để đo góc.',
      'Học sinh phân biệt chính xác góc nhọn (< 90°), góc vuông (= 90°), góc tù (90°–180°) và góc bẹt (= 180°).',
    ],
    labSteps: [
      'Chuẩn bị: Đặt tâm thước trùng đỉnh O và cạnh gốc OA nằm dọc vạch 0°.',
      'Tiến hành: Kéo trực tiếp đầu mút đỏ của tia OB (hoặc nhập số độ) và bật/tắt Ê ke 90°.',
      'Quan sát: Đọc số độ tại tia OB và đối chiếu với mép góc vuông của Ê ke.',
      'Kết luận: Xác định đúng số đo độ và tên loại góc tương ứng.',
    ],
    discoveryQuestions: [
      {
        question: 'Khi nào góc tạo bởi hai tia là góc tù? Góc 89° và góc 91° thuộc loại nào?',
        hint: 'Bật Ê ke 90°: góc nhỏ hơn mép ê ke là góc nhọn (89°), lớn hơn mép ê ke là góc tù (91°).',
      },
      {
        question: 'Góc bẹt 180° bằng mấy lần góc vuông?',
        hint: 'Kéo tia OB đến 180° và chia cho 90°.',
      },
    ],
    assumptions: [
      'Phạm vi góc đo Lớp 4 từ 5° đến 180° (chưa xét góc phản > 180°).',
      'Tia gốc OA cố định theo phương ngang sang phải (0°) để học sinh đọc đúng một vòng thước.',
    ],
    tableColumns: ['Lần', 'Góc đo (°)', 'So với 90°', 'Phân loại'],
  },
  ANGLE_CLASSIFICATION: {
    objectives: [
      'Sau thí nghiệm, học sinh dùng ê ke kiểm tra nhanh góc nhọn, góc vuông, góc tù, góc bẹt.',
      'Học sinh không bị nhầm giữa góc gần vuông (85°, 95°) với góc vuông chuẩn 90°.',
    ],
    labSteps: [
      'Chuẩn bị: Bật đồng thời thước đo góc 180° và chiếc Ê ke chuẩn 90°.',
      'Tiến hành: Kéo tia OB quanh mốc 90° (ví dụ 85°, 90°, 95°, 120°) để quan sát sự chênh lệch.',
      'Quan sát: Ghi lại số độ và phân loại góc ở mỗi mốc.',
      'Kết luận: Chỉ duy nhất 90° là góc vuông; nhỏ hơn là nhọn, lớn hơn (và < 180°) là tù.',
    ],
    discoveryQuestions: [
      {
        question: 'Góc 85° nhìn khá giống góc vuông, làm sao biết chắc chắn đó là góc nhọn?',
        hint: 'Đặt cạnh Ê ke 90° trùng với OA — tia 85° nằm gọn bên trong vùng màu vàng của Ê ke.',
      },
      {
        question: 'Nếu tăng góc nhọn 60° thêm 30° ta được góc gì?',
        hint: '60° + 30° = 90°, chính là góc vuông.',
      },
    ],
    assumptions: [
      'Góc đo chính xác theo hệ tọa độ SVG (tỉ lệ 1:1 giữa trục Ox và Oy, không méo hình).',
      'Trong chế độ làm bài chưa trả lời (Loại A), tên phân loại góc mục tiêu được ẩn để học sinh tự phán đoán.',
    ],
    tableColumns: ['Lần', 'Góc đo (°)', 'So với 90°', 'Phân loại'],
  },
  AREA_GRID: {
    objectives: [
      'Sau thí nghiệm, học sinh phân biệt rành mạch Chu vi (độ dài đường viền) và Diện tích (số ô vuông phủ kín).',
      'Học sinh rút ra công thức P = (a + b) × 2 và S = a × b từ việc đếm trực tiếp trên lưới ô vuông.',
    ],
    labSteps: [
      'Chuẩn bị: Quan sát kích thước chiều dài, chiều rộng và độ dài cạnh mỗi ô vuông.',
      'Tiến hành: Thay đổi kích thước dài/rộng hoặc bấm "Chạy viền Chu vi" để xem điểm sáng đi hết 4 cạnh.',
      'Quan sát: Đếm tổng số ô vuông bên trong và tổng độ dài 4 cạnh bao quanh, ghi vào bảng số liệu.',
      'Kết luận: Chu vi tính theo đơn vị độ dài (m, cm), Diện tích tính theo đơn vị vuông (m², cm²).',
    ],
    discoveryQuestions: [
      {
        question: 'Hai hình chữ nhật khác nhau có thể có cùng Diện tích nhưng Chu vi khác nhau không?',
        hint: 'Thử hình 2 × 6 (S = 12, P = 16) và hình 3 × 4 (S = 12, P = 14) rồi ghi cả hai vào bảng!',
      },
      {
        question: 'Khi tăng cả chiều dài và chiều rộng lên gấp đôi thì Chu vi và Diện tích tăng gấp mấy lần?',
        hint: 'Chu vi tăng gấp 2 lần, còn Diện tích tăng gấp 4 lần.',
      },
    ],
    assumptions: [
      'Mỗi ô vuông nhỏ trên lưới có cạnh đúng bằng giá trị "Độ dài mỗi ô" đã thiết lập.',
      'Vòng lặp chạy viền chu vi dùng bước thời gian cố định và tự tạm dừng khi chuyển tab.',
    ],
    tableColumns: ['Lần', 'Chiều dài', 'Chiều rộng', 'Chu vi / Diện tích'],
  },
  SHAPE_COMPOSITION: {
    objectives: [
      'Sau thí nghiệm, học sinh hiểu bản chất bảo toàn chu vi khi đẩy cạnh lõm và tìm cạnh chung khi cắt ghép hình.',
      'Học sinh tự khám phá cách xếp N ô vuông thành hình chữ nhật có chu vi nhỏ nhất / lớn nhất.',
    ],
    labSteps: [
      'Chuẩn bị: Nhận diện các mảnh hình vuông, hình chữ nhật và những cạnh chung giữa chúng.',
      'Tiến hành: Kéo thanh trượt đẩy cạnh góc lõm ra ngoài hoặc đổi cách xếp hàng × cột.',
      'Quan sát: So sánh tổng độ dài viền trước và sau biến đổi, ghi lại các cặp kích thước.',
      'Kết luận: Khi hình càng gần hình vuông thì chu vi (và chiều dài lớn nhất) càng nhỏ.',
    ],
    discoveryQuestions: [
      {
        question: 'Tại sao cắt đi 4 góc hình chữ nhật ở một tờ giấy hình vuông mà Chu vi lại không giảm?',
        hint: 'Kéo thanh trượt đến 100%: mỗi cặp cạnh lõm đẩy ra ngoài khớp đúng với 2 cạnh bị cắt mất!',
      },
      {
        question: 'Với 12 ô vuông cạnh 2 cm, cách xếp nào cho chiều dài nhỏ nhất?',
        hint: 'Thử lần lượt 1×12, 2×6 và 3×4 rồi so sánh chiều dài ở từng cách xếp.',
      },
    ],
    assumptions: [
      'Các mảnh ghép đặt khít cạnh nhau, không chồng lấn và không để hở khoảng trống.',
      'Các kích thước cạnh trong bài toán diện tích hình vuông là số nguyên dương.',
    ],
    tableColumns: ['Lần', 'Biến thể', 'Kích thước', 'Chu vi / Ghi chú'],
  },
  GEOMETRIC_SOLID: {
    objectives: [
      'Sau thí nghiệm, học sinh hình dung được hình chiếu của khối lập phương 3D từ phía phải, trực diện và từ trên xuống.',
      'Học sinh biết quy tắc chiếu từng hàng: số mặt thấy được ở mỗi hàng bằng chiều cao lớn nhất của hàng đó.',
    ],
    labSteps: [
      'Chuẩn bị: Quan sát chồng khối lập phương ở góc nhìn 3D.',
      'Tiến hành: Kéo chuột/ngón tay trực tiếp lên khung 3D để xoay khối, hoặc bấm các nút góc nhìn chuẩn.',
      'Quan sát: Bật/tắt nét khuất đứt và đếm số hình vuông màu xanh khi nhìn từ bên phải.',
      'Kết luận: Chiều cao cao nhất trên mỗi hàng quyết định số hình vuông nhìn thấy trên mặt chiếu.',
    ],
    discoveryQuestions: [
      {
        question: 'Nếu đặt thêm 1 khối thấp hơn phía sau một cột cao 3 khối, góc nhìn từ phía trước có thay đổi không?',
        hint: 'Khối thấp phía sau bị cột cao 3 khối che khuất hoàn toàn nên hình chiếu không đổi.',
      },
      {
        question: 'Tại sao hình chiếu từ trên xuống cho ta biết vị trí của tất cả các cột?',
        hint: 'Chuyển sang góc "Nhìn từ trên xuống" để xem bản đồ chiều cao từng ô.',
      },
    ],
    assumptions: [
      'Các khối lập phương đơn vị hoàn toàn giống nhau và xếp thẳng hàng theo lưới 3×3.',
      'Phép chiếu trực giao không làm biến dạng tỉ lệ cạnh; các cạnh bị che khuất vẽ bằng nét đứt.',
    ],
    tableColumns: ['Lần', 'Góc nhìn', 'Chiều cao từng hàng', 'Số ô thấy'],
  },
  BALANCE_SCALE: {
    objectives: [
      'Sau thí nghiệm, học sinh quy đổi thành thạo tấn – tạ – yến – kg về cùng một đơn vị trước khi tính.',
      'Học sinh cảm nhận trực quan trạng thái cân bằng khi tổng khối lượng hai đĩa bằng nhau.',
    ],
    labSteps: [
      'Chuẩn bị: Đọc nhãn khối lượng hiện có ở đĩa trái và mục tiêu ở đĩa phải.',
      'Tiến hành: Thêm hoặc bớt các quả cân lên đĩa trái và quan sát thanh cân dao động.',
      'Quan sát: Khi hiệu khối lượng bằng 0, kim cân đứng thẳng và báo thăng bằng hoàn hảo.',
      'Kết luận: 1 tấn = 10 tạ = 100 yến = 1 000 kg.',
    ],
    discoveryQuestions: [
      {
        question: '1 tấn bằng bao nhiêu yến? 8 tạ 6 yến bằng bao nhiêu yến?',
        hint: '1 tấn = 100 yến; 8 tạ = 80 yến nên 8 tạ 6 yến = 86 yến.',
      },
      {
        question: 'Nếu lỡ đặt quá tay 2 yến trên đĩa trái, thanh cân sẽ nghiêng về bên nào?',
        hint: 'Đĩa trái nặng hơn sẽ hạ thấp xuống phía bên trái.',
      },
    ],
    assumptions: [
      'Cánh tay đòn hai bên bằng nhau; chuyển động dao động thanh cân mô phỏng bằng Euler bán ẩn giảm chấn.',
      'Bỏ qua khối lượng hai đĩa cân và ma sát trục quay tại điểm cân bằng.',
    ],
    tableColumns: ['Lần', 'Đĩa trái', 'Đĩa phải', 'Chênh lệch'],
  },
  AVERAGE_DISTRIBUTION: {
    objectives: [
      'Sau thí nghiệm, học sinh hiểu bản chất của Số trung bình cộng là "san đều tất cả các phần về mức bằng nhau".',
      'Học sinh tự kiểm chứng phần nhô lên trên đường trung bình luôn bằng phần còn thiếu bên dưới.',
    ],
    labSteps: [
      'Chuẩn bị: Quan sát chiều cao từng cột và tổng số lượng tất cả các nhóm.',
      'Tiến hành: Bấm cột cao rồi bấm cột thấp để tự tay san các đơn vị cho đến khi các cột cao bằng nhau.',
      'Quan sát: So sánh chiều cao cuối cùng với kết quả (Tổng các số : Số các số hạng).',
      'Kết luận: Số trung bình cộng luôn nằm giữa giá trị bé nhất và lớn nhất của dãy.',
    ],
    discoveryQuestions: [
      {
        question: 'Khi san chuyển khối giữa các cột, tổng số khối của cả 4 cột có thay đổi không?',
        hint: 'Tổng luôn không đổi — ta chỉ chuyển từ cột thừa sang cột thiếu.',
      },
      {
        question: 'Nếu thêm một nhóm mới có giá trị đúng bằng Số trung bình cộng, trung bình cộng mới có đổi không?',
        hint: 'Không đổi! Vì nhóm mới đã ở đúng mức ngang bằng.',
      },
    ],
    assumptions: [
      'Tất cả các giá trị là số tự nhiên không âm.',
      'Trong chế độ Loại A (chưa trả lời), đường ngang trung bình được ẩn để học sinh tự san đều khám phá.',
    ],
    tableColumns: ['Lần', 'Số nhóm', 'Tổng', 'Trung bình cộng'],
  },
  EXPRESSION_GROUPING: {
    objectives: [
      'Sau thí nghiệm, học sinh vận dụng đúng tính chất giao hoán và kết hợp của phép cộng, phép nhân để tính thuận tiện.',
      'Học sinh tránh lỗi sai phổ biến: tự ý đổi chỗ hoặc thêm ngoặc sai trong phép trừ.',
    ],
    labSteps: [
      'Chuẩn bị: Quan sát các chữ số tận cùng để phát hiện cặp tạo số tròn chục, tròn trăm, tròn nghìn.',
      'Tiến hành: Dùng nút đổi chỗ (⇄) và gom ngoặc ( ) để ghép cặp thuận tiện; bấm Hoàn tác nếu muốn thử cách khác.',
      'Quan sát: Kiểm tra cảnh báo hợp lệ toán học nếu biểu thức là phép trừ.',
      'Kết luận: Phép cộng và phép nhân có tính giao hoán – kết hợp; phép trừ và phép chia thì không.',
    ],
    discoveryQuestions: [
      {
        question: 'Những cặp thừa số nào nhân nhau tạo ngay số tròn trăm hoặc tròn nghìn?',
        hint: 'Ghi nhớ bộ 3 vàng: 2 × 5 = 10, 4 × 25 = 100, 8 × 125 = 1 000.',
      },
      {
        question: 'Vì sao 100 − 30 − 20 khác với 100 − (30 − 20)?',
        hint: '100 − 30 − 20 = 50, còn 100 − (30 − 20) = 90!',
      },
    ],
    assumptions: [
      'Biểu thức gồm các số tự nhiên; bộ kiểm tra tự động chặn mọi phép biến đổi làm thay đổi giá trị biểu thức.',
    ],
    tableColumns: ['Lần', 'Phép toán', 'Các số', 'Giá trị'],
  },
};

export function getTemplatePedagogy(templateId: SimulationTemplateId): TemplatePedagogyProfile {
  return PEDAGOGY_BY_TEMPLATE[templateId] ?? DEFAULT_PEDAGOGY;
}

/**
 * Pure deterministic model evaluator (Section 3 & 4 of STEM Skill).
 * Computes synchronized readouts, CSV row, and Sandbox challenge from a single source of truth.
 */
export function computeModelSnapshot(
  record: SimulationRecord,
  params: Record<string, unknown>,
  effectiveMode: SimulationAccessMode
): ComputedModelSnapshot {
  const canReveal = effectiveMode !== 'visualize_only';
  const mask = (v: string) => (canReveal ? v : '? (Trả lời để mở)');

  switch (record.templateId) {
    case 'SUM_DIFFERENCE_BAR_MODEL': {
      const total = Number(params.total ?? 194);
      const diff = Number(params.difference ?? 2);
      const small = (total - diff) / 2;
      const large = (total + diff) / 2;
      return {
        readouts: [
          { label: 'Tổng hai số', value: fmtVi(total) },
          { label: 'Hiệu hai số', value: fmtVi(diff) },
          { label: 'Số bé', value: mask(fmtVi(small)) },
          { label: 'Số lớn', value: mask(fmtVi(large)) },
        ],
        recordRow: [fmtVi(total), fmtVi(diff), canReveal ? `${fmtVi(small)} / ${fmtVi(large)}` : 'Chưa mở'],
        challenge: {
          prompt: `Với Tổng = ${fmtVi(total)} và Hiệu = ${fmtVi(diff)}, hãy tính Số lớn:`,
          unit: String(params.unit || ''),
          expectedValue: large,
          explanation: `Số lớn = (${fmtVi(total)} + ${fmtVi(diff)}) : 2 = ${fmtVi(large)}.`,
        },
      };
    }

    case 'ANGLE_MEASUREMENT':
    case 'ANGLE_CLASSIFICATION': {
      const deg = Number(params.targetDegrees ?? 85);
      const kind = deg === 90 ? 'Góc vuông' : deg === 180 ? 'Góc bẹt' : deg < 90 ? 'Góc nhọn' : 'Góc tù';
      return {
        readouts: [
          { label: 'Góc chuẩn so sánh', value: '90° (Ê ke)' },
          { label: 'Số đo mục tiêu', value: mask(`${fmtVi(deg)}°`) },
          { label: 'Hiệu với 90°', value: mask(`${fmtVi(Math.abs(deg - 90))}°`) },
          { label: 'Phân loại', value: mask(kind) },
        ],
        recordRow: [canReveal ? `${fmtVi(deg)}°` : '?', '90°', canReveal ? kind : 'Chưa mở'],
        challenge: {
          prompt: `Nếu góc nhọn bằng 35°, cần mở thêm bao nhiêu độ để đúng bằng góc vuông 90°?`,
          unit: '°',
          expectedValue: 55,
          explanation: 'Góc vuông bằng 90°, nên cần mở thêm 90° − 35° = 55°.',
        },
      };
    }

    case 'AREA_GRID': {
      const w = Number(params.width ?? 8) * Number(params.unitSize ?? 1);
      const h = Number(params.height ?? 6) * Number(params.unitSize ?? 1);
      const u = String(params.unitLabel || 'm');
      const p = (w + h) * 2;
      const s = w * h;
      return {
        readouts: [
          { label: 'Chiều dài', value: `${fmtVi(w)} ${u}` },
          { label: 'Chiều rộng', value: `${fmtVi(h)} ${u}` },
          { label: 'Chu vi P', value: mask(`${fmtVi(p)} ${u}`) },
          { label: 'Diện tích S', value: mask(`${fmtVi(s)} ${u}²`) },
        ],
        recordRow: [`${fmtVi(w)} ${u}`, `${fmtVi(h)} ${u}`, canReveal ? `P=${fmtVi(p)} / S=${fmtVi(s)}` : '?'],
        challenge: {
          prompt: `Tính Diện tích hình chữ nhật dài ${fmtVi(w)} ${u}, rộng ${fmtVi(h)} ${u}:`,
          unit: `${u}²`,
          expectedValue: s,
          explanation: `Diện tích S = ${fmtVi(w)} × ${fmtVi(h)} = ${fmtVi(s)} ${u}².`,
        },
      };
    }

    case 'SHAPE_COMPOSITION': {
      const variant = String(params.variant || 'cut-corners');
      const u = String(params.unitLabel || 'cm');
      const sq = Number(params.squareArea ?? 64);
      const side = Math.sqrt(sq);
      if (variant === 'paper-split') {
        const rectA = Number(params.rectArea ?? 144);
        const rectLen = rectA / side;
        const per = (rectLen + side + side) * 2;
        return {
          readouts: [
            { label: 'Mảnh hình vuông', value: `${fmtVi(sq)} ${u}²` },
            { label: 'Mảnh chữ nhật', value: `${fmtVi(rectA)} ${u}²` },
            { label: 'Cạnh chung', value: mask(`${fmtVi(side)} ${u}`) },
            { label: 'Chu vi tờ giấy', value: mask(`${fmtVi(per)} ${u}`) },
          ],
          recordRow: ['Ghép mảnh', `${fmtVi(rectA)} + ${fmtVi(sq)} ${u}²`, canReveal ? `P = ${fmtVi(per)} ${u}` : '?'],
          challenge: {
            prompt: `Tính chu vi tờ giấy ban đầu gồm mảnh ${fmtVi(rectA)} ${u}² và mảnh vuông ${fmtVi(sq)} ${u}²:`,
            unit: u,
            expectedValue: per,
            explanation: `Cạnh vuông = ${fmtVi(side)} ${u}; chiều dài mảnh HCN = ${fmtVi(rectLen)} ${u}; chu vi = (${fmtVi(rectLen + side)} + ${fmtVi(side)}) × 2 = ${fmtVi(per)} ${u}.`,
          },
        };
      }
      if (variant === 'tile-arrange') {
        const tiles = Number(params.tileCount ?? 12);
        const unitSize = Number(params.unitSize ?? 2);
        let bestCols = tiles;
        for (let r = 1; r <= Math.sqrt(tiles); r++) {
          if (tiles % r === 0) bestCols = tiles / r;
        }
        const minLen = bestCols * unitSize;
        return {
          readouts: [
            { label: 'Số hình vuông nhỏ', value: fmtVi(tiles) },
            { label: 'Cạnh mỗi hình vuông', value: `${fmtVi(unitSize)} ${u}` },
            { label: 'Chiều dài nhỏ nhất', value: mask(`${fmtVi(minLen)} ${u}`) },
          ],
          recordRow: ['Xếp ô vuông', `${tiles} ô (cạnh ${unitSize}${u})`, canReveal ? `Dài min = ${minLen} ${u}` : '?'],
          challenge: {
            prompt: `Xếp ${tiles} ô vuông cạnh ${unitSize} ${u} thành hình chữ nhật. Chiều dài nhỏ nhất có thể là bao nhiêu?`,
            unit: u,
            expectedValue: minLen,
            explanation: `Xếp gần hình vuông nhất (${tiles / bestCols} × ${bestCols}) cho chiều dài nhỏ nhất = ${bestCols} × ${unitSize} = ${minLen} ${u}.`,
          },
        };
      }
      const per = side * 4;
      return {
        readouts: [
          { label: 'Diện tích ban đầu', value: `${fmtVi(sq)} ${u}²` },
          { label: 'Cạnh hình vuông', value: mask(`${fmtVi(side)} ${u}`) },
          { label: 'Chu vi sau cắt 4 góc', value: mask(`${fmtVi(per)} ${u}`) },
        ],
        recordRow: ['Cắt 4 góc', `${fmtVi(sq)} ${u}²`, canReveal ? `P = ${fmtVi(per)} ${u}` : '?'],
        challenge: {
          prompt: `Hình vuông diện tích ${fmtVi(sq)} ${u}² bị cắt 4 góc chữ nhật. Tính chu vi sau khi cắt:`,
          unit: u,
          expectedValue: per,
          explanation: `Cạnh hình vuông = ${fmtVi(side)} ${u}. Đẩy các cạnh lõm ra ngoài, chu vi không đổi = ${fmtVi(side)} × 4 = ${fmtVi(per)} ${u}.`,
        },
      };
    }

    case 'BALANCE_SCALE': {
      const lv = Number(params.leftValue ?? 86);
      const rv = Number(params.rightValue ?? 100);
      const unit = String(params.unit || 'yến');
      const miss = Math.max(0, rv - lv);
      return {
        readouts: [
          { label: 'Đĩa trái hiện tại', value: `${fmtVi(lv)} ${unit}` },
          { label: 'Mục tiêu đĩa phải', value: `${fmtVi(rv)} ${unit}` },
          { label: 'Cần thêm để cân bằng', value: mask(`${fmtVi(miss)} ${unit}`) },
        ],
        recordRow: [`${fmtVi(lv)} ${unit}`, `${fmtVi(rv)} ${unit}`, canReveal ? `Thiếu ${fmtVi(miss)} ${unit}` : '?'],
        challenge: {
          prompt: `Đĩa trái có ${fmtVi(lv)} ${unit}, đĩa phải có ${fmtVi(rv)} ${unit}. Cần đặt thêm bao nhiêu ${unit}?`,
          unit,
          expectedValue: miss,
          explanation: `Cần đặt thêm ${fmtVi(rv)} − ${fmtVi(lv)} = ${fmtVi(miss)} ${unit}.`,
        },
      };
    }

    case 'AVERAGE_DISTRIBUTION':
    case 'BAR_CHART': {
      const arr = Array.isArray(params.values)
        ? params.values.map(Number).filter((n) => Number.isFinite(n))
        : [27, 32, 33, 28];
      const sum = arr.reduce((a, b) => a + b, 0);
      const avg = arr.length > 0 ? sum / arr.length : NaN;
      return {
        readouts: [
          { label: 'Số nhóm', value: fmtVi(arr.length) },
          { label: 'Tổng cộng', value: fmtVi(sum) },
          { label: 'Trung bình cộng', value: mask(fmtVi(avg, Number.isInteger(avg) ? 0 : 1)) },
        ],
        recordRow: [fmtVi(arr.length), fmtVi(sum), canReveal ? fmtVi(avg, Number.isInteger(avg) ? 0 : 1) : '?'],
        challenge: {
          prompt: `Tính số trung bình cộng của dãy số (${arr.join('; ')}):`,
          unit: String(params.unit || ''),
          expectedValue: Number(avg.toFixed(1)),
          tolerance: 0.05,
          explanation: `Tổng = ${fmtVi(sum)}, chia cho ${arr.length} nhóm được ${fmtVi(avg, Number.isInteger(avg) ? 0 : 1)}.`,
        },
      };
    }

    case 'COLUMN_ADDITION':
    case 'COLUMN_SUBTRACTION':
    case 'COLUMN_MULTIPLICATION': {
      const a = Number(params.operandA ?? 100);
      const b = Number(params.operandB ?? 25);
      const op =
        record.templateId === 'COLUMN_ADDITION'
          ? '+'
          : record.templateId === 'COLUMN_SUBTRACTION'
            ? '−'
            : '×';
      const val =
        record.templateId === 'COLUMN_ADDITION'
          ? a + b
          : record.templateId === 'COLUMN_SUBTRACTION'
            ? a - b
            : a * b;
      return {
        readouts: [
          { label: 'Số thứ nhất', value: fmtVi(a) },
          { label: 'Số thứ hai', value: fmtVi(b) },
          { label: `Kết quả (${op})`, value: mask(fmtVi(val)) },
        ],
        recordRow: [fmtVi(a), fmtVi(b), canReveal ? fmtVi(val) : '?'],
        challenge: {
          prompt: `Tính giá trị phép tính ${fmtVi(a)} ${op} ${fmtVi(b)}:`,
          unit: '',
          expectedValue: val,
          explanation: `${fmtVi(a)} ${op} ${fmtVi(b)} = ${fmtVi(val)}.`,
        },
      };
    }

    case 'LONG_DIVISION': {
      const a = Number(params.operandA ?? 901);
      const b = Number(params.operandB ?? 7);
      const r = Number(params.remainder ?? 5);
      const unknown = String(params.unknownField || 'divisor');
      const ans = unknown === 'divisor' ? Math.round((a - r) / Math.max(1, b)) : Math.floor(a / Math.max(1, b));
      return {
        readouts: [
          { label: 'Số bị chia', value: fmtVi(a) },
          { label: unknown === 'divisor' ? 'Thương' : 'Số chia', value: fmtVi(b) },
          { label: 'Số dư', value: fmtVi(r) },
          { label: unknown === 'divisor' ? 'Số chia □' : 'Thương', value: mask(fmtVi(ans)) },
        ],
        recordRow: [fmtVi(a), `${fmtVi(b)} (dư ${fmtVi(r)})`, canReveal ? fmtVi(ans) : '?'],
        challenge: {
          prompt: `Tìm số điền vào ô trống: ${fmtVi(a)} : □ = ${fmtVi(b)} (dư ${fmtVi(r)}):`,
          unit: '',
          expectedValue: ans,
          explanation: `□ = (${fmtVi(a)} − ${fmtVi(r)}) : ${fmtVi(b)} = ${fmtVi(ans)}.`,
        },
      };
    }

    default: {
      const entries = Object.entries(params).slice(0, 3);
      return {
        readouts: entries.map(([k, v]) => ({
          label: k,
          value: typeof v === 'number' ? fmtVi(v) : String(v ?? '–'),
        })),
        recordRow: [
          entries[0] ? String(entries[0][1]) : '–',
          entries[1] ? String(entries[1][1]) : '–',
          canReveal ? 'Đã kiểm chứng' : 'Trực quan',
        ],
      };
    }
  }
}

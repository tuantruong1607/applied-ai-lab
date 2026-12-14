"use client";
import React, { useState, useEffect } from "react";
import {
  PlayIcon,
  PauseIcon,
  ResetIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  CheckIcon,
} from "@radix-ui/react-icons";
import { motion } from "framer-motion";
export function useFrames(count, initial = 0) {
  const [frame, set] = useState(initial),
    [playing, run] = useState(false);
  function jump(n) {
    run(false);
    set(n);
  }
  useEffect(() => {
    if (!playing) return;
    if (frame === count - 1) {
      run(false);
      return;
    }
    let t = setTimeout(() => set((n) => Math.min(count - 1, n + 1)), 3400);
    return () => clearTimeout(t);
  }, [playing, frame, count]);
  const control = (
    <div className="transport">
      <button
        className="btn"
        onClick={() => {
          if (frame === count - 1) set(0);
          run(!playing);
        }}
      >
        {playing ? (
          <>
            <PauseIcon />
            Tạm dừng
          </>
        ) : frame === count - 1 ? (
          <>
            <ResetIcon />
            Chạy lại
          </>
        ) : (
          <>
            <PlayIcon />
            Chạy thử
          </>
        )}
      </button>
      <button
        className="icon"
        aria-label="Bước trước"
        disabled={!frame}
        onClick={() => jump(frame - 1)}
      >
        <ChevronLeftIcon />
      </button>
      <span>
        {frame + 1} / {count}
      </span>
      <button
        className="icon"
        aria-label="Bước sau"
        disabled={frame === count - 1}
        onClick={() => jump(frame + 1)}
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
  return [frame, jump, control];
}
function Lab({ title, children, desc, control }) {
  return (
    <section className="panel lab">
      <div className="eyebrow">Thử nghiệm</div>
      <h2>{title}</h2>
      {children}
      <div className="readout" aria-live="polite">
        {desc}
      </div>
      {control}
    </section>
  );
}
const pct = (n, d) =>
  d
    ? ((n / d) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) +
      "%"
    : "—";
function Matrix({ kind }) {
  const [f, jump, control] = useFrames(6, 2),
    [cell, pick] = useState(0);
  const scores = [95, 82, 65, 45, 30, 10],
    truth = [1, 1, 0, 1, 1, 0],
    n = [95, 80, 50, 40, 30, 10][f],
    labels = ["TP", "FP", "FN", "TN"],
    types = truth.map((t, j) => (scores[j] >= n ? 0 : 2) + (1 - t)),
    [tp, fp, fn, tn] = labels.map(
      (_, j) => types.filter((x) => x === j).length,
    );
  const names = ["Bắt đúng", "Báo nhầm", "Bỏ sót", "Bỏ qua đúng"],
    counts = [tp, fp, fn, tn];
  return (
    <Lab
      title="Sáu giao dịch qua bộ lọc"
      control={control}
      desc={
        <>
          <strong>
            {labels[cell]} · {names[cell]}
          </strong>{" "}
          —{" "}
          {
            [
              "Giao dịch fraud được cảnh báo.",
              "Giao dịch hợp lệ bị cảnh báo.",
              "Giao dịch fraud không được cảnh báo.",
              "Giao dịch hợp lệ không bị cảnh báo.",
            ][cell]
          }{" "}
          {kind === 5 && (
            <div>
              Chi phí giả định = {fp} × 10.000 + {fn} × 500.000 ={" "}
              <b>{(fp * 10000 + fn * 500000).toLocaleString("vi-VN")} đồng</b>
            </div>
          )}
        </>
      }
    >
      <p>
        A, B, D, E là fraud. C và F hợp lệ. Chọn một ô bên dưới để tìm các giao
        dịch tương ứng.
      </p>
      <div className="bars">
        {scores.map((v, j) => (
          <div key={j} className={"post " + (cell === types[j] ? "match" : "")}>
            <span>{labels[types[j]]}</span>
            <div>
              <motion.i
                animate={{ scaleY: v / 100 }}
                transition={{ duration: 0.35 }}
                style={{
                  background:
                    types[j] === 1 || types[j] === 2
                      ? "var(--rust)"
                      : "var(--green)",
                }}
              />
            </div>
            <b>{"ABCDEF"[j]}</b>
            <small>{v / 100}</small>
          </div>
        ))}
        <motion.div className="cut" initial={false} animate={{ y: -1.2 * n }} />
      </div>
      <label className="spread">
        Ngưỡng ≥ {n / 100}
        <input
          aria-label="Ngưỡng cảnh báo"
          type="range"
          min="0"
          max="5"
          value={5 - f}
          onChange={(e) => jump(5 - Number(e.target.value))}
        />
      </label>
      <div className="matrix">
        {[0, 1, 2, 3].map((j) => (
          <button key={j} aria-pressed={j === cell} onClick={() => pick(j)}>
            <strong>
              {labels[j]} · {counts[j]}
            </strong>
            <small>{names[j]}</small>
          </button>
        ))}
      </div>
      <div className="meters">
        {[
          ["Precision", tp, tp + fp],
          ["Recall", tp, tp + fn],
          ["F1", 2 * tp, 2 * tp + fp + fn],
        ].map(([l, a, b]) => (
          <div key={l}>
            <small>{l}</small>
            <b>{pct(a, b)}</b>
            <div>
              <motion.i animate={{ scaleX: b ? a / b : 0 }} />
            </div>
          </div>
        ))}
      </div>
    </Lab>
  );
}
function Timeline({ split }) {
  const [f, jump, control] = useFrames(4, 1);
  const events = split
    ? ["Train", "Validation", "Test", "Dự đoán"]
    : ["Lịch sử", "Giao dịch", "Khiếu nại", "Xác minh"];
  const captions = split
    ? [
        "Tháng 1–8. Fit model và scaler bằng dữ liệu đã có nhãn tại thời điểm này.",
        "Tháng 9–10. Chọn checkpoint và ngưỡng, chưa được xem test.",
        "Tháng 11–12. Đánh giá một lần sau khi đã chốt các lựa chọn.",
        "Tháng 1 năm sau. Đầu vào mới có thể khác dữ liệu cũ, cần theo dõi drift.",
      ]
    : [
        "Trước giao dịch đã có lịch sử 24 giờ.",
        "Đây là mốc dự đoán. Số tiền và lịch sử có thể dùng. Khiếu nại ngày mai vẫn ở tương lai.",
        "Khiếu nại đến sau dự đoán. Nó có thể giúp xác minh nhãn nhưng không thể quay lại làm feature.",
        "Khi có nhãn đã xác minh, ta có thể huấn luyện đợt sau với các feature đã lưu tại mốc giao dịch.",
      ];
  return (
    <Lab
      title={
        split ? "Mở từng tập đúng lúc" : "Dữ liệu nào đã có ở thời điểm này?"
      }
      desc={captions[f]}
      control={control}
    >
      <div className="rail">
        <motion.div animate={{ scaleX: f / 3 }} />
        {events.map((e, j) => (
          <button
            key={e}
            className={j <= f ? "past" : ""}
            onClick={() => jump(j)}
            aria-pressed={f === j}
          >
            <small>
              {
                (split
                  ? ["T1–8", "T9–10", "T11–12", "T1 mới"]
                  : ["−24h", "0h", "+24h", "+7 ngày"])[j]
              }
            </small>
            <i>{j <= f ? <CheckIcon /> : j + 1}</i>
            {e}
          </button>
        ))}
      </div>
    </Lab>
  );
}
function Attention() {
  const [f, jump, ctrl] = useFrames(4, 1),
    [mask, set] = useState(true),
    tokens = ["Tôi", "chuyển", "tiền", "rồi"];
  return (
    <Lab
      title="Token đang nhìn thấy gì?"
      control={ctrl}
      desc={
        "Tại “" +
        tokens[f] +
        "”, " +
        (mask
          ? "causal mask chỉ cho phép truy cập " + (f + 1) + " token đầu."
          : "encoder hai chiều cho phép truy cập cả 4 token.") +
        " Các ô thể hiện quyền truy cập, chưa phải trọng số attention."
      }
    >
      <div className="choices">
        {["Causal", "Hai chiều"].map((s, j) => (
          <button key={j} aria-pressed={mask === !j} onClick={() => set(!j)}>
            {s}
          </button>
        ))}
      </div>
      <div className="maskgrid">
        <span />
        {tokens.map((t) => (
          <small key={t}>{t}</small>
        ))}
        {tokens.map((t, j) => (
          <React.Fragment key={t}>
            <button aria-pressed={f === j} onClick={() => jump(j)}>
              {t}
            </button>
            {tokens.map((x, k) => (
              <div
                key={x}
                className={
                  (mask && k > j ? "hiddenCell" : "visibleCell") +
                  (j === f ? " rowOn" : "")
                }
              >
                {mask && k > j ? "×" : "✓"}
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </Lab>
  );
}
function Descent() {
  const [f, jump, control] = useFrames(7),
    [rate, change] = useState(0.2);
  const at = (j) => 3 - 2 * (1 - 2 * rate) ** j,
    w = at(f),
    loss = (w - 3) ** 2,
    X = (x) => 60 + x * 75,
    Y = (v) => 202 - v * 19;
  return (
    <Lab
      title="Thử một bước gradient descent"
      control={control}
      desc={
        "Bước " +
        f +
        " · w = " +
        w.toFixed(2) +
        " · loss = " +
        loss.toFixed(3) +
        (rate === 1
          ? " · Bước quá lớn làm mô hình dao động mà lỗi không giảm."
          : " · Mục tiêu là đáy tại w = 3.")
      }
    >
      <div className="choices">
        {[0.1, 0.2, 0.8, 1].map((r) => (
          <button
            key={r}
            aria-pressed={rate === r}
            onClick={() => {
              change(r);
              jump(0);
            }}
          >
            η = {r}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 570 238"
        className="w-full"
        aria-label="Đồ thị hàm loss bằng bình phương của w trừ ba"
      >
        <path d="M60 202H510" stroke="var(--line)" />
        <path
          d="M60 31 Q285 373 510 31"
          fill="none"
          stroke="var(--green)"
          strokeWidth="3"
        />
        {Array.from({ length: 7 }, (_, j) => (
          <text
            key={j}
            y={225}
            x={X(j)}
            textAnchor="middle"
            fill="currentColor"
          >
            {j}
          </text>
        ))}
        <text x="539" y="225" fill="currentColor">
          w
        </text>
        {Array.from({ length: f }, (_, j) => (
          <circle
            key={j}
            cx={X(at(j))}
            cy={Y((at(j) - 3) ** 2)}
            r="5"
            fill="var(--green)"
            opacity=".4"
          />
        ))}
        <motion.circle
          animate={{ cx: X(w), cy: Y(loss) }}
          transition={{ duration: 0.55 }}
          r="10"
          fill="var(--rust)"
          stroke="var(--paper)"
          strokeWidth="3"
        />
      </svg>
    </Lab>
  );
}
function Trace() {
  const [f, jump, control] = useFrames(5),
    data = ["B", "A", "B", "C", "A"],
    unique = [...new Set(data.slice(0, f + 1))],
    duplicate = data.slice(0, f).includes(data[f]);
  return (
    <Lab
      title="Theo dấu vòng lặp"
      control={control}
      desc={
        "ID " +
        data[f] +
        (duplicate
          ? " đã tồn tại trong seen. Bỏ qua và giữ bản ghi đầu tiên."
          : " chưa từng gặp. Thêm vào seen và nối vào cuối result.")
      }
    >
      <div className="choices">
        {data.map((t, j) => (
          <button key={j} onClick={() => jump(j)} aria-pressed={f === j}>
            {t}
          </button>
        ))}
      </div>
      <div className="trace">
        <code>seen</code>
        <span>{"{ " + [...unique].sort().join(", ") + " }"}</span>
        <code>result</code>
        <div>
          {unique.map((t) => (
            <motion.b
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={t}
            >
              {t}
            </motion.b>
          ))}
        </div>
      </div>
    </Lab>
  );
}
const paths = {
  3: [
    "Độ phủ|100 hồ sơ, chỉ 60 người trả lời. Độ phủ là 60%.",
    "Đối chiếu|Trên cùng 60 ca, số nhãn sai giảm từ 12 xuống 9.",
    "Giới hạn|Chưa biết kết quả của 40 người còn lại. Cần lấy mẫu bổ sung.",
  ],
  7: [
    "Yêu cầu|Giữ bản ghi đầu tiên của ID A, có giá trị 10.",
    "Chạy thử|Gán tiếp A = 20 làm mất dữ liệu cũ. Độ dài vẫn là 1.",
    "Sửa lỗi|Chỉ ghi khi chưa có khóa. Kiểm tra kết quả A = 10.",
  ],
  8: [
    "Ngữ cảnh|Đối chiếu “đá bóng” và “đá lạnh”.",
    "Word2Vec|Nếu cùng mục từ “đá”, hai lần tra cứu trả cùng một vector.",
    "BERT|“bóng” và “lạnh” cung cấp tín hiệu khác nhau để tính lại biểu diễn của “đá”.",
  ],
  10: [
    "Đầu vào|4 câu được đệm tới 12 token. IDs có shape [4, 12].",
    "Đầu ra|Phân loại ba lớp cho mỗi câu, logits có shape [4, 3].",
    "Loss|Đối chiếu với 4 nhãn lớp, lấy trung bình loss trên batch.",
  ],
  11: [
    "Index|Tìm chính xác đoạn nguồn. Nếu thiếu, kiểm tra tài liệu đầu vào và cách chia đoạn.",
    "Top 50|Đoạn đúng ở hạng 18. Thử rerank để vào top 5.",
    "Prompt|Nếu nguồn đúng đã được chèn, so khớp câu trả lời với nguồn.",
  ],
  12: [
    "Tra cứu|Lọc giao dịch trong phạm vi tài khoản đã xác thực.",
    "Làm rõ|Hai giao dịch cùng số tiền. Hỏi thêm giờ chuyển tiền.",
    "Thực thi|Kiểm tra quyền và ý định trước khi tạo yêu cầu hỗ trợ.",
  ],
  13: [
    "OCR|Đọc tổng tiền là 150.000 đồng.",
    "Kiểm tra|Các dòng là 100.000 và 60.000. Xem có giảm giá hay không.",
    "Fallback|Nếu vẫn mâu thuẫn, đọc lại ảnh bằng VLM hoặc nhờ người duyệt.",
  ],
  14: [
    "Tiếp nhận|Ghi mốc tới của request và kiểm tra chiều dài hàng đợi.",
    "Chờ 12 giây|Chưa được xử lý. Xem công suất phục vụ ở cùng mức tải.",
    "Chạy 3 giây|Tổng 15 giây cho request này. Đo cả phân phối trước khi kết luận về P95.",
  ],
  15: [
    "Vấn đề|Một lần báo nhầm có thể tạo nhãn sai.",
    "Lựa chọn|Hỏi lại để lấy thêm bối cảnh, chấp nhận tăng thời gian thu thập.",
    "Bằng chứng|Đo lỗi trước và sau theo cùng một nguồn xác minh độc lập.",
  ],
  17: [
    "Chẩn đoán|Train và validation cùng kém. Thử học một batch rất nhỏ.",
    "Đối chiếu|Nếu train tốt nhưng validation kém, xem split và phân phối.",
    "Thí nghiệm|Chỉ thay đổi một yếu tố như dropout rồi đo lại trên validation.",
  ],
  18: [
    "Route|Ghi lại ID của một request giả tại điểm vào.",
    "Xử lý|So sánh ID trước và sau hàm xử lý.",
    "Response|Nếu ID đổi ở đây, đọc diff của hàm đóng gói và tạo test.",
  ],
  19: [
    "Ca hợp lệ|ID = 0 hợp lệ nhưng được Python coi là falsy.",
    "Ca thiếu|Không có khóa ID thì get trả None.",
    "So sánh|Dùng điều kiện rõ ràng để tách 0, None và chuỗi rỗng.",
  ],
  20: [
    "Khởi tạo|Giữ 4 và 9 trong min-heap có 2 chỗ.",
    "Nhận 7|7 lớn hơn 4. Thay phần tử nhỏ nhất, còn 7 và 9.",
    "Nhận 3|3 nhỏ hơn 7. Bỏ qua và trả về 9, 7.",
  ],
  21: [
    "Chuẩn hóa|Giữ dấu tiếng Việt theo tokenizer của model.",
    "Tách token|Ví dụ minh họa tách “hoàn tiền” thành hai phần.",
    "Tra ID|Hai phần ánh xạ thành 12 và 48 trong từ vựng giả lập.",
  ],
  22: [
    "Đầu vào|Các giá trị 2, 4, 9 có mask 1, 1, 0.",
    "Áp mask|Tổng sau khi loại padding là 2 + 4 + 0 = 6.",
    "Chia đúng|Chỉ có hai token thật. Trung bình bằng 3 thay vì 2.",
  ],
  24: [
    "Baseline|Dự đoán toàn bộ là số dư sẽ đúng 90 trên 100 mẫu.",
    "Lỗi lớp hiếm|Không phát hiện được ca khiếu nại nào. Recall lớp này là 0.",
    "So sánh|Đo macro-F1 và Recall lớp khiếu nại trên cùng split.",
  ],
  25: [
    "BM25|Ưu tiên từ trùng khớp như mã E421.",
    "Dense|Tìm cách diễn đạt khác nhưng cùng ý định.",
    "Gộp hạng|Gộp ứng viên theo thứ hạng, loại ID trùng và đánh giá lại.",
  ],
  26: [
    "Kết quả|Top 5 có 2 tài liệu đúng ở hạng 2 và 5.",
    "Recall@5|Có 4 tài liệu đúng trong toàn bộ kho. Tìm được 2/4.",
    "RR|Tài liệu đúng đầu tiên ở hạng 2 nên reciprocal rank bằng 1/2.",
  ],
  27: [
    "Nguồn|Chính sách nêu thời hạn tối đa 3 ngày làm việc.",
    "Phản hồi|Model nói chắc chắn vào ngày mai.",
    "Đối chiếu|Nguồn không bảo đảm mốc ngày mai. Đánh dấu cam kết thiếu căn cứ.",
  ],
  28: [
    "Dữ liệu|Tài liệu chỉ nêu thời hạn chung, không có ngày cụ thể.",
    "Trích xuất|Trả trường date là null cùng đoạn nguồn.",
    "Kiểm tra|Xác thực schema và kiểm tra từng giá trị có bằng chứng.",
  ],
  29: [
    "Gửi yêu cầu|Máy chủ tạo ticket cho mã yêu cầu K.",
    "Mất kết nối|Client chưa nhận phản hồi dù dữ liệu đã được ghi.",
    "Thử lại|Tra cứu K và trả về ticket cũ. Kiểm tra chỉ có một ticket.",
  ],
  30: [
    "Cấu hình A|40 yêu cầu/giây. P95 là 1,2 giây, đạt giới hạn 2 giây.",
    "Cấu hình B|65 yêu cầu/giây nhưng P95 tới 3,1 giây.",
    "Quyết định|Giữ A làm mốc, thử batch trung gian với cùng tải.",
  ],
  31: [
    "Chia tập|Gán ID cho mỗi hóa đơn gốc trước khi tạo biến thể.",
    "Tạo biến thể|Xoay, làm mờ hoặc cắt góc ảnh, giữ cùng split.",
    "So sánh|Đo lỗi trường tổng tiền theo nhóm ảnh với và không có fallback.",
  ],
  32: [
    "Bất đồng|Một phía muốn tăng Recall, phía kia lo quá tải hỗ trợ.",
    "Hành động|Cùng đặt trần số cảnh báo rồi đo hai ngưỡng trên cùng tập.",
    "Phản hồi|Kể quyết định thật của nhóm và phần bạn chịu trách nhiệm.",
  ],
  33: [
    "Tín hiệu|Giảm 40 lần chuyển tiếp sai trong mẫu.",
    "Ước lượng|Mỗi lần 5 phút, ước tính tiết kiệm 200 phút.",
    "Kiểm tra|Đo lại thời gian thực tế và số lần người dùng quay lại.",
  ],
  34: [
    "Trải nghiệm|Chọn một tính năng thật bạn từng phụ trách.",
    "Khoảng trống|Nêu một việc chưa thể làm độc lập và tác động của nó.",
    "Mục tiêu|Đặt đầu ra 6 tháng có thể kiểm tra bằng một dự án cụ thể.",
  ],
  35: [
    "Bài toán|Vẽ đầu vào, thời điểm dự đoán và khi nào nhãn xuất hiện.",
    "Quyết định|Chọn cách chia dữ liệu, đối chứng và chi phí lỗi.",
    "Hỏi sâu|Nếu nhãn đến muộn thêm 7 ngày, bạn sẽ đổi mốc train thế nào?",
  ],
  36: [
    "Bối cảnh|Chọn lần một tính năng thật không đạt kỳ vọng.",
    "Trách nhiệm|Nói rõ quyết định cá nhân và phản hồi đã nhận.",
    "Thay đổi|Nêu một thay đổi sau đó và cách xác minh hiệu quả.",
  ],
  37: [
    "Lần đầu|Nói thử câu trả lời trong 45 giây.",
    "Đối chiếu|Tìm một kết luận thiếu bằng chứng hoặc chưa rõ vai trò.",
    "Lần sau|Sửa đúng một vấn đề rồi nói lại từ trí nhớ.",
  ],
  38: [
    "Đổi bối cảnh|Chuyển từ fraud sang lọc spam.",
    "Đặt lớp dương|Nếu spam là dương thì chặn nhầm thư quan trọng là FP.",
    "Chọn ngưỡng|Đặt chi phí FP và FN theo bài toán mới, đo trên dữ liệu độc lập.",
  ],
  39: [
    "Mở đầu|Giới thiệu một trải nghiệm có thật trong 45 giây.",
    "Dự án|Bảo vệ một quyết định trong 90 giây. Nêu cả giới hạn.",
    "Kết thúc|Đặt câu hỏi về cách đội đánh giá chất lượng trong thực tế.",
  ],
};
function Walk({ steps }) {
  const [f, jump, control] = useFrames(steps.length);
  return (
    <Lab
      title={steps[f].split("|")[0]}
      control={control}
      desc={
        <motion.div
          key={f}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {steps[f].split("|")[1]}
        </motion.div>
      }
    >
      <div className="route">
        {steps.map((s, j) => (
          <button key={j} onClick={() => jump(j)} aria-pressed={f === j}>
            <b>{j < f ? <CheckIcon /> : "0" + (j + 1)}</b>
            {s.split("|")[0]}
          </button>
        ))}
      </div>
    </Lab>
  );
}
export default function Visual({ i }) {
  if ([4, 5, 16].includes(i)) return <Matrix kind={i} />;
  if (i === 1 || i === 2) return <Timeline split={i === 1} />;
  if (i === 8) return <Vectors />;
  if (i === 10) return <Tensor />;
  if (i === 11 || i === 26) return <Rank />;
  if (i === 14) return <Queue />;
  if (i === 9) return <Attention />;
  if (i === 23) return <Descent />;
  if (i === 6) return <Trace />;
  return paths[i] ? <Walk steps={paths[i]} /> : null;
}
function Vectors() {
  const [f, jump, control] = useFrames(3);
  return (
    <Lab
      title="Một từ, hai nghĩa"
      control={control}
      desc={
        [
          "Hai câu đều có “đá”. Hãy theo dõi vị trí của cùng một từ trong hai câu.",
          "Với cùng mục từ trong Word2Vec, cả hai câu dùng chung vector tra cứu.",
          "BERT cập nhật biểu diễn theo ngữ cảnh. Hai điểm tách ra trong hình minh họa. Đây là tọa độ giả lập, không phải đầu ra đo từ model.",
        ][f]
      }
    >
      <div className="choices">
        {["Hai câu", "Word2Vec", "BERT"].map((t, j) => (
          <button key={t} aria-pressed={f === j} onClick={() => jump(j)}>
            {t}
          </button>
        ))}
      </div>
      <svg
        className="project"
        viewBox="0 0 480 210"
        aria-label="Hai nghĩa của từ đá cùng vị trí trong Word2Vec và tách ra theo ngữ cảnh trong BERT"
      >
        {Array.from({ length: 12 }, (_, k) => (
          <path
            key={k}
            d={"M" + (20 + k * 40) + " 12v186"}
            stroke="var(--border)"
          />
        ))}
        {[25, 65, 105, 145, 185].map((y) => (
          <path key={y} d={"M10 " + y + "h460"} stroke="var(--border)" />
        ))}
        {["sân cỏ", "cầu thủ", "bóng", "nước", "lạnh", "đồ uống"].map(
          (s, j) => (
            <g
              key={s}
              opacity={f === 2 ? 1 : 0.85}
              transform={
                "translate(" +
                [24, 170, 24, 269, 404, 330][j] +
                "," +
                [21, 24, 138, 164, 95, 202][j] +
                ")"
              }
            >
              <circle r="3" fill="var(--muted)" />
              <text x="6" y="4">
                {s}
              </text>
            </g>
          ),
        )}
        {[0, 1].map((j) => {
          const x = f === 1 ? 240 : j ? 365 : 110,
            y = f === 1 ? 105 : f === 0 ? 105 : j ? 143 : 62;
          return (
            <motion.g
              key={j}
              animate={{ x, y }}
              initial={false}
              className={"series" + j}
            >
              <circle r={j ? 6 : 10} fill={"var(--series)"} />
              <text
                textAnchor="middle"
                y={j ? 25 : -18}
                style={{ fill: "var(--series)", fontWeight: 600 }}
              >
                {j ? "Uống đá lạnh" : "Đi đá bóng"}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </Lab>
  );
}
function Rank() {
  const [f, jump, control] = useFrames(4),
    names = [
      "Biểu phí thẻ",
      "Hủy giao dịch",
      "Trạng thái ví",
      "Thời hạn hoàn tiền",
      "Điều kiện hoàn tiền",
    ],
    indices = [
      [0, 3, 1, 2, 4],
      [0, 3, 1, 2, 4],
      [3, 4, 0, 2, 1],
      [3, 4, 0, 2, 1],
    ][f],
    k = [2, 5, 5, 2][f],
    correct = indices.slice(0, k).filter((v) => v >= 3).length;
  return (
    <Lab
      title="Tìm tài liệu về hoàn tiền"
      control={control}
      desc={
        [
          "Top 2 chỉ chứa một trong hai đoạn cần thiết.",
          "Mở rộng lên 5 ứng viên giúp tìm cả hai đoạn, nhưng thêm cả nội dung nhiễu.",
          "Reranker đưa hai đoạn liên quan lên đầu danh sách.",
          "Chỉ gửi hai đoạn đầu vào prompt. Lần này giữ đủ bằng chứng mà không đưa thêm các đoạn nhiễu.",
        ][f]
      }
    >
      <div className="choices">
        {["Top 2", "Top 5", "Rerank", "Chọn lại"].map((s, j) => (
          <button key={s} aria-pressed={j === f} onClick={() => jump(j)}>
            {s}
          </button>
        ))}
      </div>
      <div className="ranklist">
        {names.map((name, j) => {
          let rank = indices.indexOf(j);
          return (
            <motion.div
              key={name}
              className={j >= 3 ? "relevant" : ""}
              animate={{ y: rank * 44, opacity: rank >= k ? 0.84 : 1 }}
              initial={false}
            >
              <small>{rank + 1}</small>
              <b>{name}</b>
              {j >= 3 && <CheckIcon />}
              <small>{rank >= k ? "Bỏ qua" : "Giữ"}</small>
            </motion.div>
          );
        })}
      </div>
      <strong>
        Recall@{k} = {correct}/2
      </strong>{" "}
      &nbsp; · &nbsp; RR = {indices[0] === 3 ? "1" : "0,5"}
    </Lab>
  );
}
function Queue() {
  const [f, jump, control] = useFrames(6),
    [rate, set] = useState(12),
    arrive = 16,
    waiting = Math.max(0, (arrive - rate) * (f + 1));
  return (
    <Lab
      title="Khi yêu cầu đến nhanh hơn GPU xử lý"
      control={control}
      desc={
        "Trong " +
        (f + 1) +
        " giây, nhận " +
        arrive * (f + 1) +
        " yêu cầu. Đã xử lý " +
        Math.min(arrive, rate) * (f + 1) +
        " yêu cầu. " +
        (waiting
          ? "Nếu dừng nhận thêm, cần khoảng " +
            (waiting / rate).toLocaleString("vi-VN", {
              maximumFractionDigits: 1,
            }) +
            " giây để xử lý phần tồn."
          : "Hàng đợi không tăng với tải đều ở mức này.")
      }
    >
      <p>
        Mô hình đơn giản với tải đều 16 yêu cầu mỗi giây và hàng đợi ban đầu
        rỗng.
      </p>
      <label className="spread">
        Công suất mỗi giây · {rate}
        <input
          type="range"
          min="8"
          max="24"
          step="2"
          value={rate}
          onChange={(e) => {
            set(+e.target.value);
            jump(f);
          }}
        />
      </label>
      <div className="queue">
        <div className="spread">
          <strong>Hàng đợi</strong>
          <b>{waiting} yêu cầu</b>
        </div>
        <div className="slots">
          {Array.from({ length: 48 }, (_, j) => (
            <motion.i
              key={j}
              initial={false}
              animate={{
                scale: j < waiting ? 1 : 0.58,
                opacity: j < waiting ? 1 : 0.28,
              }}
              transition={{ delay: j * 0.006 }}
              style={{
                background: j < waiting ? "var(--rust)" : "var(--muted)",
              }}
            />
          ))}
        </div>
      </div>
    </Lab>
  );
}
function Tensor() {
  const [f, jump, control] = useFrames(3);
  const shapes = [
      [4, 12],
      [4, 3],
      [4, 1],
    ],
    [r, c] = shapes[f];
  return (
    <Lab
      title="Theo dấu một batch"
      desc={
        [
          "Bốn câu, mỗi hàng có 12 vị trí. Các ô nhạt là padding.",
          "Mỗi câu nhận ba điểm thô, mỗi điểm cho một lớp. So sánh các điểm trong cùng hàng.",
          "Chọn chỉ số lớp có điểm lớn nhất ở từng hàng. Đây là dự đoán, nhãn thật đến từ dữ liệu đã gán nhãn.",
        ][f]
      }
      control={control}
    >
      <div className="choices">
        {["Token IDs", "Logits", "Dự đoán"].map((s, j) => (
          <button key={s} aria-pressed={f === j} onClick={() => jump(j)}>
            {s}
          </button>
        ))}
      </div>
      <div
        className="tensor"
        style={{ gridTemplateColumns: "repeat(" + c + ",1fr)" }}
      >
        {Array.from({ length: r * c }, (_, j) => {
          const v = [
              [0.4, 0.2, 1.2],
              [0.9, 0.3, 0.2],
              [0.5, 1.1, 0.1],
              [0.2, 1.5, 0.8],
            ],
            row = Math.floor(j / c),
            best = [2, 0, 1, 1][row],
            padding = j % c >= [8, 11, 6, 9][row];
          return (
            <motion.span
              key={f + "-" + j}
              className={
                f === 0 && padding
                  ? "pad"
                  : f === 1 && j % c !== best
                    ? "other"
                    : ""
              }
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: j * 0.008 }}
            >
              {f === 0
                ? padding
                  ? "·"
                  : 1 + ((j * 31) % 96)
                : f === 1
                  ? v[row][j % c]
                  : best}
            </motion.span>
          );
        })}
      </div>
      <b>Shape {["[4, 12]", "[4, 3]", "[4]"][f]}</b>
    </Lab>
  );
}

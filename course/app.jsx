"use client";
import Visual, { useFrames } from "./labs";
import React, { useState as useValue, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "framer-motion";
import {
  ReaderIcon,
  CalendarIcon,
  CardStackIcon,
  BarChartIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  CheckIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  HamburgerMenuIcon,
  Cross2Icon,
  BookmarkIcon,
  LightningBoltIcon,
  DownloadIcon,
  UploadIcon,
  CodeIcon,
  CubeIcon,
  LayersIcon,
  TargetIcon,
  CheckCircledIcon,
  ResetIcon,
  FileTextIcon,
  StackIcon,
  MoonIcon,
  SunIcon,
} from "@radix-ui/react-icons";
const pack = JSON.parse(document.getElementById("pack").textContent);
const lessons = pack.metadata.lessons,
  groups = [...new Set(lessons.map((l) => l.group))];
const plan = [
  [4, "Đặt quy tắc kiểm tra nhãn và vẽ nguồn dữ liệu."],
  [17, 5, "Tự dựng bảng lỗi và giải thích chi phí FP, FN."],
  [6, "Chọn ngưỡng và nêu ảnh hưởng của nhóm chưa phản hồi."],
  [7, 21, "Lọc ID trùng theo thứ tự và lấy top 10 điểm."],
  [20, "Viết test cho ID thiếu, ID 0 và ID lặp."],
  [2, 3, "Vẽ mốc chia dữ liệu với nhãn đến muộn."],
  [16, "Kể lại một quyết định trong 90 giây."],
  [9, "Tìm một từ đa nghĩa và đặt hai câu khác nhau."],
  [22, "Đi từ câu tiếng Việt đến dãy ID."],
  [10, "Vẽ mask cho chuỗi 4 token."],
  [11, 24, "Giải thích shape của logits và một bước SGD."],
  [25, "So sánh baseline với classifier trên dữ liệu lệch."],
  [8, 23, "Review một diff và thử lỗi padding."],
  [1, 18, "Chọn checkpoint và giải thích khả năng tổng quát hóa."],
  [29, "Vẽ sơ đồ luồng của một ứng dụng LLM đã làm."],
  [26, 12, 27, "Tìm lỗi giữa retrieval và generation."],
  [13, "Xử lý hai giao dịch cùng khớp."],
  [30, "Mô tả test timeout không tạo ticket trùng."],
  [14, 32, "Đánh giá lỗi số tiền trên ảnh biên lai."],
  [15, 31, "Tách thời gian chờ và thời gian chạy model."],
  [28, "Bảo vệ lựa chọn giữa chất lượng, độ trễ và chi phí."],
  [36, "Phỏng vấn thử từ dữ liệu đến debug."],
  [38, "Nói lại câu yếu nhất trong 45 giây."],
  [33, "Kể một bất đồng trong nhóm và cách xử lý."],
  [34, "Đề xuất cách đo tác động người dùng."],
  [35, "Luyện trả lời vì sao bạn chọn vị trí này ở MoMo."],
  [37, "Thực hiện một lượt phỏng vấn leadership."],
  [39, "Chọn hai điểm yếu bằng tình huống mới."],
  [19, 38, "Sửa hai điểm yếu, mỗi phiên một điểm."],
  [40, "Diễn tập và ghi lại giới hạn còn lại."],
];
const phases = [
  "ML và dữ liệu",
  "NLP và mô hình",
  "Hệ thống AI",
  "Luyện phỏng vấn",
  "Tổng duyệt",
];
const key = "applied-ai.vi.1",
  digits = (n) => String(n).padStart(2, "0"),
  today = () => Math.floor((Date.now() + 25200000) / 86400000),
  date = (d) =>
    new Date(d * 86400000).toLocaleDateString("vi-VN", { timeZone: "UTC" }),
  normal = (s) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replaceAll("đ", "d");
function parse(x) {
  if (
    !x ||
    !Number.isInteger(x.i) ||
    !lessons[x.i] ||
    typeof x.done !== "object" ||
    !x.done ||
    Array.isArray(x.done) ||
    !Object.entries(x.done).every(
      ([k, r]) =>
        String(+k) === k &&
        lessons[k] &&
        Number.isInteger(r.level) &&
        r.level >= 0 &&
        r.level <= 4 &&
        (r.level === 4
          ? r.due === null
          : Number.isInteger(r.due) && r.due > 0 && r.due < 100000),
    )
  )
    throw Error();
  return {
    i: x.i,
    done: x.done,
    saved: Array.isArray(x.saved)
      ? x.saved.filter((k) => Number.isInteger(k) && lessons[k])
      : [],
    dark: !!x.dark,
  };
}
let initial = { i: 0, done: {}, saved: [], dark: false },
  warning = "";
try {
  if (localStorage.getItem(key))
    initial = parse(JSON.parse(localStorage.getItem(key)));
} catch {
  warning = "Không đọc được tiến độ. Hãy nhập bản sao trong Tiến độ.";
}
const order = groups.flatMap((g) =>
  lessons.flatMap((l, i) => (l.group === g ? [i] : [])),
);
const num = (i) => digits(order.indexOf(i) + 1);
const tabs = [
  ["Bài học", ReaderIcon],
  ["Lộ trình", CalendarIcon],
  ["Ôn tập", CardStackIcon],
  ["Tiến độ", BarChartIcon],
];
function Chart() {
  const [epoch, set, control] = useFrames(6, 2);
  const train = [0.8, 0.55, 0.35, 0.2, 0.1, 0.03],
    val = [0.85, 0.6, 0.42, 0.48, 0.65, 0.9];
  const fmt = (x) => x.toFixed(2).replace(".", ",");
  const X = (i) => 48 + i * 116,
    Y = (v) => 228 - 204 * v;
  const path = (a) =>
    a.reduce(
      (str, v, i) =>
        i
          ? str +
            " C " +
            (X(i - 1) + 46) +
            " " +
            (Y(a[i - 1]) + slope(a, i - 1) * 0.4) +
            " " +
            (X(i) - 46) +
            " " +
            (Y(v) - slope(a, i) * 0.4) +
            " " +
            X(i) +
            " " +
            Y(v)
          : "M48 " + Y(v),
      "",
    );
  function slope(a, i) {
    if (!i) return Y(a[1]) - Y(a[0]);
    if (i === 5) return Y(a[5]) - Y(a[4]);
    const u = Y(a[i]) - Y(a[i - 1]),
      v = Y(a[i + 1]) - Y(a[i]);
    return u * v <= 0 ? 0 : (2 * u * v) / (u + v);
  }
  const series = [train, val],
    names = ["Train loss", "Validation loss"];
  return (
    <section className="experiment">
      <div className="readings">
        {series.map((a, j) => (
          <div key={j} className={"reading series" + j}>
            <span>
              <i />
              {names[j]}
            </span>
            <strong key={epoch}>{fmt(a[epoch])}</strong>
            <small>
              {epoch === 0
                ? "Mốc ban đầu"
                : (a[epoch] > a[epoch - 1] ? "Tăng " : "Giảm ") +
                  fmt(Math.abs(a[epoch] - a[epoch - 1])) +
                  " từ epoch " +
                  epoch}
            </small>
            <svg viewBox="0 0 132 78" aria-hidden="true">
              {[3, 2, 1, 0].map((k) => (
                <g
                  key={k}
                  transform={"translate(0 " + k * 5 + ")"}
                  opacity={1 - k * 0.24}
                >
                  <path
                    d={a
                      .map(
                        (v, i) =>
                          (i ? "L" : "M") + (i * 23 + 7) + " " + (55 - 46 * v),
                      )
                      .join(" ")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={k ? 1 : 2}
                  />
                </g>
              ))}
              <motion.circle
                initial={false}
                animate={{ cx: epoch * 23 + 7, cy: 55 - a[epoch] * 46 }}
                fill="currentColor"
                stroke="var(--paper)"
                strokeWidth="2"
                r="5"
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="scope">
        <div className="spread">
          <h2>Loss qua 6 epoch</h2>
          <span className="epochLabel">Epoch {epoch + 1}</span>
        </div>
        <div className="instrument">
          <div className="graph">
            <svg
              viewBox="0 0 660 263"
              className="chartArt"
              role="img"
              aria-label="Train loss giảm suốt sáu epoch. Validation loss giảm tới epoch 3 rồi tăng trở lại."
            >
              <defs>
                <pattern
                  id="hatch"
                  patternUnits="userSpaceOnUse"
                  width="7"
                  height="7"
                  patternTransform="rotate(30)"
                >
                  <path
                    d="M0 0V7"
                    stroke="var(--rust)"
                    strokeWidth="1"
                    opacity=".32"
                  />
                </pattern>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <text x="0" y={Y(v) + 5}>
                    {fmt(v)}
                  </text>
                  <path d={"M48 " + Y(v) + "H639"} stroke="var(--border)" />
                </g>
              ))}
              <motion.path
                initial={false}
                animate={{ opacity: epoch >= 3 ? 1 : 0 }}
                fill="url(#hatch)"
                d={
                  path(val) +
                  " " +
                  train
                    .map((v, i) => "L" + X(i) + " " + Y(v))
                    .reverse()
                    .join(" ") +
                  "Z"
                }
              />
              <motion.g initial={false} animate={{ x: X(epoch) }}>
                <path
                  d="M0 12V228"
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                />
              </motion.g>
              {series.map((a, k) => (
                <g key={k} className={"series" + k}>
                  <motion.path
                    d={path(a)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                  />
                  {a.map((v, i) => (
                    <circle
                      key={i}
                      cx={X(i)}
                      cy={Y(v)}
                      r={3.5}
                      fill="currentColor"
                    />
                  ))}
                  <motion.circle
                    initial={false}
                    animate={{ cx: X(epoch), cy: Y(a[epoch]) }}
                    r="7"
                    strokeWidth="3"
                    stroke="var(--paper)"
                    fill="currentColor"
                  />
                </g>
              ))}
              {val.map((v, i) => (
                <g key={i}>
                  <text x={X(i)} y="253" textAnchor="middle">
                    {i + 1}
                  </text>
                  <rect
                    x={X(i) - 32}
                    width="64"
                    height="256"
                    fill="transparent"
                    onClick={() => set(i)}
                    className="cursor-pointer"
                  />
                </g>
              ))}
            </svg>
          </div>
          <div className="annotation" aria-live="polite">
            <span>Quan sát</span>
            <motion.div
              key={epoch}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3>
                {epoch < 2
                  ? "Đang học"
                  : epoch === 2
                    ? "Giữ epoch 3"
                    : "Có dấu hiệu overfitting"}
              </h3>
              <p>
                {epoch < 2
                  ? "Hai đường loss còn giảm. Hãy xem lượt tiếp theo trước khi chọn checkpoint."
                  : epoch === 2
                    ? "Validation loss thấp nhất ở 0,42. Từ đây, train loss vẫn giảm nhưng validation loss bắt đầu tăng."
                    : "So với epoch 3, validation loss tăng " +
                      fmt(val[epoch] - 0.42) +
                      " dù train loss giảm. Model khớp tập train hơn nhưng dự đoán tập mới kém đi."}
              </p>
            </motion.div>
          </div>
        </div>
        <div className="console">
          <div className="epochs">
            {train.map((_, i) => (
              <button
                key={i}
                aria-label={"Epoch " + (i + 1)}
                aria-pressed={epoch === i}
                onClick={() => set(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {control}
        </div>
      </div>
    </section>
  );
}
const snippets = {
  6: 'seen, result = set(), []\nfor row in rows:\n    if row["id"] not in seen:\n        seen.add(row["id"])\n        result.append(row)',
  2: "scaler.fit(X_train)\ntrain = scaler.transform(X_train)\ntest = scaler.transform(X_test)",
  22: "weights = mask.unsqueeze(-1)\ntotal = (hidden * weights).sum(dim=1)\npooled = total / weights.sum(dim=1).clamp_min(1)",
  23: "optimizer.zero_grad()\nlogits = model(x)\nloss = criterion(logits, y)\nloss.backward()\noptimizer.step()",
  10: "import torch\nscores = torch.tensor([[0.3, 1.2, -0.4]])\ny = torch.tensor([1])\nprint(scores.shape)  # [1, 3]\nprint(torch.nn.functional.cross_entropy(scores, y))",
  19: 'def has_id(row):\n    return row.get("id") not in (None, "")\n\nassert has_id({"id": 0})\nassert not has_id({})',
  20: "import heapq\nprint(heapq.nlargest(2, [4, 9, 7, 3]))  # [9, 7]",
};
function Lesson({ i, done, pass, go, saved, toggle }) {
  const [attempt, set] = useValue(-1),
    [quiz, show] = useValue(false),
    a = lessons[i],
    q = pack.quiz_questions[i],
    ok = q.options[attempt] === q.answer;
  const next = order[order.indexOf(i) + 1],
    card = pack.flashcards[i];
  return (
    <>
      <div className="crumb spread">
        <span>
          {a.group} <em>/</em> Bài {num(i)} {done && <CheckCircledIcon />}
        </span>
        <button className="keep" aria-pressed={saved} onClick={toggle}>
          <BookmarkIcon />
          {saved ? "Đã lưu" : "Lưu bài"}
        </button>
      </div>
      <h1>
        {i === 0 ? (
          <>
            Overfitting <span>và chọn checkpoint</span>
          </>
        ) : (
          a.title
        )}
      </h1>
      <div className="switcher">
        {["Bài giảng", "Thực hành"].map((v, k) => (
          <button
            key={v}
            className="tab"
            aria-pressed={quiz === !!k}
            onClick={() => show(!!k)}
          >
            {v}
          </button>
        ))}
      </div>
      {!quiz ? (
        <>
          <p className="intro">
            {a.body
              .split("**")
              .map((s, j) => (j % 2 ? <strong key={j}>{s}</strong> : s))}
          </p>
          {i === 0 && <Chart />}
          {i !== 0 && <Visual i={i} />}
          <div className="example">
            <h2 className="flex gap-2 items-center">Ví dụ mẫu</h2>
            {a.example.split("\n").map((s, j) => (
              <p key={j}>{s}</p>
            ))}
            {snippets[i] && <pre>{snippets[i]}</pre>}
          </div>
          <div className="footer">
            <span>Thử giải thích lại bằng lời của bạn.</span>
            <button
              className="btn"
              onClick={() => {
                show(true);
                scrollTo(0, 0);
              }}
            >
              Làm bài tập <ArrowRightIcon />
            </button>
          </div>
        </>
      ) : (
        <section className="panel">
          <div className="eyebrow">Chọn một đáp án</div>
          <h2 className="my-4">{q.question}</h2>
          {q.options.map((o, j) => (
            <button
              key={j}
              className={"opt " + (attempt === j ? (ok ? "good" : "bad") : "")}
              disabled={ok}
              onClick={() => {
                set(j);
                if (o === q.answer) pass();
              }}
            >
              <b>{"ABC"[j]}</b>
              {o}
            </button>
          ))}
          <div role="status">
            {attempt !== -1 && (
              <div className={ok ? "tip" : "tip bad"}>
                {ok
                  ? "Chính xác. " + q.explanation
                  : "Chưa đúng. Đọc lại ví dụ rồi thử thêm một lần."}
              </div>
            )}
          </div>
          {ok && (
            <>
              <h3 className="mt-6">Tự nói lại</h3>
              <p>{card.front}</p>
              <details>
                <summary>Đối chiếu câu trả lời</summary>
                <p>{card.back}</p>
              </details>
            </>
          )}
          <div className="footer">
            <button className="plain" onClick={() => show(false)}>
              <ArrowLeftIcon />
              Bài giảng
            </button>
            {ok && (
              <button
                className="btn"
                onClick={() => go(next === undefined ? "progress" : next)}
              >
                {next === undefined ? "Tiến độ" : "Bài tiếp theo"}
                <ArrowRightIcon />
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
function Review({ due, done, rate, go }) {
  const [back, flip] = useValue(false),
    id = due[0],
    c = pack.flashcards[id],
    future = Object.values(done)
      .filter((r) => r.due !== null)
      .map((r) => r.due);
  return (
    <>
      <div className="eyebrow">Ghi nhớ chủ động</div>
      <h1>Ôn tập</h1>
      <p>
        Sau khi làm đúng, bài sẽ trở lại vào ngày 1, 3, 7 và 14. Mốc ôn tiếp
        theo tính từ lần bạn tự trả lời.
      </p>
      <section className="panel">
        {c ? (
          <>
            <div className="eyebrow">
              {due.length} thẻ đến hạn · Bài {num(+id)}
            </div>
            <h2 className="my-6">{c.front}</h2>
            {back ? (
              <>
                <p>{c.back}</p>
                <div className="footer">
                  <button
                    className="plain"
                    onClick={() => {
                      flip(false);
                      rate(id, false);
                    }}
                  >
                    <ResetIcon />
                    Ôn lại ngày mai
                  </button>
                  <button
                    className="btn"
                    onClick={() => {
                      flip(false);
                      rate(id, true);
                    }}
                  >
                    Đã nhớ <CheckIcon />
                  </button>
                </div>
              </>
            ) : (
              <button className="btn" onClick={() => flip(true)}>
                Xem đáp án
              </button>
            )}
          </>
        ) : (
          <>
            <h2>Chưa có thẻ đến hạn</h2>
            <p>
              {future.length
                ? "Lần ôn tiếp theo vào " + date(Math.min(...future)) + "."
                : "Làm đúng bài tập để mở thẻ ôn."}
            </p>
            <button className="btn" onClick={() => go("learn")}>
              Tiếp tục học <ArrowRightIcon />
            </button>
          </>
        )}
      </section>
    </>
  );
}
function App() {
  const [s, update] = useValue(initial),
    [warn, error] = useValue(warning),
    [tab, view] = useValue(0),
    [day, tick] = useValue(today()),
    [query, search] = useValue(""),
    [marked, filter] = useValue(false),
    [open, expand] = useValue([lessons[s.i].group]),
    [drawer, menu] = useValue(false),
    [msg, notify] = useValue(""),
    ref = useRef();
  const done = s.done,
    count = Object.keys(done).length,
    due = Object.keys(done)
      .filter((k) => done[k].due !== null && done[k].due <= day)
      .sort((a, b) => done[a].due - done[b].due);
  function navigate() {
    const route = location.hash.slice(1),
      i = order[Number(route.split("/")[1]) - 1],
      t = ["learn", "plan", "review", "progress"].indexOf(route);
    if (route.startsWith("lesson/") && i !== undefined) {
      update((x) => ({ ...x, i }));
      expand([lessons[i].group]);
      search("");
      filter(false);
    }
    view(Math.max(t, 0));
    notify("");
    menu(false);
    scrollTo(0, 0);
  }
  function go(r) {
    const hash = typeof r === "number" ? "lesson/" + num(r) : r;
    if (location.hash === "#" + hash) navigate();
    else location.hash = hash;
  }
  useEffect(() => {
    navigate();
    addEventListener("hashchange", navigate);
    let tm = setInterval(() => tick(today()), 30000);
    return () => {
      removeEventListener("hashchange", navigate);
      clearInterval(tm);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.dark);
    try {
      if (!warning || s !== initial)
        localStorage.setItem(key, JSON.stringify(s));
    } catch {
      error("Không lưu được trên máy này. Hãy xuất tiến độ trước khi đóng.");
    }
  }, [s]);
  useEffect(() => {
    if (drawer) ref.current.showModal();
    else ref.current.close();
  }, [drawer]);
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ course: key, ...s })], {
        type: "application/json",
      }),
    );
    a.download = "applied-ai-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function restore(e) {
    const f = e.target.files[0];
    if (!f) return;
    try {
      let obj = JSON.parse(await f.text());
      if (obj.course !== key) throw Error();
      const loaded = parse(obj);
      if (confirm("Thay tiến độ hiện tại bằng bản sao đã chọn?")) {
        update(loaded);
        expand([lessons[loaded.i].group]);
        notify("Đã nhập tiến độ.");
        error("");
      }
    } catch {
      notify("Bản sao không hợp lệ. Tiến độ cũ được giữ nguyên.");
    }
    e.target.value = "";
  }
  const matched = order.filter(
    (i) =>
      (!marked || s.saved.includes(i)) &&
      normal(lessons[i].title + " " + lessons[i].group).includes(
        normal(query.trim()),
      ),
  );
  function sidebar() {
    return (
      <>
        <div className="spread">
          <h2>Mục lục</h2>
          <button
            onClick={() => filter(!marked)}
            className="icon"
            aria-label="Chỉ xem bài đã lưu"
            aria-pressed={marked}
          >
            <BookmarkIcon />
          </button>
        </div>
        <div className="search">
          <MagnifyingGlassIcon />
          <input
            aria-label="Tìm bài học"
            placeholder="Tìm bài học"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button
              className="icon"
              aria-label="Xóa tìm kiếm"
              onClick={() => search("")}
            >
              <Cross2Icon />
            </button>
          )}
        </div>
        {marked && (
          <button className="plain w-full mb-3" onClick={() => filter(false)}>
            Đang xem bài đã lưu <Cross2Icon />
          </button>
        )}
        {!matched.length && (
          <p>
            {marked
              ? "Không có bài đã lưu phù hợp."
              : "Không tìm thấy bài phù hợp."}
          </p>
        )}
        {groups.map((g, j) => {
          let ids = matched.filter((i) => lessons[i].group === g),
            Icon = [LayersIcon, CodeIcon, CubeIcon, StackIcon, TargetIcon][j];
          if (!ids.length) return null;
          const visible = open.includes(g) || !!query || marked;
          return (
            <section key={g} className="group">
              <button
                aria-expanded={visible}
                className="gbtn"
                onClick={() => {
                  if (query || marked) {
                    search("");
                    filter(false);
                    expand([g]);
                  } else
                    expand(
                      visible ? open.filter((k) => k !== g) : [...open, g],
                    );
                }}
              >
                <Icon />
                <span>{g}</span>
                <small>
                  {ids.filter((k) => done[k]).length}/{ids.length}
                </small>
                <ChevronDownIcon className={visible ? "rotate-180" : ""} />
              </button>
              {visible &&
                ids.map((i) => (
                  <button
                    key={i}
                    className="item"
                    aria-current={!tab && i === s.i ? "page" : undefined}
                    onClick={() => go(i)}
                  >
                    {done[i] ? (
                      <CheckCircledIcon className="green" />
                    ) : (
                      <small>{num(i)}</small>
                    )}
                    {lessons[i].title}
                  </button>
                ))}
            </section>
          );
        })}
      </>
    );
  }
  return (
    <>
      <header>
        <div className="shell spread">
          <button className="logo" onClick={() => go("learn")}>
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <path
                d="M2 21 11 5h5L7 21zm8 2L19 7h5l-9 16zm9 0 4-7 4 7z"
                fill="currentColor"
              />
            </svg>
            Applied AI Lab
          </button>
          <nav>
            {tabs.map(([name, Icon], k) => (
              <button
                key={name}
                aria-current={k === tab ? "page" : undefined}
                onClick={() => go(["learn", "plan", "review", "progress"][k])}
              >
                <Icon />
                {name}
                {k === 2 && due.length > 0 && <b>{due.length}</b>}
              </button>
            ))}
          </nav>
          <div className="flex gap-3 items-center">
            <button
              className="icon"
              aria-label={s.dark ? "Giao diện sáng" : "Giao diện tối"}
              onClick={() => update({ ...s, dark: !s.dark })}
            >
              {s.dark ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              className="icon mobile"
              aria-label="Mở mục lục"
              onClick={() => menu(true)}
            >
              <HamburgerMenuIcon />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={ref} onCancel={() => menu(false)}>
        <button
          className="icon float-right ml-2"
          aria-label="Đóng"
          onClick={() => menu(false)}
        >
          <Cross2Icon />
        </button>
        {sidebar()}
      </dialog>
      {warn && (
        <div className="tip bad" role="alert">
          {warn}
        </div>
      )}
      <div className="shell layout">
        <aside>
          <div className="summary">
            <div className="spread text-sm">
              <strong>Tiến độ khóa học</strong>
              <span>
                {count} / {lessons.length}
              </span>
            </div>
            <progress
              value={count}
              max={lessons.length}
              aria-label="Số bài đã làm đúng"
            />
          </div>
          {sidebar()}
        </aside>
        <motion.main
          key={tab + "-" + s.i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
        >
          {tab === 0 && (
            <Lesson
              i={s.i}
              saved={s.saved.includes(s.i)}
              toggle={() =>
                update({
                  ...s,
                  saved: s.saved.includes(s.i)
                    ? s.saved.filter((k) => k !== s.i)
                    : [...s.saved, s.i],
                })
              }
              done={done[s.i]}
              pass={() => {
                if (!done[s.i])
                  update({
                    ...s,
                    done: { ...done, [s.i]: { level: 0, due: today() + 1 } },
                  });
              }}
              go={go}
            />
          )}
          {tab === 1 && (
            <>
              <div className="eyebrow">Học theo ngày</div>
              <h1>Lộ trình 30 ngày</h1>
              <p>
                Mỗi ngày tập trung vào một đầu ra. Dấu tích cho biết bạn đã trả
                lời đúng các câu hỏi của ngày đó.
              </p>
              {plan.map((a, j) => (
                <React.Fragment key={j}>
                  {j % 7 === 0 && <h2 className="mt-8">{phases[j / 7]}</h2>}
                  <section className="task">
                    <strong className="green flex gap-2">
                      Ngày {digits(j + 1)}
                      {a.slice(0, -1).every((k) => done[k - 1]) && (
                        <CheckCircledIcon />
                      )}
                    </strong>
                    <div>
                      <strong>{a.at(-1)}</strong>
                      {a.slice(0, -1).map((k) => (
                        <button
                          className="link"
                          key={k}
                          onClick={() => go(k - 1)}
                        >
                          {lessons[k - 1].title}
                          <ArrowRightIcon />
                        </button>
                      ))}
                    </div>
                  </section>
                </React.Fragment>
              ))}
            </>
          )}
          {tab === 2 && (
            <Review
              due={due}
              done={done}
              go={go}
              rate={(id, ok) => {
                let level = ok ? done[id].level + 1 : 0;
                update({
                  ...s,
                  done: {
                    ...done,
                    [id]: {
                      level,
                      due: level === 4 ? null : today() + [1, 2, 4, 7][level],
                    },
                  },
                });
              }}
            />
          )}
          {tab === 3 && (
            <>
              <div className="eyebrow">Dữ liệu trên thiết bị</div>
              <h1>Tiến độ của bạn</h1>
              <p>
                Đã làm đúng {count}/{lessons.length} bài. Tiến độ lưu riêng theo
                trình duyệt và địa chỉ web. Xuất bản sao trước khi chuyển địa
                chỉ, đổi máy hoặc dùng bản offline.
              </p>
              <div className="flex flex-wrap gap-3 my-6">
                <button className="btn" onClick={backup}>
                  <DownloadIcon />
                  Xuất tiến độ
                </button>
                <button
                  className="plain"
                  onClick={() => document.querySelector("#upload").click()}
                >
                  <UploadIcon />
                  Nhập bản sao
                </button>
                <input
                  hidden
                  id="upload"
                  type="file"
                  accept=".json"
                  onChange={restore}
                />
              </div>
              <div role="status">{msg}</div>
              {order.map((k) => (
                <button className="record spread" key={k} onClick={() => go(k)}>
                  <strong>
                    {num(k)} · {lessons[k].title}
                  </strong>
                  <small>
                    {done[k]
                      ? done[k].due === null
                        ? "Đã ôn 4 lần"
                        : "Ôn " + date(done[k].due)
                      : "Chưa hoàn tất"}
                  </small>
                </button>
              ))}
            </>
          )}
        </motion.main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <MotionConfig
    reducedMotion="user"
    transition={{ duration: 0.32, ease: [0.22, 0.65, 0.3, 1] }}
  >
    <App />
  </MotionConfig>,
);

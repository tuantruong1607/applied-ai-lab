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
  [4],
  [17, 5],
  [6],
  [7, 21],
  [20],
  [2, 3],
  [16],
  [9],
  [22],
  [10],
  [11, 24],
  [25],
  [8, 23],
  [1, 18],
  [29],
  [26, 12, 27],
  [13],
  [30],
  [14, 32],
  [15, 31],
  [28],
  [36],
  [38],
  [33],
  [34],
  [35],
  [37],
  [39],
  [19, 38],
  [40],
];
const phases = [
  "ML và dữ liệu",
  "NLP và mô hình",
  "Hệ thống AI",
  "Tình huống phỏng vấn",
  "Tổng hợp",
];
const key = "applied-ai.vi.1",
  digits = (n) => String(n).padStart(2, "0"),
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
  warning = "Không đọc được dữ liệu. Hãy nhập bản sao trong Đã lưu.";
}
const order = groups.flatMap((g) =>
  lessons.flatMap((l, i) => (l.group === g ? [i] : [])),
);
const num = (i) => digits(order.indexOf(i) + 1);
const tabs = [
  ["Bài học", ReaderIcon],
  ["Lộ trình", CalendarIcon],
  ["Đã lưu", BookmarkIcon],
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
function Lesson({ i, go, saved, toggle }) {
  const a = lessons[i],
    ix = order.indexOf(i);
  return (
    <>
      <div className="crumb spread">
        <span>
          {a.group} <em>/</em> Bài {num(i)}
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
      <p className="intro">
        {a.body
          .split("**")
          .map((s, j) => (j % 2 ? <strong key={j}>{s}</strong> : s))}
      </p>
      <div className="reading-jump">
        <button
          onClick={() =>
            document.querySelector(".reading-text").scrollIntoView()
          }
        >
          Đọc phân tích <ChevronDownIcon />
        </button>
        <button
          onClick={() => document.getElementById("incident").scrollIntoView()}
        >
          Tình huống production <ChevronDownIcon />
        </button>
      </div>
      {i === 0 && <Chart />}
      {i !== 0 && <Visual i={i} />}
      <article className="reading-text">
        {a.sections.map(([heading, ...paras], j) => (
          <section
            key={heading}
            id={j === a.sections.length - 1 ? "incident" : undefined}
          >
            {j === a.sections.length - 1 && (
              <div className="incident-label">
                <LightningBoltIcon />
                Tình huống production · Giả lập
              </div>
            )}
            <h2>{heading}</h2>
            {paras.map((t, k) =>
              t.startsWith("|") ? (
                <div key={k} className="data-wrap">
                  <table>
                    {t
                      .slice(1)
                      .split("/")
                      .map((row, r) => {
                        const Cell = r ? "td" : "th",
                          Group = r ? "tbody" : "thead";
                        return (
                          <Group key={r}>
                            <tr>
                              {row.split("|").map((v, h) => (
                                <Cell key={h}>{v}</Cell>
                              ))}
                            </tr>
                          </Group>
                        );
                      })}
                  </table>
                </div>
              ) : (
                <p key={k}>{t}</p>
              ),
            )}
            {j === 0 && snippets[i] && <pre>{snippets[i]}</pre>}
          </section>
        ))}
      </article>
      <div className="footer">
        {ix > 0 ? (
          <button className="link" onClick={() => go(order[ix - 1])}>
            <ArrowLeftIcon /> Bài trước
          </button>
        ) : (
          <span />
        )}
        {ix + 1 < order.length ? (
          <button className="btn" onClick={() => go(order[ix + 1])}>
            Bài tiếp theo <ArrowRightIcon />
          </button>
        ) : (
          <button className="btn" onClick={() => go("plan")}>
            Lộ trình
          </button>
        )}
      </div>
    </>
  );
}
function App() {
  const [s, update] = useValue(initial),
    [warn, error] = useValue(warning),
    [tab, view] = useValue(0),
    [query, search] = useValue(""),
    [marked, filter] = useValue(false),
    [open, expand] = useValue([lessons[s.i].group]),
    [drawer, menu] = useValue(false),
    [msg, notify] = useValue(""),
    ref = useRef();
  function navigate() {
    const route = location.hash.slice(1),
      i = order[Number(route.split("/")[1]) - 1],
      t = ["learn", "plan", "saved"].indexOf(route);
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

    return () => {
      removeEventListener("hashchange", navigate);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.dark);
    try {
      if (!warning || s !== initial)
        localStorage.setItem(key, JSON.stringify(s));
    } catch {
      error("Không lưu được trên máy này. Hãy xuất dữ liệu trước khi đóng.");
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
      if (confirm("Thay dữ liệu hiện tại bằng bản sao đã chọn?")) {
        update(loaded);
        expand([lessons[loaded.i].group]);
        notify("Đã nhập dữ liệu.");
        error("");
      }
    } catch {
      notify("Bản sao không hợp lệ. Dữ liệu cũ được giữ nguyên.");
    }
    e.target.value = "";
  }
  const matched = order.filter(
    (i) =>
      (!marked || s.saved.includes(i)) &&
      normal(
        [
          lessons[i].title,
          lessons[i].group,
          lessons[i].body,
          ...lessons[i].sections.flat(),
        ].join(" "),
      ).includes(normal(query.trim())),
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
                <small>{ids.length}</small>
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
                    <small>{num(i)}</small> {lessons[i].title}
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
                onClick={() => go(["learn", "plan", "saved"][k])}
              >
                <Icon />
                {name}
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
              <strong>Vị trí bài đọc</strong>
              <span>
                {num(s.i)} / {lessons.length}
              </span>
            </div>
            <progress
              value={num(s.i)}
              max={lessons.length}
              aria-label="Vị trí bài hiện tại"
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
              go={go}
            />
          )}
          {tab === 1 && (
            <>
              <div className="eyebrow">Học theo ngày</div>
              <h1>Lộ trình 30 ngày</h1>
              <p>
                Các bài đọc được nhóm theo chủ đề. Bạn có thể mở từng bài theo
                thứ tự bất kỳ.{" "}
              </p>
              {plan.map((a, j) => (
                <React.Fragment key={j}>
                  {j % 7 === 0 && <h2 className="mt-8">{phases[j / 7]}</h2>}
                  <section className="task">
                    <strong className="green flex gap-2">
                      Ngày {digits(j + 1)}
                    </strong>
                    <div>
                      {a.map((k) => (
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
            <>
              <h1>Bài đã lưu</h1>
              <p>
                {s.saved.length
                  ? "Dấu trang được lưu trên trình duyệt này."
                  : "Chọn “Lưu bài” ở đầu bài đọc để xem lại tại đây."}
              </p>
              <div className="flex flex-wrap gap-3 my-6">
                <button className="btn" onClick={backup}>
                  <DownloadIcon />
                  Xuất bản sao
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
              {s.saved.map((k) => (
                <button className="record spread" key={k} onClick={() => go(k)}>
                  <strong>
                    {num(k)} · {lessons[k].title}
                  </strong>
                  <ArrowRightIcon />{" "}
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

import React, { useState, useEffect } from "react";
import {
  LayoutGrid,
  Sparkles,
  Users,
  Store,
  Network,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  Car,
  Sun,
  Flower2,
  Waves,
  MapPin,
  Check,
  History,
  MonitorSmartphone,
  Inbox,
  Eye,
  Send,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Logo, money } from "../components";
import { active, labels, step, totals, seed, split } from "./state.mjs";
import { pmsBookings } from "../pms.mjs";
import raw from "./data.json";

const data: any = raw,
  stats = data.stats;
const images = [
  "/assets/cheposh-hero.jpg",
  "/assets/cheposh-room.jpg",
  "/assets/cheposh-restaurant.jpg",
];
const [hotel, room, food] = images;
const pages = [
  ["Обзор", LayoutGrid],
  ["Агент", Sparkles],
  ["Заявки", Inbox],
  ["Гости", Users],
  ["Витрина", Store],
  ["8ty Connect", Network],
  ["Финансы", Wallet],
  ["Техника", MonitorSmartphone],
  ["Полномочия", SlidersHorizontal],
  ["История", History],
  ["План гостя", Eye],
] as const;
const stages = [
  ["UI-233", "Трансфер", "Из аэропорта в Чепош", "11 октября · 12:00", Car],
  ["UI-001", "Меню", "Завтрак «Сила Чепоша»", "12 октября · 09:00", Sun],
  ["UI-235", "Экскурсии", "Алтайский Марс", "12 октября · 10:00", MapPin],
  ["UI-196", "СПА", "Восстанавливающий массаж", "13 октября · 11:00", Flower2],
  ["UI-208", "Бани", "Аренда малой бани", "13 октября · 18:00", Waves],
] as const;
const fmt = (n: number) => n.toLocaleString("ru-RU");
const key =
  "8ty-space-v1-cheposh-" + (data.privateData ? "internal" : "sample");
const titles = [
  "Чепош Парк",
  "Рабочий стол агента",
  "Заявки гостей",
  "Гости и приглашения",
  "Витрина отеля",
  "8ty Connect",
  "Финансы",
  "Техника для отеля",
  "Полномочия агента",
  "История действий",
  "Поездка на Алтай",
];
const Mark = ({ children }: any) => <span className="bsMark">{children}</span>;
const Metric = ({ label, value, hint }: any) => (
  <div className="bsBox bsMetric">
    <small>{label}</small>
    <strong>{value}</strong>
    <small>{hint}</small>
  </div>
);
export default function Space({ account, go, connect, act }: any) {
  const [s, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") || seed();
    } catch {
      return seed();
    }
  });
  const [page, P] = useState(0),
    [drawer, D] = useState(false),
    [query, Q] = useState(""),
    [group, G] = useState(""),
    [pick, S] = useState<any>(null),
    [msg, M] = useState(""),
    [edit, E] = useState<any>(null),
    [limit, L] = useState(s.limit),
    [budget, B] = useState(s.budget / 100),
    [mode, U] = useState(s.mode),
    [timeout, T] = useState(false),
    [axis, A] = useState("arrival"),
    [selected, W] = useState("2026-W52"),
    [chat, H] = useState<any[]>([]),
    [prompt, F] = useState(""),
    [count, C] = useState(12),
    [sales, Y] = useState(12),
    [discount, R] = useState(15),
    [volume, V] = useState(600),
    [lease, Z] = useState(35000),
    [reset, J] = useState(false);
  const write = account.integration?.permissions.includes("create");
  const items = data.items.map((a: any) => ({
    ...a,
    price: a.priceKop == null ? null : a.priceKop / 100,
    ...s.overrides[a.ref],
  }));
  const plans: any[] = stages.map(([ref, group, title, slot, icon]) => {
    const a = items.find((x: any) =>
      stats ? x.ref === ref : x.group === group,
    );
    return {
      ...a,
      title: stats ? title : a.name,
      slot,
      icon,
      auto: group === "Меню" || group === "Трансфер",
    };
  });
  if (s.partner || s.jobs.some((j: any) => j.partner && active(j)))
    plans.splice(4, 0, {
      ref: "partner-tour",
      name: "Прогулка с гидом",
      title: "Прогулка с гидом",
      group: "Партнёр",
      slot: "13 октября · 14:00",
      icon: MapPin,
      price: 10000,
      partner: true,
      auto: false,
    });
  const bookingId = "DEMO-" + account.hotel.id + "-1";
  const booking = account.integration
    ? pmsBookings(account).find((b: any) => b.id === bookingId)
    : null;
  const stay = (
    {
      confirmed: "Бронь подтверждена",
      checked_in: "Гости заселены",
      checked_out: "Гости выехали",
      cancelled: "Бронь отменена",
    } as any
  )[booking?.status];
  const closed =
    booking && ["checked_out", "cancelled"].includes(booking.status);
  function operate(operation: string) {
    if (write && act("pms_booking", { operation, bookingId }))
      M("Статус размещения обновлён в Demo PMS");
  }
  const open = s.jobs.filter(active),
    queue = open.filter(
      (j: any) => j.status === "queued" || j.status === "unknown",
    ),
    t = totals(s);
  const dataLabel = stats ? "Срез отеля · 28 дек 2026" : "Пример · демоданные";
  function nav(n: number) {
    P(n);
    D(false);
    S(null);
    E(null);
    Q("");
    G("");
    C(12);
    T(false);
    J(false);
    window.scrollTo(0, 0);
  }
  function save(next: any) {
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      M("Изменения доступны только до закрытия страницы");
    }
  }
  function run(type: string, fields: any = {}) {
    try {
      const next = step(
        s,
        { type, ...fields },
        { allowed: write && booking && !closed, closed, items: plans },
      );
      M(next.log[0].text);
      save(next);
      return true;
    } catch (e: any) {
      M(e.message);
      return false;
    }
  }
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => M(""), 3900);
    return () => clearTimeout(id);
  }, [msg]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        D(false);
        E(null);
        S(null);
        J(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const link = (name: string, fn: () => void, Icon: any = ChevronRight) => (
    <button className="bsLine" onClick={fn}>
      {name}
      <Icon size={18} />
    </button>
  );
  const action = (j: any, type: string, label: string) => (
    <button onClick={() => run(type, { id: j.id })}>{label}</button>
  );
  const jobs = (list: any[], guest = false) =>
    list.length ? (
      list.map((j) => (
        <div key={j.id} className="bsOrder">
          <small>
            {j.id} · L{j.level} · {j.slot}
          </small>
          <div className="bsBetween">
            <b>{j.name}</b>
            <b>{money(j.price)}</b>
          </div>
          <div className="bsRow">
            <Mark>{labels[j.status]}</Mark>
            {j.paid && <Mark>Оплачено</Mark>}
          </div>
          <div className="bsRow">
            {!guest &&
              j.status === "queued" &&
              action(j, "accept", "Подтвердить")}
            {!guest &&
              j.status === "unknown" &&
              action(j, "verify", "Сверить с симулятором")}
            {!guest &&
              j.status === "confirmed" &&
              action(j, "finish", "Отметить исполнение")}
            {["confirmed", "done"].includes(j.status) &&
              !j.paid &&
              action(j, "pay", "Оплатить в демо")}
            {["confirmed", "queued"].includes(j.status) &&
              !j.paid &&
              action(j, "cancel", "Отменить")}
            {!guest && j.paid && action(j, "refund", "Вернуть оплату")}
            {guest && active(j) && (
              <button onClick={() => nav(2)}>
                К сотруднику <ArrowUpRight size={16} />
              </button>
            )}
          </div>
        </div>
      ))
    ) : (
      <p>Здесь появятся заявки из плана гостя.</p>
    );
  const filters = (arr: any[], field: string) => (
    <div className="bsRow bsFilters">
      <label>
        <Search size={18} />
        <input
          placeholder="Поиск"
          aria-label="Поиск"
          value={query}
          onChange={(e) => {
            Q(e.target.value);
            C(12);
          }}
        />
      </label>
      <select
        aria-label="Раздел"
        value={group}
        onChange={(e) => {
          G(e.target.value);
          C(12);
        }}
      >
        <option value="">Все разделы</option>
        {Array.from(new Set<string>(arr.map((a) => a[field]))).map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </div>
  );
  const filtered = (arr: any[], field: string) =>
    arr.filter(
      (a) =>
        (!group || a[field] === group) &&
        [
          a.name,
          a.category,
          a.solution,
          a.goal,
          a.id,
          a.ref,
          a.candidates?.join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    );
  const cms = filtered(items, "group"),
    tools = filtered(data.catalog, "stage");
  const more = (arr: any[]) =>
    arr.length > count ? (
      <button onClick={() => C(count + 24)}>
        Показать ещё · {arr.length - count}
      </button>
    ) : !arr.length ? (
      <p>Нет совпадений. Измените запрос или раздел.</p>
    ) : null;
  const jump = (n: number, text: string) => (
    <button className="bsPrimary" onClick={() => nav(n)}>
      {text}
      <ArrowRight size={17} />
    </button>
  );
  function ask(q: string) {
    if (!q.trim()) return;
    const reply = /заяв|ответ|очеред|сегодня/i.test(q)
      ? [
          queue.length
            ? "Ожидают решения · " +
              queue.map((a: any) => a.name + " (" + a.id + ")").join(", ")
            : "Сейчас нет заявок, которые требуют ответа сотрудника.",
          2,
          "Заявки",
        ]
      : /трансфер|завтрак|массаж|баня/i.test(q)
        ? [
            plans
              .filter((a) =>
                q
                  .toLowerCase()
                  .includes(
                    (
                      {
                        Меню: "завтрак",
                        Трансфер: "трансфер",
                        СПА: "массаж",
                        Бани: "баня",
                      } as any
                    )[a.group],
                  ),
              )
              .map(
                (a) =>
                  a.title +
                  " · " +
                  money(a.price) +
                  (a.hidden ? " · скрыто" : ""),
              )
              .join(". ") + ". Проверьте расписание перед подтверждением.",
            4,
            "Витрина",
          ]
        : /бюджет|денег|оплат|заработ|расход|финанс/i.test(q)
          ? [
              "В демо оплачено " +
                money(t.paid) +
                ", оплачено и исполнено " +
                money(t.earned) +
                ". Расход агента " +
                money(t.spent / 100) +
                ".",
              6,
              "Финансы",
            ]
          : /гост|пригла/i.test(q)
            ? [
                "Рассылки на паузе. Можно показать письмо виртуальному гостю и открыть его поездку без отправки в Telegram.",
                3,
                "Гости",
              ]
            : /авто|правил|полномоч/i.test(q)
              ? [
                  "Режим L" +
                    s.mode +
                    ". " +
                    (write
                      ? "Тестовая PMS разрешает запись."
                      : "Для L3 подключите Demo PMS с правом создания.") +
                    " Лимит " +
                    money(s.limit) +
                    ".",
                  8,
                  "Полномочия",
                ]
              : [
                  "В локальной версии я могу разобрать заявки, приглашения, цены на трансфер и завтрак, бюджет или правила агента.",
                  0,
                  "Обзор",
                ];
    H([[q, ...reply], ...chat]);
    F("");
  }
  const weeks = stats?.[axis] || [],
    wk = weeks.find((a: any) => a.week === selected) || weeks[0];
  const amount = (field: string) =>
    weeks.reduce((n: number, a: any) => n + a[field], 0);
  const trend = weeks.filter((a: any) => a.fromDate).slice(-12);
  const uplift = Math.round(
    Y * (15000 * (1 - discount / 100) - 4500) -
      (6 * 15000 * discount) / 100 -
      20000,
  );
  const stayCard = booking ? (
    <div className="bsBox">
      <div className="bsBetween">
        <h2>Размещение</h2>
        <Mark>{stay}</Mark>
      </div>
      <b>{booking.room}</b>
      <p>11–14 октября · {booking.guest} · Demo PMS</p>
      <p>
        Проживание {money(booking.total)} · оплачено {money(booking.paid)}.
        Услуги оплачиваются отдельно.
      </p>
      {write && !closed && (
        <div className="bsRow">
          {booking.status === "confirmed" && (
            <button onClick={() => operate("checkin")}>Заселить</button>
          )}
          {booking.paid < booking.total && (
            <button onClick={() => operate("payment")}>
              Принять остаток в демо
            </button>
          )}
          {booking.status === "checked_in" && (
            <button
              disabled={
                booking.paid < booking.total ||
                open.length > 0 ||
                s.jobs.some((j: any) => j.status === "done" && !j.paid)
              }
              onClick={() => operate("checkout")}
            >
              Оформить выезд
            </button>
          )}
        </div>
      )}
      {booking.status === "checked_in" && (
        <small>
          Перед выездом завершите заявки и закройте оплату проживания и услуг.
        </small>
      )}
      {link("Открыть шахматку", () => go("Operations"))}
    </div>
  ) : (
    <div className="bsBox">{link("Связать поездку с Demo PMS", connect)}</div>
  );
  const finance = (
    <>
      <div className="bsGrid">
        <Metric
          label="Оплачено в демо"
          value={money(t.paid)}
          hint="За вычетом возвратов"
        />
        <Metric
          label="Исполнено и оплачено"
          value={money(t.earned)}
          hint="Услуги этой сессии и сохранённые"
        />
        <Metric
          label="Доступно агенту"
          value={money(t.available / 100)}
          hint={
            "Резерв " +
            money(t.held / 100) +
            " · расход " +
            money(t.spent / 100)
          }
        />
      </div>
      <div className="bsBox">
        <h2>Вклад услуг в доход отеля</h2>
        <h3>{money(t.direct + t.hotel)}</h3>
        <p>
          Собственные услуги {money(t.direct)} · от партнёра {money(t.hotel)}.
          До вычета затрат.
        </p>
        {s.jobs
          .filter((j: any) => j.partner)
          .map((j: any) => (
            <div className="bsOrder" key={j.id}>
              <b>
                {j.id} · {labels[j.status]}
              </b>
              <small>
                {j.attributed
                  ? "Есть активация инвайта"
                  : "Без активации инвайта"}{" "}
                · гид {money(split(j).provider)} · отель {money(split(j).hotel)}{" "}
                · 8ty {money(split(j).platform)}
              </small>
            </div>
          ))}
        {link("Партнёрские услуги", () => nav(5))}
      </div>
      {stats && (
        <div className="bsBox">
          <div className="bsBetween">
            <h2>Бронирования</h2>
            <Mark>PMS · 27.12.26</Mark>
          </div>
          <h3>{money(amount("totalRub"))}</h3>
          <p>
            {fmt(
              stats.arrival.reduce((v: number, a: any) => v + a.bookings, 0),
            )}{" "}
            подтверждения · оплачено {money(amount("paidRub"))} ·{" "}
            {((amount("paidRub") / amount("totalRub")) * 100).toFixed(1)}%
          </p>
          <div className="bsRow">
            {[
              ["arrival", "По заезду"],
              ["created", "По созданию"],
            ].map(([id, n]) => (
              <button
                key={id}
                className={axis === id ? "bsSelected" : ""}
                onClick={() => {
                  A(id);
                  W("2026-W52");
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="bsChart">
            {trend.map((a: any) => (
              <button
                key={a.week}
                className={wk.week === a.week ? "chosen" : ""}
                aria-label={a.week}
                title={a.week + " · " + money(a.totalRub)}
                onClick={() => W(a.week)}
                style={{
                  height:
                    Math.max(
                      4,
                      (a.totalRub /
                        Math.max(...trend.map((b: any) => b.totalRub))) *
                        100,
                    ) + "%",
                }}
              />
            ))}
          </div>
          <div className="bsBetween">
            <small>{trend[0].week}</small>
            <small>{trend.at(-1).week}</small>
          </div>
          <div className="bsRow">
            <select
              aria-label="Неделя"
              value={wk.week}
              onChange={(e) => W(e.target.value)}
            >
              {weeks.map((a: any) => (
                <option key={a.week}>{a.week}</option>
              ))}
            </select>
            <b>
              {wk.bookings} броней · {money(wk.totalRub)}
            </b>
          </div>
          <p>
            {wk.quality} · оплачено {money(wk.paidRub)}.{" "}
            {wk.paidRub > wk.totalRub
              ? "Оплата выше суммы брони. Требуется сверка."
              : ""}
          </p>
          <small>
            Два разреза одного оборота. Отмены не поступали. W42–W49 неполные,
            W52 до 18:25 МСК. В разбивке создания не хватает 5 заявок, у 2
            подтверждений нет даты. Суммы броней не равны прибыли.
          </small>
        </div>
      )}
      <div className="bsBox">
        <h2>Расходы агента</h2>
        <p>
          Wallet · бюджет {money(s.budget / 100)}. Модельная цена за действие.
          Списание сохраняется и при отмене.
        </p>
        {s.jobs.map((j: any) => (
          <div key={j.id} className="bsOrder">
            <b>
              {j.id} · {j.name}
            </b>
            <small>
              Ledger · L{j.level} · расход {money(j.cost / 100)} · резерв{" "}
              {money(j.hold / 100)} ·{" "}
              {j.paid ? "получено " + money(j.price) : labels[j.status]}
            </small>
          </div>
        ))}
        {link("Настроить бюджет", () => nav(8))}
      </div>
      <div className="bsBox">
        <h2>Тариф для СберПремьер</h2>
        <p>
          Модель акции · 15 000 ₽ за ночь, затраты 4 500 ₽, шесть замещённых
          ночей и 20 000 ₽ на кампанию.
        </p>
        <label>
          Скидка · {discount}%
          <input
            type="range"
            min="0"
            max="30"
            value={discount}
            onChange={(e) => R(+e.target.value)}
          />
        </label>
        <label>
          Новые ночи · {Y}
          <input
            type="range"
            min="0"
            max="40"
            value={Y}
            onChange={(e) => Y(+e.target.value)}
          />
        </label>
        <h3>{money(uplift)}</h3>
        <small>Расчётное изменение маржи за кампанию. Промо не запущено.</small>
      </div>
    </>
  );
  return (
    <div className="bs">
      {drawer && (
        <button
          aria-label="Закрыть меню"
          className="bsScrim"
          onClick={() => D(false)}
        />
      )}
      <aside className={drawer ? "bsOpen" : ""}>
        <div className="bsLogo">
          <Logo />
          <small>
            Business
            <br />
            Space
          </small>
        </div>
        <button className="bsHotel" onClick={() => go("start")}>
          <img src={hotel} alt="" />
          <span>
            Чепош Парк<small>Сменить отель</small>
          </span>
          <ChevronRight size={15} />
        </button>
        <nav>
          {pages.map(([label, Icon], i) => (
            <button
              key={label}
              aria-current={page === i ? "page" : undefined}
              onClick={() => nav(i)}
            >
              <Icon size={19} />
              {label}
              {i === 2 && !!queue.length && <Mark>{queue.length}</Mark>}
            </button>
          ))}
        </nav>
        <button className="bsExit" onClick={() => go("Overview")}>
          Hotel Account <ArrowUpRight size={16} />
        </button>
      </aside>
      <main>
        <header>
          <button className="bsMenu" aria-label="Меню" onClick={() => D(true)}>
            <Menu size={21} />
          </button>
          <span>Чепош Парк</span>
          <Mark>Демо · без отправки</Mark>
          <button onClick={() => nav(page === 10 ? 0 : 10)}>
            {page === 10 ? "В отель" : "Вид гостя"} <ArrowUpRight size={16} />
          </button>
        </header>
        <article key={page}>
          <small className="bsKicker">
            {page === 0
              ? dataLabel
              : page === 10
                ? "8ty Personal · 11–14 октября · демо"
                : pages[page][0] + "  /  8ty Business"}
          </small>
          <h1>{titles[page]}</h1>
          {page === 0 && (
            <>
              <div className="bsHero">
                <img src={hotel} alt="Чепош Парк на Алтае" />
                <div>
                  <span>Виртуальная поездка · 3 ночи</span>
                  <h2>
                    {queue.length
                      ? "Гости ждут ответа"
                      : open.length
                        ? "Подготовка к заезду"
                        : "От встречи до выезда"}
                  </h2>
                  <button onClick={() => nav(open.length ? 2 : 10)}>
                    {open.length ? "К заявкам" : "Открыть план гостя"}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
              <div className="bsGrid">
                <Metric
                  label="В отеле"
                  value={stats?.today.inhouse ?? 26}
                  hint={dataLabel}
                />
                <Metric
                  label="Заезды"
                  value={stats?.today.arriving ?? 8}
                  hint={(stats?.today.leaving ?? 4) + " выездов"}
                />
                <Metric
                  label="Нужен ответ"
                  value={queue.length}
                  hint="Тестовые заявки"
                />
              </div>
              <div className="bsDuo">
                <div className="bsBox">
                  <h2>Работа отеля</h2>
                  {link("Шахматка и брони", () =>
                    write ? go("Operations") : connect(),
                  )}
                  {link("Витрина · " + items.length, () => nav(4))}
                  {link("Инвайты · на паузе", () => nav(3))}
                  {link("Продажи и тарифы", () => nav(6))}
                </div>
                <div className="bsBox bsTint">
                  <Sparkles size={25} />
                  <h2>Агент отеля</h2>
                  <p>
                    {queue.length
                      ? "Проверьте входящие заявки и подтвердите условия."
                      : write
                        ? "Демо PMS подключена. Проверьте правила для завтраков и трансферов."
                        : "Пока я передаю заявки сотрудникам. Подключите PMS, чтобы проверить автоматическое подтверждение."}
                  </p>
                  {jump(1, "Открыть рабочий стол")}
                </div>
              </div>
            </>
          )}
          {page === 1 && (
            <>
              <div className="bsBox bsTint">
                <h2>Чем помочь отелю?</h2>
                <p>
                  Локальный помощник · ответы по правилам и данным этой
                  демонстрации.
                </p>
                <form
                  className="bsRow"
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(prompt);
                  }}
                >
                  <input
                    placeholder="Например, какой бюджет у агента?"
                    value={prompt}
                    onChange={(e) => F(e.target.value)}
                  />
                  <button className="bsPrimary" aria-label="Спросить">
                    <Send size={18} />
                  </button>
                </form>
                <div className="bsRow">
                  {[
                    "Кто ждёт ответа?",
                    "Сколько стоит трансфер?",
                    "Что с бюджетом?",
                    "Как включить авто?",
                  ].map((q) => (
                    <button key={q} onClick={() => ask(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              {chat.map(([q, r, n, name], i) => (
                <div className="bsBox" key={i}>
                  <small>{q}</small>
                  <p>{r}</p>
                  {link(name, () => nav(n))}
                </div>
              ))}
              <div className="bsBox">
                <h2>В работе</h2>
                {jobs(queue)}
              </div>
            </>
          )}
          {page === 2 && (
            <>
              <div className="bsBox">
                <h2>Услуги поездки</h2>
                {jobs(s.jobs)}
                {jump(10, "Открыть поездку")}
              </div>
              <div className="bsBox">
                {link(
                  "Запросы на размещение · " + account.requests.length,
                  () => go("Requests"),
                )}
                {link("Задачи смены и шахматка", () => go("Operations"))}
              </div>
            </>
          )}
          {page === 3 && (
            <>
              {stayCard}
              <div className="bsBox">
                <div className="bsBetween">
                  <h2>Приглашение в 8ty</h2>
                  <Mark>Рассылка выключена</Mark>
                </div>
                <p>Виртуальный гость · 11–14 октября</p>
                <div className="bsInset">
                  Добро пожаловать в Чепош Парк! В вашем плане можно заказать
                  трансфер, выбрать завтрак и согласовать время для бани.
                </div>
                <div className="bsRow">
                  <button
                    className="bsPrimary"
                    onClick={() => {
                      if (run("invite") && s.invite === "ready") nav(10);
                    }}
                  >
                    {
                      (
                        {
                          off: "Создать тестовый инвайт",
                          ready: "Открыть от лица гостя",
                          opened: "Отозвать тестовый инвайт",
                        } as any
                      )[s.invite]
                    }
                  </button>
                  <small>
                    {s.invite === "opened"
                      ? "Активирован"
                      : s.invite === "ready"
                        ? "Ожидает активации"
                        : "Не выпущен"}
                  </small>
                </div>
              </div>
              {stats && (
                <>
                  <div className="bsBox">
                    <h2>Как гости используют 8ty</h2>
                    <p>Аналитика бота · 28.12.26 · всё время</p>
                    {[
                      [
                        "Активации",
                        stats.allTime.activated,
                        stats.allTime.base,
                      ],
                      [
                        "Написали",
                        stats.allTime.dialog,
                        stats.allTime.activated,
                      ],
                      [
                        "Признак покупки",
                        stats.allTime.buyersClassified,
                        stats.allTime.dialog,
                      ],
                    ].map(([l, v, d]: any) => (
                      <div key={l} className="bsOrder">
                        <div className="bsBetween">
                          {l}
                          <b>
                            {v} из {fmt(d)}
                          </b>
                        </div>
                        <progress value={v} max={d} />
                      </div>
                    ))}
                    <small>
                      Признак покупки требует сверки с платежом. В отдельном
                      реестре инвайтов {stats.guestReport.activated} активации
                      из {fmt(stats.guestReport.invites)}.
                    </small>
                  </div>
                  <div className="bsBox">
                    <h2>Обращения</h2>
                    <p>
                      {stats.allTime.bot} из {stats.allTime.requests} с меткой
                      «бот». В {stats.allTime.staff} участвовал сотрудник.
                    </p>
                    {data.reports.topics.map(([n, v, b, h]: any) => (
                      <div className="bsOrder" key={n}>
                        {n}
                        <small>
                          Бот {b} · с сотрудником {h} · всего {v}
                        </small>
                      </div>
                    ))}
                    <p>
                      Кампании Telegram · отправлено{" "}
                      {data.reports.campaigns.sent}, прочитано{" "}
                      {data.reports.campaigns.read}, ответили{" "}
                      {data.reports.campaigns.replied}, кликов{" "}
                      {data.reports.campaigns.clicked}. Показатели пересекаются.
                    </p>
                  </div>
                </>
              )}
              <div className="bsBox">
                {link("Брони и размещение", () => go("Operations"))}
                {link("Подключения", () => go("Integrations"))}
              </div>
            </>
          )}

          {page === 4 && (
            <>
              <div className="bsBox">
                {link("Цифровой двойник · сведения и источники", () =>
                  go("Hotel"),
                )}
                <p>
                  {dataLabel} · {items.length} записей. Изменения цен и
                  доступности действуют только в этом демо. В поездке показаны
                  пять выбранных услуг.
                </p>
                {filters(items, "group")}
                <small>Найдено · {cms.length}</small>
                {cms.slice(0, count).map((a: any) => (
                  <div className="bsOrder" key={a.ref}>
                    <small>
                      {a.group} · {a.category} {a.portionRaw}{" "}
                      {a.capacity ? " · до " + a.capacity + " гостей" : ""}
                    </small>
                    <div className="bsBetween">
                      <b>{a.name}</b>
                      {a.price ? (
                        <button onClick={() => E(a)}>
                          {money(a.price)}
                          <ChevronRight size={14} />
                        </button>
                      ) : (
                        <small>
                          {a.onRequest
                            ? "По запросу"
                            : a.group === "FAQ"
                              ? "Тема FAQ"
                              : "Карточка"}
                        </small>
                      )}
                    </div>
                    {a.hidden && <Mark>Скрыто</Mark>}
                    {a.mediaCheck === "failed" && (
                      <small>Проверить обложку в CMS</small>
                    )}
                    {plans.some((x) => x.ref === a.ref) && (
                      <Mark>В плане поездки</Mark>
                    )}
                  </div>
                ))}
                {more(cms)}
              </div>
            </>
          )}
          {page === 5 && (
            <>
              <div className="bsBox bsTint">
                <Mark>Партнёр · симуляция</Mark>
                <h2>Прогулка с гидом</h2>
                <p>
                  Два часа для двоих · 10 000 ₽. Отелю начисляется 500 ₽ за
                  оплаченный и исполненный заказ, если гость пришёл по тестовому
                  приглашению. При возврате начисление отменяется.
                </p>
                <div className="bsRow">
                  <button className="bsPrimary" onClick={() => run("partner")}>
                    {s.partner ? "Убрать из плана" : "Предложить в поездке"}
                  </button>
                  <button onClick={() => nav(s.invite === "opened" ? 10 : 3)}>
                    {s.invite === "opened"
                      ? "К плану гостя"
                      : "Открыть инвайты"}
                  </button>
                </div>
              </div>
              <div className="bsBox">
                <h2>Сервисы для задач гостя</h2>
                <p>
                  {tools.length} решений · в подборке {s.tools.length}.
                  Провайдеры требуют проверки. Уровни и себестоимость модельные.
                  Внешние вызовы отключены.
                </p>
                {filters(data.catalog, "stage")}
                {tools.slice(0, count).map((a: any) => (
                  <details key={a.id}>
                    <summary>
                      <small>
                        {a.stage} · {a.level}
                      </small>
                      <b>{a.solution}</b>
                    </summary>
                    <p>{a.candidates.join(" · ")}</p>
                    <small>
                      {a.goal} · {a.proof}
                    </small>
                    <p>
                      ≈ {money(a.estimatedKop / 100)} за {a.unit} · Wallet{" "}
                      {a.wallet} · Ledger {a.ledger}
                    </p>
                    <button onClick={() => run("tool", { id: a.id })}>
                      {s.tools.includes(a.id)
                        ? "Убрать из подборки"
                        : "Добавить в подборку"}
                    </button>
                  </details>
                ))}
                {more(tools)}
                {s.tools.length > 0 && (
                  <div className="bsInset">
                    <b>Подборка отеля</b>
                    {data.catalog
                      .filter((a: any) => s.tools.includes(a.id))
                      .map((a: any) => (
                        <p key={a.id}>
                          {a.solution} · {a.candidates.join(", ")}
                        </p>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}
          {page === 6 && finance}
          {page === 7 && (
            <>
              <div className="bsDuo">
                <div className="bsBox">
                  <MonitorSmartphone />
                  <h2>SberDevices</h2>
                  <p>
                    Экран в номере для заказа завтрака и вызова сотрудника.
                    Сценарий гостевого интерфейса.
                  </p>
                  {link("Проверить как гость", () => nav(10))}
                </div>
                <div className="bsBox">
                  <Store />
                  <h2>KEENON и PUDU</h2>
                  <p>
                    Доставка по корпусу и уборка. Для домиков на территории
                    сначала проверить покрытие, перепады высот и доступность
                    маршрута.
                  </p>
                  <Mark>Подбор оборудования</Mark>
                </div>
              </div>
              <div className="bsBox">
                <h2>Робот для доставки</h2>
                <p>
                  Симуляция лизинга · 10 минут на доставку, час работы 550 ₽,
                  замещается 60%, сервис 12 000 ₽ в месяц.
                </p>
                <label>
                  Доставок в месяц · {volume}
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    step="10"
                    value={volume}
                    onChange={(e) => V(+e.target.value)}
                  />
                </label>
                <label>
                  Платёж в месяц · {money(lease)}
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    step="1000"
                    value={lease}
                    onChange={(e) => Z(+e.target.value)}
                  />
                </label>
                <h3>{money(volume * 55 - 12000 - lease)} / мес.</h3>
                <small>
                  Без аванса и выкупа. Условия условные, запрос в банк не
                  отправляется.
                </small>
              </div>
            </>
          )}
          {page === 8 && (
            <>
              <div className="bsBox">
                <h2>Услуги в поездке</h2>
                <p>
                  Для проживания и скидок действуют отдельные правила Hotel
                  Account.
                </p>
                {[
                  "L1 · Гость оформляет сам",
                  "L2 · Подтверждает сотрудник",
                  "L3 · По правилу агента",
                ].map((n, i) => (
                  <button
                    className={"bsLine " + (mode === i + 1 ? "bsSelected" : "")}
                    key={i}
                    onClick={() => U(i + 1)}
                  >
                    {n}
                    {mode === i + 1 && <Check size={18} />}
                  </button>
                ))}
                <p>
                  Автоподтверждение в симуляторе доступно для трансфера и
                  завтрака после согласия гостя, при наличии права создания в
                  Demo PMS и в пределах лимита. Для остальных услуг нужен
                  сотрудник.
                </p>
                <div className="bsDuo">
                  <label>
                    Лимит услуги, ₽
                    <input
                      type="number"
                      min="0"
                      value={limit}
                      onChange={(e) => L(e.target.value)}
                    />
                  </label>
                  <label>
                    Бюджет агента, ₽
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={budget}
                      onChange={(e) => B(e.target.value)}
                    />
                  </label>
                </div>
                <div className="bsRow">
                  <button
                    className="bsPrimary"
                    onClick={() =>
                      run("settings", {
                        mode,
                        limit: Number(limit),
                        budget: Math.round(Number(budget) * 100),
                      })
                    }
                  >
                    Сохранить правила
                  </button>
                  <Mark>Сейчас L{s.mode}</Mark>
                </div>
              </div>
              <div className="bsBox">
                <h2>Системы отеля</h2>
                {link(
                  write ? "Demo PMS · запись доступна" : "Подключить Demo PMS",
                  connect,
                )}
                {link("Условия проживания и скидки", () => go("Policies"))}
                {link("Все интеграции", () => go("Integrations"))}
              </div>
            </>
          )}
          {page === 9 && (
            <div className="bsBox">
              <h2>Журнал отеля</h2>
              {!s.log.length && (
                <p>Изменения правил и события заказа появятся здесь.</p>
              )}
              {s.log.map((a: any, i: number) => (
                <div className="bsOrder" key={i}>
                  <small>
                    {new Date(a.time).toLocaleString("ru-RU")} · {a.ref}
                  </small>
                  {a.text}
                </div>
              ))}
              {link("История Hotel Account", () => go("Activity"))}
              {link("Сбросить тестовые услуги и настройки", () => J(true))}
            </div>
          )}
          {page === 10 && (
            <>
              <div className="bsHero bsTrip">
                <img src={room} alt="Домик в Чепош Парке" />
                <div>
                  <span>Чепош Парк · двое гостей</span>
                  <h2>Три ночи у Катуни</h2>
                  <span>11–14 октября · {stay || "пример брони"}</span>
                </div>
              </div>
              {s.jobs.length > 0 && (
                <div className="bsBox">
                  <h2>Мои заявки</h2>
                  {jobs(s.jobs, true)}
                </div>
              )}
              <div className="bsBox">
                <h2>{closed ? "Поездка завершена" : "План поездки"}</h2>
                {!closed && !plans[1].hidden && (
                  <div className="bsInset">
                    <b>Утро 12 октября</b>
                    <p>
                      Завтрак в тариф не входит. В отеле можно позавтракать за{" "}
                      {money(plans[1].price)} на человека. До выезда на
                      экскурсию останется час.
                    </p>
                  </div>
                )}
                <p>
                  Время и доступность смоделированы. Цены ·{" "}
                  {stats
                    ? "снимок каталога 28.12.26 с локальными правками"
                    : "пример"}
                  .
                </p>
                {plans
                  .filter((a) => !a.hidden && (!a.partner || s.partner))
                  .map(({ icon: Icon, ...a }) => (
                    <div key={a.ref} className="bsPlan">
                      <div className="bsSymbol">
                        <Icon size={22} />
                      </div>
                      <div>
                        <small>{a.slot}</small>
                        <b>{a.title}</b>
                        <small>
                          {a.partner
                            ? "Местный гид · партнёр · 2 часа"
                            : a.group === "Меню"
                              ? "Завтрак не включён · одна порция"
                              : a.group === "Трансфер"
                                ? "Встреча в аэропорту Горно-Алтайска"
                                : "Согласовать с отелем"}
                        </small>
                      </div>
                      <button
                        disabled={
                          closed || open.some((j: any) => j.ref === a.ref)
                        }
                        onClick={() => {
                          T(false);
                          S(a);
                        }}
                      >
                        {open.some((j: any) => j.ref === a.ref)
                          ? "В работе"
                          : money(a.price)}
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  ))}
                {!plans.some((a) => !a.hidden) && (
                  <p>Пока нет доступных предложений.</p>
                )}
              </div>
            </>
          )}
        </article>
      </main>
      {(pick || edit || reset) && (
        <div
          className="bsShade"
          onClick={() => {
            S(null);
            E(null);
            J(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Подтверждение"
            className="bsBox"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bsBetween">
              <Mark>Демонстрация</Mark>
              <button
                aria-label="Закрыть"
                onClick={() => {
                  S(null);
                  E(null);
                  J(false);
                }}
              >
                <X size={18} />
              </button>
            </div>
            {reset && (
              <>
                <h2>Очистить сценарий?</h2>
                <p>
                  Услуги, журнал, подборка, инвайт и правила Business Space
                  будут сброшены. Настройки PMS и исходные снимки останутся.
                </p>
                <button
                  onClick={() => {
                    save(seed());
                    L(7000);
                    B(100);
                    U(2);
                    H([]);
                    nav(0);
                  }}
                >
                  Сбросить
                </button>
              </>
            )}
            {pick && (
              <>
                {pick.group === "Меню" && (
                  <img
                    className="bsFood"
                    src={food}
                    alt="Ресторан Чепош Парк"
                  />
                )}
                <h2>{pick.title}</h2>
                <p>
                  {pick.slot} · {money(pick.price)}
                </p>
                {pick.partner && (
                  <div className="bsInset">
                    Два часа с местным гидом для двоих. Встреча у ресепшена.
                    Демо партнёра · доступны отмена и полный возврат через
                    отель.
                  </div>
                )}
                {pick.group === "Трансфер" && (
                  <div className="bsInset">
                    Сравнение с такси · симуляция
                    <p>
                      Машина отеля · {money(pick.price)} со встречей. Такси · 5
                      400–6 800 ₽ по оценке, стоимость нужно уточнить при
                      вызове.
                    </p>
                    <button
                      onClick={() => {
                        S(null);
                        M(
                          "Вы выбрали самостоятельную поездку. Заказ не создан.",
                        );
                      }}
                    >
                      Доберусь самостоятельно
                    </button>
                  </div>
                )}
                {s.mode === 3 &&
                write &&
                booking &&
                !closed &&
                pick.auto &&
                pick.price <= s.limit ? (
                  <label className="bsRow">
                    <input
                      type="checkbox"
                      checked={timeout}
                      onChange={(e) => T(e.target.checked)}
                    />
                    Смоделировать потерю ответа
                  </label>
                ) : (
                  <p>
                    {s.mode === 1
                      ? "Для оформления обратитесь на стойку отеля. Мы запишем только выбор."
                      : "Сотрудник проверит доступность. Оплата отдельно."}
                  </p>
                )}
                <button
                  className="bsPrimary"
                  onClick={() => {
                    if (
                      run("request", {
                        id: pick.ref,
                        consent: true,
                        price: pick.price,
                        timeout,
                      })
                    ) {
                      S(null);
                      window.scrollTo(0, 0);
                    }
                  }}
                >
                  {s.mode === 1
                    ? "Оформлю сам"
                    : "Согласен на " + money(pick.price)}
                </button>
              </>
            )}
            {edit && (
              <>
                <h2>{edit.name}</h2>
                <label>
                  Цена в демо, ₽
                  <input
                    type="number"
                    value={edit.price}
                    onChange={(e) => E({ ...edit, price: e.target.value })}
                  />
                </label>
                <label className="bsRow">
                  <input
                    type="checkbox"
                    checked={!!edit.hidden}
                    onChange={(e) => E({ ...edit, hidden: e.target.checked })}
                  />
                  Скрыть из плана
                </label>
                <p>Принятые заявки сохраняют согласованную цену.</p>
                <button
                  className="bsPrimary"
                  onClick={() => {
                    if (
                      run("edit", {
                        id: edit.ref,
                        name: edit.name,
                        hidden: !!edit.hidden,
                        price: Number(edit.price),
                      })
                    )
                      E(null);
                  }}
                >
                  Применить в демо
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {msg && (
        <div className="bsToast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}

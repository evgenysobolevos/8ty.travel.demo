export const seed = () => ({
  partner: false,
  mode: 2,
  limit: 7000,
  budget: 10000,
  invite: "off",
  log: [],
  jobs: [],
  overrides: {},
  tools: [],
  serial: 0,
});
export const labels = {
  link: "Самостоятельно",
  queued: "Нужен ответ",
  confirmed: "Подтверждено",
  done: "Исполнено",
  cancelled: "Отменено",
  refunded: "Возврат",
  unknown: "Проверить у поставщика",
};
export function needsReview(s,j){
  if(!['queued','unknown','confirmed','done'].includes(j.status))return false
  if(j.group==='Трансфер')return !!s.byCar
  return j.group==='Меню'&&(j.ref==='UI-001'||j.name?.toLowerCase().includes('завтрак')||j.slot==='12 октября · 09:00')&&['Включён','Уточнить'].includes(s.meal)
}
export const active = (j) =>
  ["queued", "confirmed", "unknown"].includes(j.status);
export function totals(s) {
  const sum = (f) => s.jobs.reduce((v, j) => v + f(j), 0);
  const spent = sum((j) => j.cost)+(s.calls||[]).reduce((n,c)=>n+c.cost,0),
    held = sum((j) => j.hold)+(s.calls||[]).reduce((n,c)=>n+(c.state==='held'?c.reserve:0),0);
  const splits = s.jobs.map(split);
  const hotel = splits.reduce((n, a) => n + a.hotel, 0);
  const direct = sum((j) =>
    !j.partner && j.paid && j.status === "done" ? j.price : 0,
  );
  return {
    hotel,
    direct,
    spent,
    held,
    available: s.budget - spent - held,
    paid: sum((j) => (j.paid ? j.price : 0)),
    earned: sum((j) => (j.paid && j.status === "done" ? j.price : 0)),
  };
}
function requireThat(value, message) {
  if (!value) throw Error(message);
}
export function step(old, event, ctx = {}) {
  const s = structuredClone(old),
    t = totals(s);
  const entry = (text, ref = "") =>
    s.log.unshift({ text, ref, time: new Date().toISOString() });
  const { type, id } = event;
  const order = s.jobs.find((x) => x.id === id);
  switch (type) {
    case "partner":
      s.partner = !s.partner;
      entry(
        s.partner
          ? "Прогулка с гидом добавлена в план"
          : "Прогулка с гидом снята с витрины",
      );
      break;
    case "invite": {
      const next = { off: "ready", ready: "opened", opened: "off" }[s.invite];
      s.invite = next;
      entry(
        {
          ready: "Тестовое приглашение выпущено",
          opened: "Виртуальный гость открыл план",
          off: "Тестовое приглашение отозвано",
        }[next],
      );
      break;
    }
    case "settings":
      requireThat(
        [1, 2, 3].includes(event.mode) &&
          Number.isSafeInteger(event.limit) &&
          event.limit >= 0 &&
          event.limit <= 100000,
        "Проверьте размер лимита",
      );
      requireThat(
        Number.isSafeInteger(event.budget) &&
          event.budget >= t.spent + t.held &&
          event.budget <= 10000000,
        "Бюджет должен покрывать резерв и расходы",
      );
      Object.assign(s, {
        rights: Object.fromEntries(Object.entries(event.rights||{}).filter(([,v])=>[1,2,3].includes(v))),
        mode: event.mode,
        limit: event.limit,
        budget: event.budget,
      });
      entry(
        "Правила · L" +
          s.mode + " · исключений " + Object.keys(s.rights).length +
          " · лимит " +
          s.limit +
          " ₽ · бюджет " +
          s.budget / 100 +
          " ₽",
      );
      break;
    case "edit":
      requireThat(
        Number.isSafeInteger(event.price) &&
          event.price > 0 &&
          event.price < 10000000,
        "Проверьте цену",
      );
      s.overrides[id] = { ...s.overrides[id], price: event.price, hidden: event.hidden };
      entry(
        "Изменение витрины · " +
          event.name +
          " · " +
          event.price +
          " ₽" +
          (event.hidden ? " · скрыто" : ""),
      );
      break;
    case "tool":
      s.tools = s.tools.includes(id)
        ? s.tools.filter((i) => i !== id)
        : [...s.tools, id];
      entry((s.tools.includes(id) ? "В подборке · " : "Убрано · ") + id);
      break;
    case "request": {
      requireThat(!ctx.closed, "Бронирование закрыто");
      const item = ctx.items?.find((i) => i.ref === id);
      requireThat(
        item &&
          !item.hidden &&
          event.consent === true &&
          item.price === event.price &&
          Number.isSafeInteger(item.price) &&
          item.price > 0,
        "Обновите предложение и подтвердите стоимость",
      );
      requireThat(
        !s.jobs.some((j) => j.ref === id && active(j)),
        "Заявка уже есть в работе",
      );
      const policy=Math.min(s.rights?.[id]||s.mode,item.level??3,event.cap??3);
      const auto =
        policy === 3 && ctx.allowed && item.auto && item.price <= s.limit;
      if (item.partner)
        requireThat(
          s.partner && item.price === 10000,
          "Проверьте условия партнёра",
        );
      const level = policy === 1 ? 1 : auto ? 3 : 2;
      const cost = level === 1 ? 5 : level === 2 ? 85 : 35;
      const hold = level === 3 ? 45 : 0;
      requireThat(
        t.available >= cost + hold,
        "Недостаточно бюджета агента. Измените лимит в полномочиях.",
      );
      const status =
        level === 1
          ? "link"
          : level === 2
            ? "queued"
            : event.timeout
              ? "unknown"
              : "confirmed";
      const j = {
        partner: !!item.partner,
        attributed: !!item.partner && s.invite === "opened",
        id: "T-" + ++s.serial,
        name: item.name,
        group:item.group,
        ref: id,
        status,
        level,
        price: item.price,
        directCost:item.cost??Math.round(item.price*.55),
        cost,
        paid: false,
        hold: status === "unknown" ? hold : 0,
        slot: item.slot,
      };
      s.jobs.unshift(j);
      entry(
        item.name +
          " · L" +
          level +
          " · " +
          labels[status] +
          (level === 2 && s.mode === 3
            ? " · требуется ручная проверка условий"
            : ""),
        j.id,
      );
      break;
    }
    default: {
      requireThat(order, "Заявка не найдена");
      const j = order;
      if(['pay','accept','requote','finish'].includes(type))requireThat(!needsReview(s,j),'Сначала сверьте изменения поездки с гостем')
      if(type==='requote'){
        const x=ctx.items?.find(a=>a.ref===j.ref)
        requireThat(!ctx.closed&&x&&!x.hidden&&j.status==='queued'&&event.consent===true&&event.price===x.price&&x.price!==j.price&&Number.isSafeInteger(x.price)&&x.price>0,'Обновите условия и получите согласие гостя')
        entry('Гость согласовал изменение '+j.price+' → '+x.price+' ₽',id)
        j.price=x.price
        j.directCost=x.cost??Math.round(.55*x.price)
        break
      }
      if (type === "pay") {
        requireThat(
          !j.paid && ["confirmed", "done"].includes(j.status),
          "Оплата недоступна",
        );
        j.paid = true;
        entry("Оплата · " + j.price + " ₽", id);
        break;
      }
      if (type === "refund") {
        requireThat(j.paid, "Нет платежа для возврата");
        j.paid = false;
        j.status = "refunded";
        entry("Возврат · −" + j.price + " ₽", id);
        break;
      }
      const next = {
        queued: { accept: "confirmed", cancel: "cancelled" },
        confirmed: { finish: "done", cancel: "cancelled" },
        unknown: { verify: "confirmed" },
      }[j.status]?.[type];
      requireThat(
        next && !(j.paid && type === "cancel"),
        "Недопустимый переход",
      );
      if (type === "accept")
        requireThat(
          !ctx.closed && ctx.items?.some((x) => x.ref === j.ref && !x.hidden && x.price===j.price),
          "Услуга скрыта или изменилась цена. Запросите новое согласие.",
        );
      j.status = next;
      j.hold = 0;
      entry(labels[next] + " · " + j.name, id);
    }
  }
  return s;
}

// Demo contract: a redeemed hotel invitation is required for the hotel share.
export function split(j) {
  if (!j.partner || !j.paid || j.status !== "done")
    return { clearing: 0, provider: 0, hotel: 0, platform: 0 };
  const hotel = j.attributed ? 500 : 0;
  return {
    clearing: -j.price,
    provider: 8500,
    hotel,
    platform: j.price - 8500 - hotel,
  };
}

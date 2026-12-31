const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const checks=[
['flow',async ({p,width,goto,act,size,click,state})=>{
await goto(4);await act('group','Трансфер');await act('detail','UI-233');await act('order')
assert.equal((await state()).jobs.length,1)
await p.locator('#price').fill('6200');await act('price');await goto(2)
await p.getByText(/Запросить согласие гостя/).first().click()
await p.getByText(/Согласиться с новой ценой/).first().click()
await goto(2);await click('Подтвердить');await click('Оплатить в демо');await click('Отметить исполнение')
let s=await state();assert.equal(s.jobs[0].price,6200);assert.equal(s.jobs[0].status,'done')
await goto(4);await act('tab','Результат');await p.getByText(/2.790 ₽/).first().waitFor()
await act('tab','Агент');await act('example');await act('publish');await act('undo');assert.equal((await state()).overrides['UI-001'].price,1440)
}],
['marketcheck',async ({p,width,goto,act,size,click,state})=>{
await goto(5)
await p.getByLabel('Поиск сервиса').fill('07.06.03')
await p.locator('.mkTile').click()
await click('Подключить в демо')
await p.locator('.mkFocus button').filter({hasText:'Проверить за'}).click()
assert.equal((await state()).calls[0].reserve,107)
await click('Отключить');await click('Симулировать получение результата')
assert.equal((await state()).calls[0].cost,85)
await goto(6);await p.locator('.market summary').click();await p.locator('.market').getByText(/99,15/).first().waitFor()
}],
['hardware',async ({p,width,goto,act,size,click,state})=>{
await goto(7);await click('Лизинг');await click('Подтвердить проверку');await click('Заснеженный маршрут');await click('Сохранить расчёт')
let d=(await state()).deviceCase;assert.equal(d.status,'Нужна проверка');assert.equal(d.total,1512000)
await goto(6);await click('Подготовить расчёт');assert.equal((await state()).bankDraft.effect,4500)
await click('Оценить кредитную линию');await p.getByText(/Для лимита нужны/).waitFor()
}],
['auditcheck',async ({p,width,goto,act,size,click,state})=>{
await goto(8);await click('L3 · По правилу агента');await click('Сохранить правила');assert.equal((await state()).mode,3);await size()
await click('Остановить автозаказы и отключить Connect');assert.equal((await state()).mode,2)
await goto(9);await p.getByLabel('Поиск действия').fill('Автозаказы');await p.getByText('Автозаказы отеля и новые вызовы Connect остановлены').first().waitFor()
await goto(10);let n=await p.locator('.bsPlan').count();await p.getByLabel('Тариф завтрака').selectOption({label:'Уточнить'});await click('Еду на машине');assert.equal(await p.locator('.bsPlan').count(),n-2)
}],
['journey',async ({p,width,goto,act,size,click,state})=>{
await goto(1)
let input=p.getByLabel("Вопрос агенту",{exact:true});await input.fill('Сколько осталось в кошельке?');await p.locator('.vWrite .bsPrimary').first().click();
await p.getByText(/Для задач осталось/).first().waitFor()
await goto(11);await click('Шахматка');await size()
await goto(3);await click('Сегменты');await size();await p.keyboard.press('Escape')
await goto(14);await p.locator('[data-action="full"]').first().click();await size()
await goto(12)
let doIt=async a=>p.locator('[data-action="'+a+'"]').first().click()
await doIt('acqCheck');await doIt('acqGo');assert.equal((await state()).revenue32.acquisition.status,'running')
await doIt('acqShock');await doIt('day');assert.equal((await state()).revenue32.acquisition.blocked.length,1)
await goto(13);await size()
if(await p.locator('button.bsMenu').isVisible())await p.locator('button.bsMenu').click()
await p.locator('.bsHotel').click()
await p.getByLabel('Сайт отеля').fill('https://luchresort.ru/')
await p.locator('.urlform button').click();await p.locator('.reveal-title').waitFor()
await click('Другой отель');await p.locator('.bsEnter').click();await p.locator('.bsHotel').waitFor({state:'attached'})
assert.equal((await state()).revenue32.acquisition.blocked.length,1)
}],
['l3',async ({p,width,goto,act,size,click,state})=>{
await goto(8);await click('Подключить Demo PMS');await click('Проверить подключение в Demo');await click('Подключить в Demo')
await click('L3 · По правилу агента');await click('Сохранить правила')
await goto(4);await act('group','Трансфер');await act('detail','UI-233');await act('level','3');await act('order')
let j=(await state()).jobs[0];assert.equal(j.level,3);assert.equal(j.status,'confirmed')
await goto(10);await click('Оплатить в демо');await goto(2);await click('Отметить исполнение');await click('Вернуть оплату')
assert.equal((await state()).jobs[0].status,'refunded')
await goto(6);await p.getByText(/Вклад в маржу отеля/).first().waitFor()
}],
['smoke',async ({p,width,goto,act,size,click,state})=>{
for(const n of [4,5,6,7,8,9,10,2,1,11,3,14,12,13,0]){await goto(n);await size()}
}]
]
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{await Promise.all([1440,390].map(async width=>{
 for(const [scenario,verify] of checks){
 const p=await b.newPage({viewport:{width,height:930}})
 p.setDefaultTimeout(12000)
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2])).href)
 const goto=async n=>{let btn=p.locator('[data-nav="'+n+'"]');if(await p.locator('button.bsMenu').isVisible())await p.locator('button.bsMenu').click();await btn.click()}
 const text=(s)=>p.getByText(s,{exact:true}).first(),click=async s=>text(s).click(),size=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 const act=async (a,v)=>p.locator('[data-a="'+a+'"]'+(v?'[data-v="'+v+'"]':'')).first().click()
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('8ty-space-v1-cheposh-internal')))
await verify({p,width,goto,act,size,click,state});await size();assert.deepEqual(errors,[]);await p.close();console.log(width,scenario,"passed")
}
}))}finally{await b.close()}
})()

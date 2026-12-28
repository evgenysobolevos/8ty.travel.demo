// Match only exact hotel rows. Do not retain the imported file.
export function previewMenu(text,items){
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim())
 if(!lines.length||lines.length>500)throw Error('Нужно от 1 до 500 строк')
 const seen=new Set(),rows=[]
 for(const [i,l] of lines.entries()){
  const [key,v,...extra]=l.split(/[;\t]/).map(s=>s.trim())
  if(i===0&&/^(название|код|ref)$/i.test(key)&&/^(цена|price)$/i.test(v))continue
  const hits=items.filter(a=>a.group==='Меню'&&(a.ref===key||a.name.toLowerCase()===key.toLowerCase()))
  if(hits.length!==1||!key||extra.length||!/^\d{1,7}$/.test(v)||+v<1)throw Error('Строка '+(i+1)+'. Проверьте код позиции и цену в целых рублях.')
  const hit=hits[0]
  if(seen.has(hit.ref))throw Error('Повтор позиции '+hit.ref+'. Оставьте одну цену.')
  seen.add(hit.ref)
  if(hit.price==null)throw Error('Нет исходной цены. Проверьте '+hit.ref+' в каталоге.')
  if(hit.price!==+v)rows.push({ref:hit.ref,name:hit.name,old:hit.price,price:+v})
 }
 if(!seen.size)throw Error('Нет данных после заголовка')
 return rows
}

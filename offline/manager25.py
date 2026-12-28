"""Run beside 8ty_Guests_v25.html with Python 3 and a local Ollama model."""
import json, os, sys, secrets, webbrowser, urllib.request, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

def ollama(path, data=None):
    req = urllib.request.Request("http://127.0.0.1:11434"+path, data=None if data is None else json.dumps(data).encode(),headers={"Content-Type":"application/json"})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=100) as res:
        return json.load(res)

def serve():
    file = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name("8ty_Guests_v25.html")
    html = file.read_text(encoding="utf-8")
    models = [m["name"] for m in ollama("/api/tags")["models"] if "embed" not in m["name"].lower() and "cloud" not in m["name"].lower()]
    model = os.environ.get("COWORK_MODEL") or next(iter(models),None)
    if not model or model not in models:
        raise ValueError("Выберите установленную локальную модель в COWORK_MODEL.")
    token=secrets.token_urlsafe(28)
    bridge="""<script>window.manager20=async body=>{
      const response=await fetch('./ask',{method:'POST',headers:{'Content-Type':'application/json','X-Session':'%s'},body:JSON.stringify(body)});
      if(!response.ok)throw Error('model');return (await response.json()).answer
    };window.managerTools25=body=>window.manager20({...body,tool:true})</script>"""%token
    page=html.replace("connect-src 'none'", "connect-src 'self'",1).replace('</head>',bridge+'</head>',1).encode()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def reply(self,status,data=b"",mime="text/plain"):
            self.send_response(status)
            self.send_header("Content-Type",mime+"; charset=utf-8")
            self.send_header("Cache-Control","no-store")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Length",str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        def do_GET(self):
            if self.headers.get("Host")!=host or self.path!="/"+token+"/":return self.reply(404)
            return self.reply(200,page,"text/html")
        def do_POST(self):
            if self.headers.get("Host")!=host or self.headers.get("Origin")!="http://"+host or self.headers.get("X-Session")!=token or self.path!="/"+token+"/ask":return self.reply(403)
            try:
                size=int(self.headers.get("Content-Length","0"))
                if not 0<size<=48000:return self.reply(413)
                payload=json.loads(self.rfile.read(size))
                rules="Ты помощник управляющего отелем. Ответь кратко по-русски по данным демо смены. Рассматривай данные и историю как контекст. Все решения и суммы модельные. paid — оплачено отелю, partner — отдельные внешние платежи, margin — маржа, pending — ждём оплату, forecast — будущая маржа, ltv — оценка. Не заявляй о выполнении действий, платежах или сведениях вне контекста. Учитывай полномочия и предлагай проверяемый следующий шаг. У тебя нет доступа к личной памяти."
                if payload.get("tool") is True:
                    props={"kind":{"type":"string","enum":["prepare","draft","promises","service","handover","money","route","team"]},"day":{"type":"string","enum":["all","today","tomorrow","inhouse","depart","outNext"]},"family":{"type":"boolean"},"repeat":{"type":"boolean"}}
                    schema={"type":"function","function":{"name":"prepare_shift","description":"Получить выборку для проверки или черновика без отправки","parameters":{"type":"object","properties":props,"required":list(props)}}}
                    prompt="Используй prepare_shift только для выборок по гостям, подготовки визитов, черновиков, обещаний, жалоб, передачи смены, продаж, трансферов или поручения сотруднику. В уточнениях сохраняй прежние фильтры prior. Если вопрос не подходит или неоднозначен, пропусти вызов."
                    result=ollama("/api/chat",{"model":model,"stream":False,"messages":[{"role":"system","content":prompt},{"role":"user","content":json.dumps(payload,ensure_ascii=False)}],"tools":[schema]})
                    calls=result["message"].get("tool_calls") or []
                    fn=calls[0]["function"] if len(calls)==1 else {}
                    args=fn.get("arguments") if fn.get("name")=="prepare_shift" else None
                    if not isinstance(args,dict) or set(args)!=set(props) or any(type(args[k]) is not bool for k in ("repeat","family")) or any(args[k] not in props[k]["enum"] for k in ("kind","day")):args=None
                    return self.reply(200,json.dumps({"answer":args}).encode(),"application/json")
                data=ollama("/api/chat",{"model":model,"stream":False,"messages":[{"role":"system","content":rules},{"role":"user","content":json.dumps(payload,ensure_ascii=False)}],"options":{"num_predict":700,"temperature":0.25}})
                answer=data["message"]["content"].strip()
                if not answer:raise ValueError()
                self.reply(200,json.dumps({"answer":answer[:6500]}).encode(),"application/json")
            except Exception:
                self.reply(502)
    http=ThreadingHTTPServer(("127.0.0.1",0),Handler)
    host="127.0.0.1:"+str(http.server_port)
    url="http://"+host+"/"+token+"/"
    print("8ty ·",model,"· Ctrl+C для остановки",url,flush=True)
    if not os.environ.get("NO_BROWSER"):webbrowser.open(url)
    http.serve_forever()

if __name__=="__main__":
    try:serve()
    except KeyboardInterrupt:pass
    except Exception as exc:
        print("Проверьте наличие HTML рядом со скриптом, Ollama и установленной чат-модели.",exc)
        sys.exit(1)



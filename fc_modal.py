# تجربة FastConformer-Quran الكامل على Modal (رخصة NPL: بلا أي ربح). المصدر: Quran-Lab وNVIDIA
import os, subprocess, tempfile, time
import modal

REPO, FILE = "Muno459/fastconformer-quran", "nemo/fastconformer-quran.nemo"

def fetch():
    from huggingface_hub import hf_hub_download
    hf_hub_download(REPO, FILE, local_dir="/model")

secrets = modal.Secret.from_dict({k: os.environ.get(k, "") for k in ("HF_TOKEN", "FC_KEY")})
image = (modal.Image.debian_slim(python_version="3.11")
         .apt_install("ffmpeg", "build-essential")
         .pip_install("torch", "torchaudio", index_url="https://download.pytorch.org/whl/cpu")
         .pip_install("nemo_toolkit[asr]", "fastapi[standard]", "huggingface_hub")
         .run_function(fetch, secrets=[secrets]))
app = modal.App("rusookh-fc", image=image)

PAGE = """<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{font-family:sans-serif;padding:16px;text-align:center}input,button{font-size:18px;padding:12px;margin:8px}
#o{font-size:28px;line-height:2;margin-top:16px}</style>
<h3>تجربة النموذج الكامل</h3><input id="k" type="password" placeholder="رمز التجربة"><br>
<button id="b">ابدأ التسجيل</button><div id="s"></div><div id="o"></div>
<script>let r,c;b.onclick=async()=>{if(r){r.stop();return}
try{const st=await navigator.mediaDevices.getUserMedia({audio:true});c=[];r=new MediaRecorder(st);
r.ondataavailable=e=>c.push(e.data);r.onstop=async()=>{st.getTracks().forEach(t=>t.stop());r=null;b.textContent='ابدأ التسجيل';
s.textContent='جاري الفحص… (أول مرة قد تطول)';b.disabled=true;const t0=Date.now();
try{const x=await fetch('/t',{method:'POST',headers:{'x-key':encodeURIComponent(k.value)},body:new Blob(c)});
if(!x.ok)throw x.status;const j=await x.json();o.textContent=j.text;
s.textContent='الفحص '+j.sec+' ث، الكل '+((Date.now()-t0)/1000).toFixed(1)+' ث'}catch(e){s.textContent='خطأ: '+e}b.disabled=false};
r.start();b.textContent='أوقف';o.textContent=''}catch(e){s.textContent='المايك: '+e}}</script></html>"""

@app.cls(cpu=4, memory=8192, secrets=[secrets], scaledown_window=120, max_containers=1, timeout=300)
class Web:
    @modal.enter()
    def load(self):
        import nemo.collections.asr as asr
        self.m = asr.models.ASRModel.restore_from("/model/" + FILE, map_location="cpu").eval()

    @modal.asgi_app()
    def web(self):
        from urllib.parse import unquote
        from fastapi import FastAPI, Request, HTTPException
        from fastapi.responses import HTMLResponse
        api = FastAPI()

        @api.get("/", response_class=HTMLResponse)
        def home():
            return PAGE

        @api.post("/t")
        async def t(req: Request):
            key = os.environ.get("FC_KEY")
            if not key or unquote(req.headers.get("x-key", "")) != key:
                raise HTTPException(401)
            data = await req.body()
            if len(data) > 3_000_000:
                raise HTTPException(413)
            with tempfile.TemporaryDirectory() as d:
                open(d + "/in", "wb").write(data)  # يُحذف الصوت بعد الفحص
                subprocess.run(["ffmpeg", "-i", d + "/in", "-ar", "16000", "-ac", "1", d + "/a.wav"], check=True)
                t0 = time.time()
                h = self.m.transcribe([d + "/a.wav"])[0]
                h = h[0] if isinstance(h, list) else h
                return {"text": getattr(h, "text", h), "sec": round(time.time() - t0, 1)}
        return api

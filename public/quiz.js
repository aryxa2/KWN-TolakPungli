import {items} from './questions.js'
const card=document.querySelector('#card'), video=document.querySelector('video')
const data={id:crypto.randomUUID(),answers:[],quote:false,video:false}
let step=0
video.addEventListener('playing',()=>data.video=true)
function show(html){
 card.innerHTML=html
 if(matchMedia('(max-width:760px)').matches)card.scrollIntoView({block:'start'})
}
function intro(){
 card.innerHTML=document.querySelector('#intro').innerHTML
 const input=card.querySelector('#nama')
 input.value=data.name||''
 card.querySelector('form').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()){input.focus();return}
 data.name=input.value.trim();data.consent=true;question()
 }
}
function question(){
 const [prompt,opts,hint]=items[step]
 show('<small>'+(step<3?'PEMAHAMAN':step===7?'TESTIMONI':'UMPAN BALIK')+' &nbsp; / &nbsp; '+(step+1)+' DARI 8</small><progress max=8 value='+(step+1)+'></progress><h2>'+prompt+'</h2><form>'+
 (opts?opts.map((s,i)=>'<label class="choice"><input required type=radio name=answer value='+i+' '+(data.answers[step]===i?'checked':'')+'>'+s+'</label>').join(''):'<p>'+hint+'</p><textarea maxlength=800 required name=answer placeholder="Tulis tanggapanmu…"></textarea>')+
 (step===7?'<label class=check><input id=quote type=checkbox '+(data.quote?'checked':'')+'> Izinkan tim mengutip testimoni ini tanpa nama dalam presentasi KWN. (Opsional)</label>':'')+
 '<div class=bar><button type=button class=ghost>← Kembali</button><button>'+(step===7?'Kirim & lihat hasil':'Lanjut →')+'</button></div><p role=alert></p></form>')
 const form=card.querySelector('form')
 if(!opts)form.elements.answer.value=data.answers[step]||''
 function save(){const v=form.elements.answer.value;data.answers[step]=opts?(v===''?undefined:Number(v)):v.trim();if(step===7)data.quote=form.querySelector('#quote').checked}
 form.querySelector('.ghost').onclick=()=>{save();if(step===0)intro();else{step--;question()}}
 form.onsubmit=async e=>{
 e.preventDefault();save()
 const alert=form.querySelector('[role=alert]')
 if(!opts&&!data.answers[step]){alert.textContent='Tulis tanggapan terlebih dahulu.';return}
 if(step<7){step++;question();return}
 const buttons=form.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);alert.textContent='Menyimpan jawaban…'
 try{
 const r=await fetch('/api/responses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
 const result=await r.json();if(!r.ok){alert.textContent=result.error||'Jawaban belum tersimpan. Coba lagi.';buttons.forEach(b=>b.disabled=false);return}
 show('<small>8 JAWABAN TERSIMPAN</small><h2></h2><h1>'+result.score+' / 3</h1><p>Skor pemahamanmu. Lima tanggapan lainnya tidak dinilai.</p>'+result.correct.map((c,i)=>'<article><b>'+(data.answers[i]===c?'✓ Tepat':'Perlu ditinjau')+'</b><br>'+items[i][1][c]+'</article>').join('')+'<p>Penilaian kejelasanmu <b>'+(data.answers[3]+1)+'/5</b> · Keyakinanmu <b>'+(data.answers[4]+1)+'/5</b></p><a href="/">Selesai</a>')
 card.querySelector('h2').textContent='Terima kasih, '+data.name+'!'
 }catch(e){alert.textContent='Pengiriman belum terkonfirmasi. Coba kirim lagi tanpa memuat ulang halaman.';buttons.forEach(b=>b.disabled=false)}
 }
}
intro()

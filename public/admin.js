import {items} from './questions.js'
const $=id=>document.getElementById(id)
let pass='',rows=[],allRows=[]
function selectGroup(){
 const isDemo=r=>r.name.startsWith('[Dummy] ')
 $('group').options[1].textContent='Dummy ('+allRows.filter(isDemo).length+')'
 rows=allRows.filter(r=>isDemo(r)===($('group').value==='demo'))
 render()
}
$('group').onchange=()=>{$('find').value='';$('filter').value='';selectGroup()}
const date=r=>new Date(r.time).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})
function answer(r,i){return items[i][1]?.[r.answers[i]]??r.answers[i]}
const filtered=()=>rows.filter(r=>r.name.toLowerCase().includes($('find').value.trim().toLowerCase())&&(!$('filter').value||r.quote))
function append(root,tag,s){const node=document.createElement(tag);node.textContent=s;root.append(node);return node}
function render(){
 const avg=f=>rows.length?(rows.reduce((a,r)=>a+f(r),0)/rows.length).toFixed(1):'–'
 $('stats').replaceChildren()
 for(const [s,v] of [['Respons',rows.length],['Skor rata-rata',avg(r=>r.score)+' / 3'],['Kejelasan',avg(r=>1+r.answers[3])+' / 5'],['Keyakinan',avg(r=>r.answers[4]+1)+' / 5'],['Izin kutip',rows.filter(r=>r.quote).length],['Video mulai diputar',rows.filter(r=>r.video).length]]){
 let el=append($('stats'),'div',s);append(el,'b',v)
 }
 $('chart').replaceChildren()
 let chart=append($('chart'),'details','')
 append(chart,'summary','Distribusi jawaban per pertanyaan')
 for(let i=0;i<6;i++){
 append(chart,'h3',items[i][0])
 items[i][1].forEach((s,j)=>{const n=rows.filter(r=>r.answers[i]===j).length;append(chart,'div',s+' · '+n);let p=append(chart,'progress','');p.max=rows.length||1;p.value=n})
 }
 show()
}
function show(){
 $('rows').replaceChildren()
 const results=filtered()
 $('count').textContent=results.length+' respons ditampilkan · terbaru dahulu · WIB'
 for(const r of results){
 const d=append($('rows'),'details','')
 append(d,'summary',r.name+' · '+r.score+'/3 · '+date(r))
 append(d,'p',r.quote?'Testimoni boleh dikutip tanpa nama':'Tidak ada izin kutip')
 items.forEach(([q],i)=>{let a=append(d,'article','');append(a,'b',(i+1)+'. '+q);append(a,'div',answer(r,i))})
 }
}
async function load(){
 $('msg').textContent='Memuat…'
 try{
 let res=await fetch('/api/responses',{headers:{Authorization:'Bearer '+pass},cache:'no-store'})
 if(!res.ok)throw Error(res.status===401?'Kata sandi salah.':'Data belum dapat dimuat.')
 allRows=await res.json();$('login').hidden=true;$('panel').hidden=false;selectGroup();$('msg').textContent=''
 }catch(e){$('msg').textContent=e.message}
}
$('login').onsubmit=e=>{e.preventDefault();pass=$('pass').value.trim();$('pass').value='';load()}
$('refresh').onclick=load
$('logout').onclick=()=>location.reload()
$('find').oninput=show;$('filter').onchange=show
$('export').onclick=()=>{
 let data=[['Nama','Waktu WIB','Skor /3','Izin kutip anonim','Video mulai diputar',...items.map(i=>i[0])],...filtered().map(r=>[r.name,date(r),r.score,r.quote?'Ya':'Tidak',r.video?'Ya':'Tidak',...items.map((_,i)=>answer(r,i))])]
 const cell=v=>{let s=String(v);if(/^\s*[=\-+@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=$('group').value==='demo'?'Dummy-KWN.csv':'Respons-KWN.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

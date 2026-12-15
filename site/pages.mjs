// Page definitions. Tool scripts import ../assets/calc.js (pages live one folder deep).
const imp = `import * as C from "../assets/calc.js";`;
const $ = `const $=id=>document.getElementById(id);const num=id=>parseFloat(String($(id).value).replace(",", "."));`;
const letterRows = `function scaleTable(el){el.innerHTML='<tr><th>Harf</th><th>En düşük puan</th><th>Katsayı</th></tr>'+C.DEFAULT_LETTERS.map((l,i)=>'<tr><td>'+l.letter+'</td><td><input type="number" step="0.01" data-i="'+i+'" data-k="min" value="'+l.min+'"></td><td><input type="number" step="0.01" data-i="'+i+'" data-k="coef" value="'+l.coef+'"></td></tr>').join('');}
function readScale(el){const s=C.DEFAULT_LETTERS.map(l=>({...l}));el.querySelectorAll('input').forEach(x=>{s[+x.dataset.i][x.dataset.k]=parseFloat(x.value)});return s;}`;
const scaleCard = `<details class="card"><summary>Harf notu aralıklarını düzenle (üniversiten farklıysa)</summary><p class="muted">Varsayılan tablo pek çok üniversitede kullanılan 4'lük sistemdir. Kendi yönetmeliğindeki aralıkları gir.</p><table id="scale"></table></details>`;

export default [
{
  slug: "", nav: "Ana sayfa", title: "NotKit: Vize Final, Harf Notu, AGNO ve Devamsızlık Hesaplama",
  desc: "Üniversite öğrencileri için ücretsiz hesaplama araçları: vize final ortalaması, finalden kaç almalıyım, harf notu, AGNO/GNO ve devamsızlık hakkı.",
  h1: "Üniversite not hesaplama araçları", lead: "Hızlı, reklamsız ve gizli: notların yalnızca senin tarayıcında hesaplanır.",
  body: `<div class="tools">
<a href="vize-final-hesaplama/"><b>Vize Final Ortalama</b><br><span class="muted">Ağırlıklı ortalama ve harf notu</span></a>
<a href="finalden-kac-almaliyim/"><b>Finalden Kaç Almalıyım?</b><br><span class="muted">Geçmek için gereken final notu</span></a>
<a href="harf-notu-hesaplama/"><b>Harf Notu</b><br><span class="muted">100'lük puanı AA-FF'ye çevir</span></a>
<a href="agno-hesaplama/"><b>AGNO / GNO</b><br><span class="muted">Kredili dönem ve genel ortalama</span></a>
<a href="devamsizlik-hesaplama/"><b>Devamsızlık</b><br><span class="muted">Kaç saat devamsızlık hakkın kaldı?</span></a></div>`,
},
{
  slug: "vize-final-hesaplama", nav: "Vize Final", tool: true,
  title: "Vize Final Ortalama Hesaplama (Ağırlık Ayarlı) | NotKit",
  desc: "Vize ve final notunu gir, %40-%60, %30-%70 veya kendi ağırlıklarınla ders ortalamanı ve harf notunu anında hesapla. Ödev/quiz ekleyebilirsin.",
  h1: "Vize final ortalama hesaplama", lead: "Notlarını ve ağırlıklarını gir; ortalaman ve harf notun anında çıksın.",
  body: `<div class="card"><table id="items"><tr><th>Sınav</th><th>Not</th><th>Ağırlık %</th><th></th></tr></table>
<p><button class="ghost" id="add">+ Sınav ekle (ödev, quiz, proje)</button></p>
<div class="row"><div><label for="passAvg">Geçme ortalaması</label><input id="passAvg" type="number" value="50"></div><div><label for="finalMin">Final alt sınırı</label><input id="finalMin" type="number" value="0"></div></div>
<div id="out" class="result" aria-live="polite"></div></div>${scaleCard}
<h2>Nasıl hesaplanır?</h2><p>Her sınav notu ağırlığıyla çarpılır ve toplanır. Örneğin vize %40, final %60 ise: <b>ortalama = vize × 0,40 + final × 0,60</b>. Vizeden 50, finalden 70 alan öğrencinin ortalaması 50 × 0,4 + 70 × 0,6 = <b>62</b> olur.</p>
<p>Bazı üniversitelerde ortalama tutsa bile finalden belirli bir notun (ör. 50) altında kalırsan dersten kalırsın. Bunu "final alt sınırı" alanına gir.</p>`,
  faq: [["Vize final ortalaması nasıl hesaplanır?","Her sınav notu kendi ağırlığıyla çarpılıp toplanır. Vize %40 ve final %60 ise ortalama = vize × 0,4 + final × 0,6."],
        ["Ortalama 50'yi geçse de dersten kalabilir miyim?","Evet. Birçok üniversite final veya bütünleme sınavı için ayrıca bir alt sınır uygular. Kendi yönetmeliğini kontrol et."],
        ["Notlarım kaydediliyor mu?","Hayır. Hesaplama tamamen tarayıcında yapılır, hiçbir sunucuya gönderilmez."]],
  script: `${imp}${$}${letterRows}
const T=$("items");let n=0;function add(name,score,w){n++;const tr=document.createElement("tr");tr.innerHTML='<td><input value="'+name+'" aria-label="Sınav adı"></td><td><input type="number" inputmode="decimal" min="0" max="100" value="'+score+'" aria-label="Not"></td><td><input type="number" inputmode="decimal" value="'+w+'" aria-label="Ağırlık"></td><td><button class="ghost" aria-label="Sil">×</button></td>';tr.querySelector("button").onclick=()=>{tr.remove();calc()};T.appendChild(tr);}
add("Vize","",40);add("Final","",60);$("add").onclick=()=>{add("Ödev","",0);calc()};scaleTable($("scale"));
function calc(){const rows=[...T.querySelectorAll("tr")].slice(1).map(r=>{const i=r.querySelectorAll("input");return{name:i[0].value,score:parseFloat(i[1].value.replace(",",".")),weight:parseFloat(i[2].value.replace(",","."))||0}});
const o=$("out");if(rows.some(r=>isNaN(r.score))){o.className="muted";o.textContent="Notlarını gir.";return}
try{const avg=C.weightedAverage(rows);const L=C.letterFor(avg,readScale($("scale")));const fin=rows.find(r=>/final/i.test(r.name));const finOk=!fin||fin.score>=num("finalMin");const pass=avg>=num("passAvg")&&finOk;
o.className="result "+(pass?"ok":"bad");o.textContent="Ortalama: "+avg.toLocaleString("tr-TR")+" · Harf: "+L.letter+" ("+L.coef+") · "+(pass?"Geçtin":"Kaldın")+(finOk?"":" (final alt sınırının altında)");}catch(e){o.className="result bad";o.textContent=e.message}}
document.addEventListener("input",calc);calc();`,
},
{
  slug: "finalden-kac-almaliyim", nav: "Finalden kaç?", tool: true,
  title: "Finalden Kaç Almalıyım? Geçmek İçin Gereken Final Notu | NotKit",
  desc: "Vize notunu ve ağırlıkları gir; dersi geçmek veya istediğin harf notunu almak için finalden en az kaç alman gerektiğini hesapla.",
  h1: "Finalden kaç almalıyım?", lead: "Vize notunu gir; hedefine ulaşmak için gereken en düşük final notunu gör.",
  body: `<div class="card"><div class="row"><div><label for="mid">Vize notu</label><input id="mid" type="number" inputmode="decimal" min="0" max="100"></div><div><label for="mw">Vize ağırlığı %</label><input id="mw" type="number" value="40"></div></div>
<div class="row"><div><label for="target">Hedef ortalama</label><select id="target"><option value="50">50 (geçme)</option><option value="60">60 (CC)</option><option value="75">75 (BB)</option><option value="85">85 (BA)</option><option value="90">90 (AA)</option></select></div><div><label for="fmin">Final alt sınırı</label><input id="fmin" type="number" value="0"></div></div>
<div id="out" class="result" aria-live="polite"></div><table id="all" class="muted"></table></div>
<h2>Formül</h2><p>Gereken final = (hedef − vize × vize ağırlığı) ÷ final ağırlığı. Örneğin vizen 40, ağırlıklar %40-%60 ve hedefin 50 ise: (50 − 16) ÷ 0,6 = <b>56,67</b>. Sonuç final alt sınırından düşükse alt sınır geçerlidir.</p>`,
  faq: [["Vizeden 30 aldım, finalden kaç almalıyım?","%40-%60 ağırlıkta 50 ortalama için finalden en az 63,34 alman gerekir. Ağırlıklar ve geçme notu üniversiteye göre değişir; aracı kendi değerlerinle kullan."],
        ["Final alt sınırı nedir?","Bazı üniversitelerde ortalama tutsa bile final notunun belirli bir değerin (ör. 45 veya 50) üzerinde olması gerekir."]],
  script: `${imp}${$}
function calc(){const o=$("out"),m=num("mid");if(isNaN(m)){o.className="muted";o.textContent="Vize notunu gir.";$("all").innerHTML="";return}
try{const mw=num("mw"),fm=num("fmin")||0;const r=C.neededFinal({midterm:m,midWeight:mw,target:num("target"),finalMin:fm});
o.className="result "+(r.possible?"ok":"bad");o.textContent=r.possible?"Finalden en az "+r.need.toLocaleString("tr-TR")+" almalısın.":"Bu hedef finalle tek başına mümkün değil (gereken: "+r.need.toLocaleString("tr-TR")+").";
$("all").innerHTML="<tr><th>Hedef</th><th>Gereken final</th></tr>"+[50,60,70,75,85,90].map(t=>{const x=C.neededFinal({midterm:m,midWeight:mw,target:t,finalMin:fm});return"<tr><td>"+t+"</td><td>"+(x.possible?x.need.toLocaleString("tr-TR"):"mümkün değil")+"</td></tr>"}).join("");}catch(e){o.className="result bad";o.textContent=e.message}}
document.addEventListener("input",calc);calc();`,
},
{
  slug: "harf-notu-hesaplama", nav: "Harf Notu", tool: true,
  title: "Harf Notu Hesaplama: 100'lük Puanı AA, BA, BB, CC'ye Çevir | NotKit",
  desc: "100'lük sistemdeki ders ortalamanı AA-FF harf notuna ve 4'lük katsayıya çevir. Üniversitenin aralıkları farklıysa tabloyu düzenleyebilirsin.",
  h1: "Harf notu hesaplama", lead: "Puanını gir, harf notunu ve 4'lük katsayısını gör.",
  body: `<div class="card"><label for="sc">Ders ortalaması (0–100)</label><input id="sc" type="number" inputmode="decimal" min="0" max="100"><div id="out" class="result" aria-live="polite"></div></div>${scaleCard}
<h2>Harf notu aralıkları her üniversitede aynı mı?</h2><p>Hayır. Aralıklar üniversitenin önlisans/lisans eğitim-öğretim yönetmeliğinde belirlenir; bazı üniversiteler ayrıca bağıl değerlendirme (çan eğrisi) uygular. Buradaki tablo yaygın bir mutlak sistem örneğidir ve düzenlenebilir.</p>`,
  faq: [["CC kaç puan?","Yaygın tabloda CC 60–69 arasıdır ve katsayısı 2,00'dır. Üniversiteden üniversiteye değişebilir."],
        ["DD ile dersi geçer miyim?","Birçok üniversitede DD ve DC 'şartlı geçer' sayılır; genel ortalaman belirli bir değerin üzerindeyse geçersin. Yönetmeliğini kontrol et."]],
  script: `${imp}${$}${letterRows}scaleTable($("scale"));
function calc(){const o=$("out"),s=num("sc");if(isNaN(s)||s<0||s>100){o.className="muted";o.textContent="0 ile 100 arasında bir puan gir.";return}const L=C.letterFor(s,readScale($("scale")));o.className="result";o.textContent="Harf notu: "+L.letter+" · Katsayı: "+L.coef.toFixed(2)}
document.addEventListener("input",calc);calc();`,
},
{
  slug: "agno-hesaplama", nav: "AGNO", tool: true,
  title: "AGNO / GNO Hesaplama: Kredili Not Ortalaması | NotKit",
  desc: "Derslerinin kredisini (veya AKTS) ve harf notunu gir; dönem not ortalamanı (GNO/YANO) ve genel ortalamanı (AGNO/GANO) 4'lük sistemde hesapla.",
  h1: "AGNO / GNO hesaplama", lead: "Ders kredilerini ve harf notlarını gir; ortalaman kredi ağırlıklı hesaplanır.",
  body: `<div class="card"><div class="row"><div><label for="prevG">Önceki AGNO (varsa)</label><input id="prevG" type="number" step="0.01" placeholder="ör. 2,85"></div><div><label for="prevC">Önceki toplam kredi</label><input id="prevC" type="number" placeholder="ör. 90"></div></div>
<table id="c"><tr><th>Ders</th><th>Kredi/AKTS</th><th>Harf</th><th></th></tr></table><p><button class="ghost" id="add">+ Ders ekle</button></p><div id="out" class="result" aria-live="polite"></div></div>
<h2>AGNO nasıl hesaplanır?</h2><p>Her dersin kredisi harf notu katsayısıyla çarpılır, toplam kredi sayısına bölünür. Örnek: 3 kredilik AA (4,00) ve 2 kredilik CB (2,50) → (3×4 + 2×2,5) ÷ 5 = <b>3,40</b>. Tekrar alınan derslerde genellikle son not geçerlidir; üniversitende kredi yerine AKTS kullanılıyorsa AKTS değerlerini gir.</p>`,
  faq: [["GNO ile AGNO arasındaki fark nedir?","GNO (veya YANO) yalnızca bir dönemin ortalamasıdır; AGNO (veya GANO) o ana kadar alınan tüm derslerin kredi ağırlıklı genel ortalamasıdır."],
        ["Kredi mi AKTS mi kullanmalıyım?","Üniversitenin yönetmeliği hangisini esas alıyorsa onu. Son yıllarda pek çok üniversite AKTS kullanıyor."]],
  script: `${imp}${$}
const T=$("c");const opts=C.DEFAULT_LETTERS.map(l=>'<option value="'+l.coef+'">'+l.letter+'</option>').join("");
function add(){const tr=document.createElement("tr");tr.innerHTML='<td><input placeholder="Ders" aria-label="Ders adı"></td><td><input type="number" inputmode="decimal" aria-label="Kredi"></td><td><select aria-label="Harf notu">'+opts+'</select></td><td><button class="ghost" aria-label="Sil">×</button></td>';tr.querySelector("button").onclick=()=>{tr.remove();calc()};T.appendChild(tr)}
for(let i=0;i<5;i++)add();$("add").onclick=()=>{add();calc()};
function calc(){const cs=[...T.querySelectorAll("tr")].slice(1).map(r=>({credit:parseFloat(r.querySelector("input[type=number]").value.replace(",","."))||0,coef:parseFloat(r.querySelector("select").value)}));
const term=C.gpa(cs);const o=$("out");if(!term.credits){o.className="muted";o.textContent="En az bir dersin kredisini gir.";return}
const pg=num("prevG"),pc=num("prevC");let txt="Dönem ortalaması (GNO): "+term.gpa.toFixed(2)+" · "+term.credits+" kredi";
if(pg>=0&&pc>0){const all=C.gpa([{credit:pc,coef:pg},...cs]);txt+=" · Yeni AGNO: "+all.gpa.toFixed(2)}o.className="result";o.textContent=txt}
document.addEventListener("input",calc);document.addEventListener("change",calc);calc();`,
},
{
  slug: "devamsizlik-hesaplama", nav: "Devamsızlık", tool: true,
  title: "Devamsızlık Hesaplama: Kaç Saat Devamsızlık Hakkım Var? | NotKit",
  desc: "Dersin haftalık saatini, dönem hafta sayısını ve devamsızlık sınırını gir; toplam devamsızlık hakkını ve kalan saatini hesapla.",
  h1: "Devamsızlık hesaplama", lead: "Haftalık ders saatini gir; kaç saat daha devamsızlık yapabileceğini gör.",
  body: `<div class="card"><div class="row"><div><label for="wh">Haftalık ders saati</label><input id="wh" type="number" inputmode="decimal" value="3"></div><div><label for="wk">Dönem hafta sayısı</label><input id="wk" type="number" value="14"></div></div>
<div class="row"><div><label for="lim">Devamsızlık sınırı %</label><select id="lim"><option value="30">%30 (teorik, yaygın)</option><option value="20">%20 (uygulama, yaygın)</option><option value="10">%10</option></select></div><div><label for="used">Şimdiye kadar devamsızlık (saat)</label><input id="used" type="number" value="0"></div></div>
<div id="out" class="result" aria-live="polite"></div></div>
<p>Pek çok üniversitede teorik derslerde %30, uygulamalı derslerde %20 devamsızlık sınırı uygulanır, ancak oranlar ve hafta sayısı yönetmeliğe göre değişir.</p>`,
  faq: [["Devamsızlık hakkı nasıl hesaplanır?","Haftalık ders saati × hafta sayısı × sınır oranı. 3 saatlik ve 14 haftalık bir derste %30 sınırla 12 saat devamsızlık hakkın olur."]],
  script: `${imp}${$}
function calc(){const r=C.absence({weeklyHours:num("wh")||0,weeks:num("wk")||0,limitPct:num("lim"),used:num("used")||0});const o=$("out");
o.className="result "+(r.over?"bad":"ok");o.textContent="Toplam hak: "+r.allowed+" saat · Kalan: "+Math.max(r.remaining,0)+" saat"+(r.over?" · Sınırı aştın!":"")}
document.addEventListener("input",calc);document.addEventListener("change",calc);calc();`,
},
{ slug: "gizlilik", title: "Gizlilik | NotKit", desc: "NotKit gizlilik bildirimi.", h1: "Gizlilik", lead: "Kısa ve net.",
  body: `<div class="card"><p>Girdiğin notlar ve dersler yalnızca tarayıcında işlenir; herhangi bir sunucuya gönderilmez veya saklanmaz. Hesap, çerez tabanlı takip veya kişisel veri toplama yoktur.</p><p>İleride ziyaret istatistiği ya da reklam eklenirse bu sayfa önceden güncellenecek ve gerekli onay mekanizması eklenecektir.</p></div>` },
{ slug: "hakkinda", title: "Hakkında | NotKit", desc: "NotKit nedir?", h1: "Hakkında", lead: "Öğrenciler için hızlı ve gizli not araçları.",
  body: `<div class="card"><p>NotKit, üniversite öğrencilerinin sık yaptığı hesaplamaları hızlı, reklamsız ve gizli şekilde yapmak için hazırlandı. Formüller açıktır ve her sayfada örnekle anlatılır.</p><p>Hata veya eksik bir üniversite kuralı görürsen bildirmen yeterli.</p></div>` },
];

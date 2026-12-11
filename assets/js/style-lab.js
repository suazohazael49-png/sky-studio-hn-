const PAL="Sky,#0F172A,#22D3EE,#0EA5E9,#1E40AF;Cyber,#0B0614,#A78BFA,#22D3EE,#5B21B6;Emerald,#06110E,#34D399,#38BDF8,#047857;Amber,#0F0A06,#FBBF24,#F97316,#9A3412;Rose,#10060C,#F472B6,#60A5FA,#9D174D;Crimson,#12060A,#F43F5E,#FB923C,#9F1239;Lime,#0A1005,#A3E635,#22D3EE,#3F6212;Ice,#08121A,#7DD3FC,#E0F2FE,#0369A1;Violet,#0D0718,#C084FC,#F0ABFC,#6B21A8;Sunset,#14080A,#FB7185,#FBBF24,#BE123C;Ocean,#04121F,#2DD4BF,#3B82F6,#115E59;Mono,#0A0A0A,#E5E5E5,#A3A3A3,#404040;Gold,#100C04,#FACC15,#FDE68A,#854D0E;Aqua,#04141A,#22D3EE,#34D399,#155E75;Magenta,#14041A,#E879F9,#818CF8,#86198F;Fire,#140804,#F97316,#EF4444,#9A3412;Mint,#06130F,#6EE7B7,#A7F3D0,#065F46;Indigo,#080A1F,#818CF8,#38BDF8,#3730A3;Coral,#150A08,#FB923C,#F472B6,#C2410C;Steel,#0B1018,#94A3B8,#38BDF8,#334155".split(";").map(s=>s.split(","));
const FN=[["Montserrat","Inter",800],["Unbounded","Inter",800],["Bricolage Grotesque","Manrope",800],["Space Grotesk","Inter",700],["Syne","Manrope",800],["Archivo Black","Inter",400],["JetBrains Mono","Manrope",700]];
let pi = storedIndex("pal", PAL.length), fi = storedIndex("fnt", FN.length);const mini=$("#mini");
const setP=(el,p)=>{["bg","a","b","c"].forEach((k,i)=>el.style.setProperty("--"+k,p[i+1]))};
const setF=(el,f)=>{el.style.setProperty("--hf","'"+f[0]+"',sans-serif");el.style.setProperty("--bf","'"+f[1]+"',sans-serif");el.style.setProperty("--hw",f[2])};
function applyAll() {
  setP(root, PAL[pi]);
  setF(root, FN[fi]);
  setP(mini, PAL[pi]);
  setF(mini, FN[fi]);
  $$(".pb").forEach((button, index) => button.classList.toggle("on", index === pi));
  $$(".fb").forEach((button, index) => button.classList.toggle("on", index === fi));
  backgrounds.refresh();
}
PAL.forEach((p,i)=>{const b=document.createElement("button");b.className="pb";b.innerHTML='<span class="sw"><i style="background:'+p[2]+'"></i><i style="background:'+p[3]+'"></i><i style="background:'+p[4]+'"></i></span> '+p[0];
b.onmouseenter=()=>setP(mini,p);b.onmouseleave=()=>setP(mini,PAL[pi]);b.onclick=()=>{pi=i;sv("pal",i);applyAll()};$("#pal").append(b)});
FN.forEach((f,i)=>{const b=document.createElement("button");b.className="fb";b.textContent=f[0];b.style.fontFamily="'"+f[0]+"'";
b.onmouseenter=()=>setF(mini,f);b.onmouseleave=()=>setF(mini,FN[fi]);b.onclick=()=>{fi=i;sv("fnt",i);applyAll()};$("#fnt").append(b)});



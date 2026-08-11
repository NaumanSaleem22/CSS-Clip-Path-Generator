const $=id=>document.getElementById(id);
let mode="polygon";
let points=[
 [8,8],[92,8],[92,92],[8,92]
];

const presets={
 triangle:[[50,5],[95,90],[5,90]],
 diamond:[[50,5],[95,50],[50,95],[5,50]],
 hexagon:[[25,5],[75,5],[98,50],[75,95],[25,95],[2,50]],
 arrow:[[5,20],[65,20],[65,5],[95,50],[65,95],[65,80],[5,80]],
 chevron:[[5,5],[50,5],[95,50],[50,95],[5,95],[50,50]],
 blob:[[25,8],[58,3],[86,20],[96,52],[82,83],[52,96],[20,88],[5,58],[8,27]]
};

function renderPoints(){
 const box=$("points");box.innerHTML="";
 points.forEach((p,i)=>{
  box.insertAdjacentHTML("beforeend",
   `<div class="point">
    <input type="number" min="0" max="100" value="${p[0]}" data-i="${i}" data-axis="0" aria-label="Point ${i+1} X">
    <input type="number" min="0" max="100" value="${p[1]}" data-i="${i}" data-axis="1" aria-label="Point ${i+1} Y">
    <button class="remove" data-remove="${i}" type="button">×</button>
   </div>`);
 });
 box.querySelectorAll("input").forEach(input=>input.oninput=e=>{
  points[+e.target.dataset.i][+e.target.dataset.axis]=Math.max(0,Math.min(100,+e.target.value||0));
  update();
 });
 box.querySelectorAll(".remove").forEach(btn=>btn.onclick=()=>{
  if(points.length>3){points.splice(+btn.dataset.remove,1);renderPoints();update()}
 });
}

function polygonCSS(){
 return `polygon(${points.map(p=>p[0]+"% "+p[1]+"%").join(", ")})`;
}

function update(){
 let css="";
 if(mode==="polygon")css=`clip-path: ${polygonCSS()};`;
 if(mode==="circle"){
  const r=$("radius").value,x=$("cx").value,y=$("cy").value;
  $("radiusOut").textContent=r+"%";$("cxOut").textContent=x+"%";$("cyOut").textContent=y+"%";
  css=`circle(${r}% at ${x}% ${y}%)`;
  $("shape").style.clipPath=css;
  $("code").textContent=`clip-path: ${css};`;
  return;
 }
 if(mode==="ellipse"){
  const rx=$("rx").value,ry=$("ry").value,x=$("ex").value,y=$("ey").value;
  $("rxOut").textContent=rx+"%";$("ryOut").textContent=ry+"%";$("exOut").textContent=x+"%";$("eyOut").textContent=y+"%";
  css=`ellipse(${rx}% ${ry}% at ${x}% ${y}%)`;
  $("shape").style.clipPath=css;
  $("code").textContent=`clip-path: ${css};`;
  return;
 }
 if(mode==="inset"){
  const t=$("it").value,r=$("ir").value,b=$("ib").value,l=$("il").value,round=$("round").value;
  $("itOut").textContent=t+"%";$("irOut").textContent=r+"%";$("ibOut").textContent=b+"%";$("ilOut").textContent=l+"%";$("roundOut").textContent=round+"px";
  css=`inset(${t}% ${r}% ${b}% ${l}%${round>0?` round ${round}px`:""})`;
  $("shape").style.clipPath=css;
  $("code").textContent=`clip-path: ${css};`;
  return;
 }
 $("shape").style.clipPath=polygonCSS();
 $("code").textContent=`clip-path: ${polygonCSS()};`;
}

function setMode(next){
 mode=next;
 document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
 ["polygonControls","circleControls","ellipseControls","insetControls"].forEach(id=>$(id).classList.add("hidden"));
 $(`${mode}Controls`).classList.remove("hidden");
 $("hint").textContent=mode==="polygon"?"Drag the points to create your custom polygon.":`Adjust the ${mode} controls to change the shape.`;
 update();
}

document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));

$("addPoint").onclick=()=>{
 const a=points[points.length-1],b=points[0];
 points.push([(a[0]+b[0])/2,(a[1]+b[1])/2]);
 renderPoints();update();
};

["radius","cx","cy","rx","ry","ex","ey","it","ir","ib","il","round"].forEach(id=>$(id).oninput=update);

document.querySelectorAll("[data-preset]").forEach(btn=>btn.onclick=()=>{
 points=presets[btn.dataset.preset].map(p=>[...p]);
 setMode("polygon");renderPoints();update();
});

$("reset").onclick=()=>{
 points=[[8,8],[92,8],[92,92],[8,92]];
 $("radius").value=50;$("cx").value=50;$("cy").value=50;
 $("rx").value=50;$("ry").value=50;$("ex").value=50;$("ey").value=50;
 $("it").value=10;$("ir").value=10;$("ib").value=10;$("il").value=10;$("round").value=0;
 setMode("polygon");renderPoints();update();
};

$("copy").onclick=async()=>{
 await navigator.clipboard.writeText($("code").textContent);
 const old=$("copy").textContent;$("copy").textContent="Copied!";
 setTimeout(()=>$("copy").textContent=old,1000);
};

/* Drag polygon points directly on the preview. */
const stage=$(".preview-stage");
function pointerPosition(e){
 const rect=stage.getBoundingClientRect();
 return [
  Math.max(0,Math.min(100,((e.clientX-rect.left)/rect.width)*100)),
  Math.max(0,Math.min(100,((e.clientY-rect.top)/rect.height)*100))
 ];
}
let dragIndex=-1;
stage.addEventListener("pointerdown",e=>{
 if(mode!=="polygon")return;
 const rect=stage.getBoundingClientRect();
 const sx=rect.left+rect.width*.11,sy=rect.top+rect.height*.05;
 const w=rect.width*.78,h=rect.height*.90;
 points.forEach((p,i)=>{
  const x=sx+w*p[0]/100,y=sy+h*p[1]/100;
  if(Math.hypot(e.clientX-x,e.clientY-y)<18)dragIndex=i;
 });
 if(dragIndex>=0)stage.setPointerCapture(e.pointerId);
});
stage.addEventListener("pointermove",e=>{
 if(dragIndex<0)return;
 const rect=stage.getBoundingClientRect();
 const shapeRect=$("shape").getBoundingClientRect();
 const x=Math.max(0,Math.min(100,((e.clientX-shapeRect.left)/shapeRect.width)*100));
 const y=Math.max(0,Math.min(100,((e.clientY-shapeRect.top)/shapeRect.height)*100));
 points[dragIndex]=[Math.round(x*10)/10,Math.round(y*10)/10];
 renderPoints();update();
});
stage.addEventListener("pointerup",()=>dragIndex=-1);
stage.addEventListener("pointercancel",()=>dragIndex=-1);

renderPoints();update();

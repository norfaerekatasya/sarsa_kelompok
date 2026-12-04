(() => {
 const slides=[...document.querySelectorAll(".slide")];
 const prev=document.getElementById("prevBtn"),next=document.getElementById("nextBtn");
 const counter=document.getElementById("slideCounter"),topCounter=document.getElementById("topCounter"),dots=document.getElementById("slideDots");
 let current=0;
 slides.forEach((slide,i)=>{const dot=document.createElement("button");dot.type="button";dot.setAttribute("aria-label","Go to slide "+(i+1));dot.addEventListener("click",()=>show(i));dots.appendChild(dot);});
 const dotButtons=[...dots.children];
 function show(index,updateHash=true){
   current=Math.max(0,Math.min(slides.length-1,index));
   slides.forEach((slide,i)=>{slide.classList.toggle("active",i===current);slide.setAttribute("aria-hidden",i===current?"false":"true");});
   dotButtons.forEach((dot,i)=>dot.classList.toggle("active",i===current));
   counter.textContent=(current+1)+" / "+slides.length;
   topCounter.textContent=String(current+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
   prev.disabled=current===0;next.disabled=current===slides.length-1;
   if(updateHash) history.replaceState(null,"","#slide-"+(current+1));
 }
 function fromHash(){const match=location.hash.match(/slide-(\d+)/);show(match?Number(match[1])-1:0,false);}
 prev.addEventListener("click",()=>show(current-1));
 next.addEventListener("click",()=>show(current+1));
 document.addEventListener("keydown",event=>{
   if(["ArrowRight","PageDown"," "].includes(event.key)){event.preventDefault();show(current+1);}
   else if(["ArrowLeft","PageUp"].includes(event.key)){event.preventDefault();show(current-1);}
   else if(event.key==="Home")show(0);
   else if(event.key==="End")show(slides.length-1);
 });
 window.addEventListener("hashchange",fromHash);
 let touchStart=0;
 document.addEventListener("touchstart",e=>{touchStart=e.changedTouches[0].screenX;},{passive:true});
 document.addEventListener("touchend",e=>{const delta=e.changedTouches[0].screenX-touchStart;if(Math.abs(delta)>65)show(current+(delta<0?1:-1));},{passive:true});
 fromHash();
})();
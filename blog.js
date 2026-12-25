(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Scroll reveal */
var els=document.querySelectorAll(".reveal");
if("IntersectionObserver" in window&&!reduced){
  var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.08});
  els.forEach(function(el){io.observe(el);});
}else{els.forEach(function(el){el.classList.add("in");});}
/* Animated counters (real site counts only) */
document.querySelectorAll("[data-count]").forEach(function(el){
  var target=parseInt(el.getAttribute("data-count"),10)||0;
  if(reduced){el.textContent=target;return;}
  var done=false;
  function run(){if(done)return;done=true;var start=null;
    function step(ts){if(!start)start=ts;var p=Math.min((ts-start)/1300,1);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);}
  if("IntersectionObserver" in window){var o=new IntersectionObserver(function(en){if(en[0].isIntersecting){run();o.disconnect();}});o.observe(el);}else{run();}
});
/* Back to top + reading progress */
var topBtn=document.getElementById("backTop"),bar=document.getElementById("readProgress");
window.addEventListener("scroll",function(){
  var y=window.scrollY;
  if(topBtn)topBtn.classList.toggle("show",y>700);
  if(bar){var h=document.documentElement.scrollHeight-window.innerHeight;bar.style.width=(h>0?(y/h*100):0)+"%";}
},{passive:true});
if(topBtn)topBtn.addEventListener("click",function(){window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});});
/* Blog index filter/search/sort */
var grid=document.getElementById("blogGrid");
if(grid){
  var cards=[].slice.call(grid.querySelectorAll("[data-category]"));
  var search=document.getElementById("blogSearch"),sort=document.getElementById("blogSort"),count=document.getElementById("blogCount");
  var activeCat="All";
  function apply(){
    var q=(search&&search.value||"").toLowerCase().trim(),shown=0;
    cards.forEach(function(c){
      var ok=(activeCat==="All"||c.getAttribute("data-category")===activeCat)&&(!q||c.getAttribute("data-search").indexOf(q)>-1);
      c.style.display=ok?"":"none";if(ok)shown++;
    });
    if(count)count.textContent=shown+" article"+(shown===1?"":"s")+" shown";
  }
  document.querySelectorAll(".filter-chips button").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll(".filter-chips button").forEach(function(x){x.classList.remove("active");});
      b.classList.add("active");activeCat=b.getAttribute("data-filter");apply();
    });
  });
  if(search)search.addEventListener("input",apply);
  if(sort)sort.addEventListener("change",function(){
    var mode=sort.value;
    cards.sort(function(a,b){
      if(mode==="title")return a.getAttribute("data-title").localeCompare(b.getAttribute("data-title"));
      if(mode==="read")return (+a.getAttribute("data-read"))-(+b.getAttribute("data-read"));
      return (+b.getAttribute("data-order"))-(+a.getAttribute("data-order"));
    }).forEach(function(c){grid.appendChild(c);});
    apply();
  });
  apply();
}
})();

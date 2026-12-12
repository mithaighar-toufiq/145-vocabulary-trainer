"use strict";
var BASE=[{"word": "abundant", "meaning": "existing in large quantities", "example": "The garden had abundant tomatoes this year."}, {"word": "brave", "meaning": "ready to face danger or pain", "example": "The brave firefighter entered the building."}, {"word": "curious", "meaning": "eager to know or learn something", "example": "The curious child asked many questions."}, {"word": "diligent", "meaning": "careful and hard-working", "example": "She is a diligent student who revises daily."}, {"word": "eloquent", "meaning": "fluent and persuasive in speaking", "example": "His eloquent speech moved the crowd."}, {"word": "fragile", "meaning": "easily broken or damaged", "example": "Handle the fragile glass with care."}, {"word": "generous", "meaning": "willing to give more than expected", "example": "A generous donor funded the library."}, {"word": "hesitate", "meaning": "pause before doing something", "example": "Do not hesitate to ask for help."}, {"word": "immense", "meaning": "extremely large or great", "example": "The immense ocean stretched to the horizon."}, {"word": "jubilant", "meaning": "feeling great happiness", "example": "The jubilant fans celebrated the win."}, {"word": "keen", "meaning": "eager or enthusiastic", "example": "He is keen to learn programming."}, {"word": "lucid", "meaning": "clear and easy to understand", "example": "She gave a lucid explanation of the topic."}, {"word": "modest", "meaning": "not boastful; moderate in size", "example": "He lives in a modest house near the school."}, {"word": "novel", "meaning": "new or unusual in an interesting way", "example": "They tried a novel approach to the problem."}, {"word": "obscure", "meaning": "not well known or hard to understand", "example": "The poem uses obscure words."}, {"word": "precise", "meaning": "exact and accurate", "example": "Give a precise measurement in centimeters."}, {"word": "rapid", "meaning": "happening quickly", "example": "The river has a rapid current."}, {"word": "scarce", "meaning": "not enough; hard to find", "example": "Water is scarce in the desert."}, {"word": "vivid", "meaning": "producing strong, clear images", "example": "She has a vivid imagination."}, {"word": "wander", "meaning": "walk without a fixed destination", "example": "They wander through the old town."}, {"word": "yield", "meaning": "produce or give way", "example": "These fields yield a good harvest."}, {"word": "zealous", "meaning": "showing great energy for a cause", "example": "He is a zealous supporter of the team."}, {"word": "adapt", "meaning": "change to suit new conditions", "example": "Plants adapt to dry climates."}, {"word": "brief", "meaning": "short in duration", "example": "We had a brief meeting before class."}];
var KEY="tousi145";
function el(id){return document.getElementById(id)}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}}
var state=load();state.custom=state.custom||[];state.status=state.status||{};state.right=state.right||0;state.wrong=state.wrong||0;
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function allWords(){return BASE.concat(state.custom)}
function statusOf(w){return state.status[w.word.toLowerCase()]||"new"}
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
var filter="all";
function renderProgress(){
  var words=allWords(),known=words.filter(function(w){return statusOf(w)==="known"}).length;
  el("progText").textContent="Known: "+known+" of "+words.length+" words";
  el("progBar").style.width=(words.length?known/words.length*100:0)+"%";
  el("scoreLine").textContent="Quiz answers: "+state.right+" correct, "+state.wrong+" wrong"+(state.right+state.wrong?" ("+Math.round(state.right/(state.right+state.wrong)*100)+"% accuracy)":"");
}
function renderWords(){
  var q=el("search").value.trim().toLowerCase(),grid=el("wordGrid");grid.innerHTML="";
  allWords().filter(function(w){
    return (filter==="all"||statusOf(w)===filter)&&(w.word.toLowerCase().indexOf(q)>=0||w.meaning.toLowerCase().indexOf(q)>=0);
  }).forEach(function(w){
    var d=document.createElement("div");d.className="word";
    d.innerHTML="<h3>"+esc(w.word)+' <span class="tag '+statusOf(w)+'">'+statusOf(w)+"</span></h3><p><strong>"+esc(w.meaning)+"</strong></p><p>"+esc(w.example)+"</p>";
    var b=document.createElement("button");b.className="ghost";
    b.textContent=statusOf(w)==="known"?"Mark as learning":"Mark as known";
    b.onclick=function(){state.status[w.word.toLowerCase()]=statusOf(w)==="known"?"learning":"known";save();renderWords();renderProgress()};
    d.appendChild(b);grid.appendChild(d);
  });
  if(!grid.children.length)grid.innerHTML="<p>No words match.</p>";
}
function pickWord(){
  var words=allWords();
  var learning=words.filter(function(w){return statusOf(w)!=="known"});
  var pool=learning.length&&Math.random()<0.75?learning:words;
  return pool[Math.floor(Math.random()*pool.length)];
}
var mcCurrent=null;
function newMc(){
  mcCurrent=pickWord();el("mcWord").textContent=mcCurrent.word;
  el("mcExample").textContent="Example: "+mcCurrent.example.replace(new RegExp(mcCurrent.word,"i"),"_____");
  el("mcMsg").textContent="";
  var opts=[mcCurrent],words=allWords();
  while(opts.length<4){var x=words[Math.floor(Math.random()*words.length)];if(opts.indexOf(x)<0)opts.push(x)}
  opts.sort(function(){return Math.random()-0.5});
  var box=el("mcOpts");box.innerHTML="";
  opts.forEach(function(o){
    var b=document.createElement("button");b.textContent=o.meaning;
    b.onclick=function(){
      Array.prototype.forEach.call(box.children,function(x){x.disabled=true});
      if(o===mcCurrent){b.className="right";state.right++;state.status[mcCurrent.word.toLowerCase()]="known";el("mcMsg").textContent="Correct."}
      else{b.className="wrong";state.wrong++;state.status[mcCurrent.word.toLowerCase()]="learning";el("mcMsg").textContent="Not quite - it means: "+mcCurrent.meaning}
      save();renderProgress();renderWords();
    };
    box.appendChild(b);
  });
}
var typeCurrent=null;
function newType(){
  typeCurrent=pickWord();el("typeMeaning").textContent=typeCurrent.meaning;
  el("typeHint").textContent="Hint: starts with '"+typeCurrent.word[0]+"', "+typeCurrent.word.length+" letters. Example: "+typeCurrent.example.replace(new RegExp(typeCurrent.word,"i"),"_____");
  el("typeInput").value="";el("typeMsg").textContent="";el("typeInput").focus();
}
el("typeCheck").onclick=function(){
  var v=el("typeInput").value.trim().toLowerCase();
  if(!v){el("typeMsg").textContent="Type an answer first.";return}
  if(v===typeCurrent.word.toLowerCase()){state.right++;state.status[typeCurrent.word.toLowerCase()]="known";el("typeMsg").textContent="Correct - "+typeCurrent.word+"."}
  else{state.wrong++;state.status[typeCurrent.word.toLowerCase()]="learning";el("typeMsg").textContent="Wrong. The word is '"+typeCurrent.word+"'."}
  save();renderProgress();renderWords();
};
el("typeInput").addEventListener("keydown",function(e){if(e.key==="Enter")el("typeCheck").click()});
el("mcNext").onclick=newMc;el("typeNext").onclick=newType;
el("tabs").addEventListener("click",function(e){
  if(!e.target.dataset.v)return;
  Array.prototype.forEach.call(el("tabs").children,function(b){b.classList.toggle("on",b===e.target)});
  ["words","mc","type","add"].forEach(function(v){el("view-"+v).hidden=v!==e.target.dataset.v});
  if(e.target.dataset.v==="mc")newMc();
  if(e.target.dataset.v==="type")newType();
});
document.querySelectorAll("[data-filter]").forEach(function(b){b.onclick=function(){filter=b.dataset.filter;renderWords()}});
el("search").addEventListener("input",renderWords);
el("addBtn").onclick=function(){
  var w=el("newWord").value.trim(),m=el("newMeaning").value.trim(),ex=el("newExample").value.trim();
  if(!w||!m){el("addErr").textContent="Word and meaning are both required.";return}
  if(allWords().some(function(x){return x.word.toLowerCase()===w.toLowerCase()})){el("addErr").textContent="That word is already in the list.";return}
  state.custom.push({word:w,meaning:m,example:ex||"No example yet."});save();
  el("newWord").value=el("newMeaning").value=el("newExample").value="";el("addErr").textContent="";
  renderWords();renderProgress();alert("Added '"+w+"'.");
};
el("resetBtn").onclick=function(){if(confirm("Reset progress and remove your added words?")){localStorage.removeItem(KEY);state={custom:[],status:{},right:0,wrong:0};renderWords();renderProgress()}};
renderWords();renderProgress();

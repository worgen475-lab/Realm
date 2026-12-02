(() => {
  "use strict";
  const app = document.getElementById("app");
  const names = ["Azure Moonblade","Crimson Viper","Jade Phoenix","Shadow Lotus","Storm Sovereign","Celestial Fox","Obsidian Wolf","Silver Crane","Frostbound Sage","Ember Wraith","Golden Serpent","Void Wanderer","Lotus Reaper","Thunder Monk","Scarlet Tempest"];
  const factions = ["Immortal","Demonic"];
  const elements = ["Fire","Water","Wood"];
  const symbols = {Fire:"🔥",Water:"💧",Wood:"🌿"};
  const beats = {Fire:"Wood",Water:"Fire",Wood:"Water"};
  let state = {};
  function freshState(){return {screen:"setup",player:{level:"",power:0,faction:"Immortal"},opponent:null,match:1,turn:0,playerWins:0,oppWins:0,totalDefeats:0,history:[],last:"",selectedFaction:"Immortal"};}
  state = freshState();
  const fmt = n => Math.round(n).toLocaleString();
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  function makeOpponent(){
    const same = Math.random()<.5;
    const faction = same ? state.player.faction : (state.player.faction==="Immortal"?"Demonic":"Immortal");
    const pct = same ? .05 : .10;
    const min = state.player.power*(1-pct), max = state.player.power*(1+pct);
    const power = Math.round(min+Math.random()*(max-min));
    return {name:pick(names),faction,power};
  }
  function beginMatch(matchNo){
    state.match=matchNo;state.turn=0;state.playerWins=0;state.oppWins=0;state.opponent=makeOpponent();state.last="";
    state.screen="battle";render();
  }
  function start(){
    const level=document.getElementById("level").value.trim();
    const power=Number(document.getElementById("power").value);
    if(!level || !Number.isFinite(power) || power<=0){alert("Please enter your cultivation level and a valid power greater than zero.");return;}
    state.player={level,power,faction:state.selectedFaction};
    state.totalDefeats=0;state.history=[];
    beginMatch(1);
  }
  function outcome(playerEl,oppEl){
    let p=state.player.power, o=state.opponent.power;
    const playerAdv=beats[playerEl]===oppEl;
    const oppAdv=beats[oppEl]===playerEl;
    if(playerAdv){p*=1.10;o*=.90;}
    else if(oppAdv){p*=.90;o*=1.10;}
    if(state.player.faction===state.opponent.faction){if(playerAdv){p*=1.05;o*=.95;}else if(oppAdv){p*=.95;o*=1.05;}}
    else {if(playerAdv){p*=1.10;o*=.90;}else if(oppAdv){p*=.90;o*=1.10;}}
    if(Math.abs(p-o)<0.000001)return Math.random()<.5?"player":"opponent";
    return p>o?"player":"opponent";
  }
  function choose(el){
    if(state.screen!=="battle" || state.turn>=3)return;
    const enemy=pick(elements), winner=outcome(el,enemy);
    state.turn++;
    if(winner==="player")state.playerWins++;else state.oppWins++;
    state.last=`Turn ${state.turn}: You chose ${el} ${symbols[el]} · ${state.opponent.name} chose ${enemy} ${symbols[enemy]}. ${winner==="player"?"You won this turn!":"Opponent won this turn."}`;
    state.history.push(state.last);
    if(state.turn===3){
      const won=state.playerWins>=2;
      state.history.push(`Match ${state.match}: ${won?"VICTORY":"DEFEAT"} (${state.playerWins}–${state.oppWins})`);
      if(!won){state.screen="defeat";}
      else if(state.match===1){state.screen="between";}
      else {state.totalDefeats+=1;state.screen="streak";}
    }
    render();
  }
  function continueSecond(){beginMatch(2);}
  function retry(){state.history=[];state.totalDefeats=0;state.screen="setup";render();}
  function continueStreak(){state.totalDefeats+=2;beginMatch(1);}
  function factionCard(f){return `<button type="button" class="faction ${state.selectedFaction===f?"selected":""}" data-faction="${f}"><strong>${f==="Immortal"?"☯":"☠"} ${f}</strong><small>${f==="Immortal"?"Path of the righteous":"Path of the demonic"}</small></button>`;}
  function setupView(){return `<section class="panel"><h2>✦ Enter the Realm</h2><div class="grid"><div class="field"><label for="level">Cultivation Level</label><input id="level" placeholder="e.g. Nascent Soul" value="${escapeHtml(state.player.level||"")}"></div><div class="field"><label for="power">Base Combat Power</label><input id="power" type="number" min="1" placeholder="e.g. 125000" value="${state.player.power||""}"></div></div><h3 style="margin-top:22px">Choose Your Path</h3><div class="factions">${factionCard("Immortal")}${factionCard("Demonic")}</div><button class="btn" id="start">Find Opponent</button><p class="hint">Your level and power remain fixed during a battle. Each new opponent is randomly generated. Level does not affect combat calculations.</p></section>`;}
  function fighterCard(player){const f=player?state.player:state.opponent;return `<div class="fighter ${player?"":"opponent"}"><div class="tag">${player?"Your cultivation":"Random opponent"}</div><h3>${escapeHtml(player?"You":f.name)}</h3><div class="power">${fmt(f.power)}</div><p>${escapeHtml(f.level||f.faction)} · ${player?escapeHtml(f.faction):escapeHtml(f.faction)}</p></div>`;}
  function battleView(){return `<section class="panel"><div class="row"><span class="pill">Match ${state.match} of 2</span><span class="pill">Turn ${state.turn+1} of 3</span></div><div class="arena" style="margin-top:16px">${fighterCard(true)}${fighterCard(false)}</div><div class="scoreline"><span>YOUR WINS <strong>${state.playerWins}</strong></span><span>OPPONENT WINS <strong>${state.oppWins}</strong></span></div><div class="turns">${[0,1,2].map(i=>`<div class="dot ${i<state.turn?"done":""}"></div>`).join("")}</div><h3>Choose Your Element</h3><p class="hint">Fire defeats Wood · Water defeats Fire · Wood defeats Water. Opponent's element is randomized every turn.</p><div class="elements">${elements.map(e=>`<button class="element" data-element="${e}"><span>${symbols[e]}</span>${e}</button>`).join("")}</div><div class="status">${state.last||"Choose an element to begin this turn."}</div><div class="history">${state.history.slice(-4).map(escapeHtml).join("<br>")}</div></section>`;}
  function betweenView(){return `<section class="panel center"><span class="pill">Match 1 complete</span><div class="big">FIRST VICTORY</div><p>You defeated ${escapeHtml(state.opponent.name)}. Your next challenge will be a <b>different randomly generated opponent</b>.</p><div class="status">Your cultivation level, base power, and faction remain unchanged. The new opponent will have a new name, faction, and power.</div><button class="btn" id="next">Find Match 2 Opponent</button></section>`;}
  function defeatView(){return `<section class="panel center"><span class="pill">Battle ended</span><div class="big">DEFEAT</div><p>You were defeated in Match ${state.match}. Search again to face a newly generated opponent.</p><div class="status bad">Your current streak has ended. You can enter new player details before starting again.</div><button class="btn" id="retry">Find New Opponent</button></section>`;}
  function streakView(){return `<section class="panel center"><span class="pill">Two opponents defeated</span><div class="big">STREAK VICTORY</div><p>You have defeated two different opponents in this challenge.</p><div class="status good">Continue your streak against another pair of randomly generated opponents, or refresh all your details and start over.</div><div class="actions"><button class="btn" id="streak">Continue Streak</button><button class="btn secondary" id="refresh">Refresh All</button></div></section>`;}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function render(){app.innerHTML=state.screen==="setup"?setupView():state.screen==="battle"?battleView():state.screen==="between"?betweenView():state.screen==="defeat"?defeatView():streakView();}
  // One delegated listener on the stable app root. Re-rendering never loses click handlers.
  app.addEventListener("click",e=>{
    const faction=e.target.closest("[data-faction]");if(faction){state.selectedFaction=faction.dataset.faction;render();return;}
    const element=e.target.closest("[data-element]");if(element){choose(element.dataset.element);return;}
    if(e.target.closest("#start")){start();return;}
    if(e.target.closest("#next")){continueSecond();return;}
    if(e.target.closest("#retry")||e.target.closest("#refresh")){retry();return;}
    if(e.target.closest("#streak")){continueStreak();return;}
  });
  render();
})();
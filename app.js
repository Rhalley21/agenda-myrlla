(function(){
  "use strict";

  /* ================= Padrões (a Myrlla altera tudo isso no Painel) ================= */
  var STUDIO = "Myrlla Lara Beauty Studio", WHATS = "5589999270458";
  var DEFAULT_CFG = {
    hours: {"0":null, "1":[540,1080], "2":[540,1080], "3":[540,1080], "4":[540,1080], "5":[540,1080], "6":[540,780]},
    lunch: [720,780], step: 30, maxDays: 60, minAdvance: 30, maxPerPhone: 3, cancelHours: 0, special: {},
    studio: {whatsapp:"5589999270458", instagram:"myrllalarabs", address:"Valença do Piauí – PI · Unhas, maquiagem e sobrancelhas", message:""},
    services: [
      {id:"alg-acrigel", name:"Alongamento em Acrigel", cat:"Alongamentos", min:90, price:120, on:true},
      {id:"alg-fiber", name:"Alongamento em Fiber Tips", cat:"Alongamentos", min:120, price:130, on:true},
      {id:"alg-fibra", name:"Alongamento em fibra de vidro", cat:"Alongamentos", min:120, price:150, on:true},
      {id:"alg-gel", name:"Alongamento em gel", cat:"Alongamentos", min:90, price:100, on:true},
      {id:"alg-pes", name:"Alongamento nos pés", cat:"Alongamentos", min:120, price:120, on:true},
      {id:"alg-dedoes", name:"Alongamento dedões dos pés", cat:"Alongamentos", min:30, price:30, on:true},
      {id:"esm-maos", name:"Esmaltação em gel mãos", cat:"Esmaltação e gel", min:60, price:50, on:true},
      {id:"esm-pes", name:"Esmaltação em gel nos pés", cat:"Esmaltação e gel", min:60, price:50, on:true},
      {id:"banho-gel", name:"Banho em gel", cat:"Esmaltação e gel", min:70, price:80, on:true},
      {id:"blindagem", name:"Blindagem", cat:"Esmaltação e gel", min:60, price:70, on:true},
      {id:"manicure", name:"Manicure", cat:"Manicure e pedicure", min:40, price:25, on:true},
      {id:"pedicure", name:"Pedicure", cat:"Manicure e pedicure", min:40, price:25, on:true},
      {id:"man-alg", name:"Manutenção de alongamentos", cat:"Manutenção", min:80, price:90, on:true},
      {id:"man-postica", name:"Manutenção postiça em gel", cat:"Manutenção", min:60, price:40, on:true},
      {id:"remocao", name:"Remoção de procedimentos", cat:"Manutenção", min:30, price:30, on:true},
      {id:"post-gel", name:"Postiça em gel", cat:"Postiça e decoração", min:60, price:60, on:true},
      {id:"post-real", name:"Postiça realista", cat:"Postiça e decoração", min:60, price:40, on:true},
      {id:"unhas-3d", name:"Unhas em 3D", cat:"Postiça e decoração", min:20, price:15, on:true},
      {id:"unhas-enc", name:"Unhas encapsuladas", cat:"Postiça e decoração", min:20, price:10, on:true},
      {id:"mk-beauty", name:"Maquiagem Beauty", cat:"Maquiagem", min:60, price:60, on:true},
      {id:"mk-prof", name:"Maquiagem profissional", cat:"Maquiagem", min:90, price:100, on:true},
      {id:"mk-social", name:"Maquiagem social", cat:"Maquiagem", min:60, price:80, on:true},
      {id:"sobrancelha", name:"Design de sobrancelhas", cat:"Sobrancelhas", min:20, price:20, on:true}
    ]
  };
  var WEEK = ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];

  /* ================= Utilidades ================= */
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function pad(n){ return (n<10?"0":"")+n; }
  function ymd(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
  function parse(s){ var p = String(s).split("-"); return new Date(+p[0], +p[1]-1, +p[2]); }
  function hm(m){ m = Math.round(+m || 0); return pad(Math.floor(m/60))+":"+pad(m%60); }
  function toMin(s){ var p = String(s||"").split(":"); if (p.length < 2) return null; var v = (+p[0])*60 + (+p[1]); return isFinite(v) ? v : null; }
  function brl(v){ return (+v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); }
  function dur(m){ m = +m||0; var h = Math.floor(m/60), r = m%60; return (h?h+" h":"")+(h&&r?" ":"")+(r?r+" min":"") || "0 min"; }
  function longDate(s){ return parse(s).toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}); }
  function startOfToday(){ var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function phoneOf(c){ var d = String(c||"").replace(/\D/g,""); if (d.length < 10) return ""; if (d.length <= 11) d = "55"+d; return d; }
  function waLink(num, text){ return "https://wa.me/"+num+"?text="+encodeURIComponent(text); }
  function nowKey(){ var n = new Date(); return ymd(n)+hm(n.getHours()*60+n.getMinutes()); }
  function isPast(b){ return (b.date+hm((+b.start)+(+b.min))) < nowKey(); }
  function sortAsc(a,b){ return (a.date+hm(a.start)) < (b.date+hm(b.start)) ? -1 : 1; }

  /* ================= Estado ================= */
  // Completa configurações antigas com os campos novos (mesma regra que o servidor usa)
  function normCfg(c){
    c = clone(c);
    if (!c.hours) c.hours = clone(DEFAULT_CFG.hours);
    if (!c.breaks || typeof c.breaks !== "object" || Array.isArray(c.breaks)){
      c.breaks = {}; for (var k=0;k<7;k++) c.breaks[String(k)] = (c.lunch && c.lunch.length === 2) ? [c.lunch[0], c.lunch[1]] : null;
    }
    if (!c.special || typeof c.special !== "object" || Array.isArray(c.special)) c.special = {};
    if (!isFinite(parseInt(c.minAdvance))) c.minAdvance = 30;
    if (!isFinite(parseInt(c.maxPerPhone))) c.maxPerPhone = 3;
    if (!isFinite(parseInt(c.cancelHours))) c.cancelHours = 0;
    var so = c.studio || {}, sd = DEFAULT_CFG.studio;
    c.studio = {whatsapp: so.whatsapp || sd.whatsapp, instagram: so.instagram || sd.instagram, address: so.address || sd.address, message: so.message || ""};
    return c;
  }
  var cfg = normCfg(DEFAULT_CFG);
  var busyMap = {};         // data -> [{id,start,min,kind,label}] horários ocupados (sem dados pessoais)
  var mine = [];            // agendamentos feitos neste aparelho
  var adminRows = [];       // painel: todos os agendamentos e bloqueios
  var sb = null, session = null, isAdmin = false, dbState = "init";
  var TOK_KEY = "myrlla.tokens.v1";
  var today = startOfToday();
  var st = { view:"book", step:1, sel:[], cat:"Todos", month:new Date(today.getFullYear(), today.getMonth(), 1),
             date:null, time:null, name:"", contact:"", notes:"", errors:{}, done:null, busy:false,
             atab:"agenda", apast:false, draft:null, dirty:false, blk:null, lemail:"", lpass:"", lerr:"" };
  var app = document.getElementById("app"), layer = document.getElementById("layer");
  // admin.html é o painel da Myrlla; index.html é o site das clientes (o mesmo código, em modos diferentes)
  var ADMIN_MODE = document.documentElement.getAttribute("data-mode") === "admin";
  if (ADMIN_MODE){
    st.view = "admin";
    document.getElementById("foot-link").hidden = false;
    document.getElementById("tab-book").textContent = "Novo agendamento";
    document.getElementById("tab-admin").style.order = "-1";
    var tg = document.querySelector(".hero .tag"); if (tg) tg.textContent = "Painel do studio";
  } else if (location.hash === "#admin") location.replace("admin.html");
  function studioWa(){ var d = String(cfg.studio.whatsapp || "").replace(/\D/g,""); if (d.length >= 10 && d.length <= 11) d = "55"+d; return d.length >= 12 ? d : WHATS; }
  function igHandle(){ return String(cfg.studio.instagram || "").replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, "") || "myrllalarabs"; }
  function applyStudio(){
    document.getElementById("hero-wa").href = waLink(studioWa(), "Olá! Vim pelo site de agendamento do "+STUDIO+".");
    document.getElementById("hero-ig").href = "https://www.instagram.com/"+igHandle()+"/";
    document.getElementById("hero-ig-t").textContent = "@"+igHandle();
    document.getElementById("hero-loc").textContent = cfg.studio.address || DEFAULT_CFG.studio.address;
  }
  applyStudio();
  try{ var pf = JSON.parse(localStorage.getItem("myrlla.profile.v1") || "null"); if (pf){ st.name = pf.name || ""; st.contact = pf.contact || ""; } }catch(e){}

  function services(all){ return (cfg.services||[]).filter(function(s){ return all || s.on !== false; }); }
  function cats(list){ var c = []; list.forEach(function(s){ if (c.indexOf(s.cat) < 0) c.push(s.cat); }); return c; }
  function svc(id){ var l = cfg.services||[]; for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }
  function totals(ids){ var min=0, price=0, names=[]; ids.forEach(function(id){ var s = svc(id); if (s){ min += +s.min; price += +s.price; names.push(s.name); } }); return {min:min, price:price, names:names}; }
  function okRange(h){ return !!(h && h.length === 2 && h[1] > h[0]); }
  function isSpecial(d){ return !!(cfg.special && Object.prototype.hasOwnProperty.call(cfg.special, ymd(d))); }
  function hoursFor(d){ var h = isSpecial(d) ? cfg.special[ymd(d)] : (cfg.hours && cfg.hours[String(d.getDay())]); return okRange(h) ? h : null; }
  function breakFor(d){ if (isSpecial(d)) return null; var b = cfg.breaks ? cfg.breaks[String(d.getDay())] : cfg.lunch; return okRange(b) ? b : null; }
  function minutesUntil(dateStr, start){ var n = new Date(); return Math.round((parse(dateStr) - startOfToday()) / 60000) + (+start) - (n.getHours()*60 + n.getMinutes()); }
  function entries(dateStr){ return busyMap[dateStr] || []; }
  function overlaps(list, start, min, ignoreId){
    for (var i=0;i<list.length;i++){ var e = list[i]; if (e.id && e.id === ignoreId) continue; if (start < e.start + e.min && start + min > e.start) return true; }
    return false;
  }
  function slotsFor(dateStr, minutes){
    var d = parse(dateStr), h = hoursFor(d), out = [];
    if (!h || !minutes) return out;
    var taken = entries(dateStr), step = +cfg.step || 30, L = breakFor(d), adv = +cfg.minAdvance || 0;
    for (var t = h[0]; t + minutes <= h[1]; t += step){
      var e = t + minutes, ok = true;
      if (L && L.length === 2 && t < L[1] && e > L[0]) continue;   // pausa: nem aparece
      if (minutesUntil(dateStr, t) <= adv) continue;                 // já passou ou em cima da hora: nem aparece
      out.push({t:t, ok:!overlaps(taken, t, minutes)});              // reservado: aparece riscado
    }
    return out;
  }
  function hasFree(dateStr, minutes){ return slotsFor(dateStr, minutes).some(function(x){ return x.ok; }); }

  /* ======== Itens ======== */
  function rowToItem(r){
    return {id:r.id, date:r.day, start:+r.start_min, min:(+r.end_min)-(+r.start_min), names:Array.isArray(r.services)?r.services:[],
            price:+r.price||0, status:r.status, notes:r.notes||"", token:r.token||r.cancel_token, name:r.client_name||"",
            contact:r.client_phone||"", by:r.by_studio?"studio":"cliente", kind:r.kind||"appt", label:r.label||""};
  }
  function myItems(){ return mine; }
  function allItems(){ return adminRows.filter(function(b){ return b.kind !== "block"; }); }
  function liveStatus(b){
    if (b.status === "cancelado" || b.status === "concluido") return b.status;
    return isPast(b) ? "concluido" : "confirmado";
  }

  /* ================= Banco (Supabase) ================= */
  function tokens(){ try{ var t = JSON.parse(localStorage.getItem(TOK_KEY) || "[]"); return Array.isArray(t) ? t : []; }catch(e){ return []; } }
  function addToken(t){ var l = tokens().filter(function(x){ return x !== t; }); l.unshift(t); try{ localStorage.setItem(TOK_KEY, JSON.stringify(l.slice(0,50))); }catch(e){} }
  var ERR = {
    slot_taken:"Esse horário acabou de ser reservado por outra pessoa. Escolha outro.",
    closed:"O studio não abre nesse dia.", outside_hours:"Esse horário passa do expediente.", lunch:"Esse horário cai na pausa do almoço.",
    past:"Esse horário já passou ou está muito em cima da hora.", too_far:"Essa data ainda não está aberta para agendamento.", invalid_service:"Algum serviço mudou. Recarregue a página.",
    invalid_time:"Horário inválido. Escolha outro.", invalid_name:"Informe o nome completo.", invalid_phone:"Informe um WhatsApp com DDD.",
    not_configured:"A agenda ainda não foi configurada.",
    too_many:"Este WhatsApp já atingiu o limite de agendamentos marcados. Para marcar mais, fale com a Myrlla."
  };
  function errMsg(e){ var m = String((e && (e.message || e.details)) || ""); for (var k in ERR) if (m.indexOf(k) >= 0) return ERR[k]; if (e && e.code === "23P01") return "Já existe agendamento nesse período."; return "Não foi possível concluir. Verifique a internet e tente de novo."; }
  function retryable(e){ var m = String((e && e.message) || ""); return m.indexOf("slot_taken")>=0 || m.indexOf("past")>=0 || m.indexOf("lunch")>=0 || m.indexOf("outside_hours")>=0 || m.indexOf("invalid_time")>=0; }

  async function loadCfg(){
    var r = await sb.from("settings").select("data").eq("id", 1).maybeSingle();
    if (r.error) throw r.error;
    if (r.data && r.data.data && r.data.data.hours && Array.isArray(r.data.data.services)) cfg = normCfg(r.data.data);
    applyStudio();
    if (!st.dirty) st.draft = null;
  }
  async function loadBusy(){
    var to = new Date(today); to.setDate(to.getDate() + (+cfg.maxDays || 60) + 1);
    var r = await sb.rpc("public_busy", {p_from: ymd(today), p_to: ymd(to)});
    if (r.error) throw r.error;
    var m = {};
    (r.data || []).forEach(function(x){ (m[x.day] = m[x.day] || []).push({start:+x.start_min, min:(+x.end_min)-(+x.start_min)}); });
    busyMap = m;
  }
  async function loadMine(){
    var t = ADMIN_MODE ? [] : tokens(); if (!t.length){ mine = []; return; }
    var r = await sb.rpc("my_bookings", {p_tokens: t});
    if (r.error) throw r.error;
    mine = (r.data || []).map(rowToItem);
  }
  async function loadAdmin(){
    if (!isAdmin) { adminRows = []; return; }
    var from = new Date(today); from.setDate(from.getDate() - 90);
    var r = await sb.from("bookings").select("*").gte("day", ymd(from)).order("day").order("start_min").limit(2000);
    if (r.error) throw r.error;
    adminRows = (r.data || []).map(rowToItem);
    var m = {};
    adminRows.forEach(function(b){ if (b.status === "confirmado" && b.date >= ymd(today)) (m[b.date] = m[b.date] || []).push({id:b.id, start:b.start, min:b.min, kind:b.kind, label:b.label}); });
    busyMap = m;
  }
  function syncAfterLoad(){
    var t = startOfToday();
    if (t.getTime() !== today.getTime()){ today = t; if (st.date && parse(st.date) < today){ st.date = null; st.time = null; } }
    var before = st.sel.length;
    st.sel = st.sel.filter(function(id){ var x = svc(id); return x && x.on !== false; });
    if (st.sel.length !== before && !st.done && st.view === "book"){
      st.date = null; st.time = null; if (st.step > 1) st.step = 1;
      toast("A lista de serviços foi atualizada. Confira sua escolha.");
    }
    if (st.date && st.time !== null && !st.busy && !st.done){
      var ok = slotsFor(st.date, totals(st.sel).min).some(function(x){ return x.t === st.time && x.ok; });
      if (!ok){ st.time = null; if (st.step === 3) st.step = 2; toast("O horário que você escolheu acabou de ser reservado. Escolha outro."); }
    }
  }
  async function refresh(which){
    if (!sb) return;
    try{
      if (!which || which.cfg) await loadCfg();
      if (isAdmin) await loadAdmin(); else await loadBusy();
      if (!which || which.mine) await loadMine();
      dbState = "ok";
      syncAfterLoad();
    }catch(e){ if (dbState !== "ok") dbState = "error"; }
    softRender();
  }
  async function checkAdmin(){
    var s = await sb.auth.getSession(); session = s && s.data ? s.data.session : null;
    isAdmin = false;
    if (session){ var r = await sb.rpc("is_admin"); isAdmin = !r.error && r.data === true; }
  }

  /* ================= Telas ================= */
  function summary(){
    var T = totals(st.sel), rows = "";
    T.names.forEach(function(n){ rows += '<div class="sum-row"><span style="color:var(--ink)">'+esc(n)+'</span></div>'; });
    if (st.date) rows += '<div class="sum-row"><span>Data</span><b>'+esc(parse(st.date).toLocaleDateString("pt-BR",{weekday:"short",day:"numeric",month:"short"}))+'</b></div>';
    if (st.time !== null && T.min) rows += '<div class="sum-row"><span>Horário</span><b>'+hm(st.time)+' – '+hm(st.time+T.min)+'</b></div>';
    if (st.sel.length){ rows += '<div class="sum-row"><span>Duração</span><b>'+dur(T.min)+'</b></div><div class="sum-row total"><span>Total</span><b>'+brl(T.price)+'</b></div>'; }
    if (!rows) rows = '<p class="sum-empty" style="margin:0">Escolha um ou mais serviços para começar.</p>';
    return '<aside class="aside card" aria-label="Resumo"><h3>Resumo</h3>'+rows+'</aside>';
  }
  function stepper(){
    var names = ["Serviços","Data e horário","Seus dados"], h = "";
    for (var i=0;i<3;i++){ var n = i+1, cls = n===st.step ? "on" : (n<st.step ? "done" : ""); h += '<div class="step '+cls+'"><i>'+(n<st.step?"✓":n)+'</i>'+names[i]+'</div>'; }
    return '<div class="steps" aria-label="Etapas">'+h+'</div>';
  }
  function banner(){
    if (dbState === "loading" || dbState === "init") return '<div class="banner">Carregando a agenda…</div>';
    if (dbState === "off" || dbState === "error") return '<div class="banner">'+esc(blocked())+'</div>';
    if (isAdmin && st.view==="book") return '<div class="banner">Você está agendando como studio, para uma cliente.</div>';
    return '';
  }
  function blocked(){
    if (dbState === "off") return 'A agenda online ainda está sendo configurada. Enquanto isso, chame a Myrlla no WhatsApp.';
    if (dbState === "error") return 'Não foi possível carregar a agenda. Verifique sua internet e tente de novo.';
    return null;
  }
  function viewServices(){
    var list = services(false), T = totals(st.sel);
    var h = '<h1>Agende seu <em>momento</em></h1><p class="lead">'+(cfg.studio.message ? esc(cfg.studio.message) : 'Escolha um ou mais serviços, o melhor dia e confirme em poucos cliques.')+'</p>'+banner();
    h += '<div class="layout"><section class="card">'+stepper()+'<div class="chips" role="group" aria-label="Categorias">';
    ["Todos"].concat(cats(list)).forEach(function(c){ h += '<button class="chip" data-action="cat" data-cat="'+esc(c)+'" aria-pressed="'+(st.cat===c)+'">'+esc(c)+'</button>'; });
    h += '</div>';
    cats(list).filter(function(c){ return st.cat==="Todos" || st.cat===c; }).forEach(function(c){
      h += '<div class="cat-title">'+esc(c)+'</div><div class="svc-list">';
      list.filter(function(s){ return s.cat===c; }).forEach(function(s){
        var on = st.sel.indexOf(s.id) >= 0;
        h += '<button class="svc" data-action="toggle-service" data-id="'+esc(s.id)+'" aria-pressed="'+on+'"><span class="chk" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
          + '<span class="body"><div class="n">'+esc(s.name)+'</div><div class="d">'+dur(s.min)+'</div></span><span class="p">'+brl(s.price)+'</span></button>';
      });
      h += '</div>';
    });
    if (!list.length) h += '<p class="note">Nenhum serviço disponível no momento.</p>';
    h += '<div class="actions"><span class="pick-sum">'+(st.sel.length ? '<b>'+st.sel.length+(st.sel.length===1?' serviço':' serviços')+'</b> · '+dur(T.min)+' · <b>'+brl(T.price)+'</b>' : 'Nenhum serviço selecionado')
      + '</span><button class="btn primary" data-action="next" '+(st.sel.length?"":"disabled")+'>Continuar</button></div></section>'+summary()+'</div>';
    return h;
  }
  function calendar(minutes){
    var m = st.month, y = m.getFullYear(), mo = m.getMonth();
    var first = new Date(y, mo, 1), nd = new Date(y, mo+1, 0).getDate(), lead = first.getDay();
    var last = new Date(today); last.setDate(last.getDate() + (+cfg.maxDays || 60));
    var prevOk = (y > today.getFullYear()) || (y === today.getFullYear() && mo > today.getMonth());
    var nextOk = new Date(y, mo+1, 1) <= last;
    var h = '<div class="cal-head"><button class="icon-btn" data-action="month" data-d="-1" aria-label="Mês anterior" '+(prevOk?"":"disabled")+'>‹</button><b>'+esc(first.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}))+'</b><button class="icon-btn" data-action="month" data-d="1" aria-label="Próximo mês" '+(nextOk?"":"disabled")+'>›</button></div><div class="grid7">';
    ["D","S","T","Q","Q","S","S"].forEach(function(d){ h += '<div class="dow" aria-hidden="true">'+d+'</div>'; });
    for (var i=0;i<lead;i++) h += '<div></div>';
    for (var d=1; d<=nd; d++){
      var dt = new Date(y, mo, d), ds = ymd(dt);
      var off = dt < today || dt > last || !hoursFor(dt) || !hasFree(ds, minutes);
      h += '<button class="day'+(ds===ymd(today)?" today":"")+'" data-action="pick-date" data-date="'+ds+'" '+(off?"disabled ":"")+'aria-pressed="'+(st.date===ds)+'" aria-label="'+esc(longDate(ds))+'">'+d+'</button>';
    }
    return h + '</div>';
  }
  function viewDate(){
    var T = totals(st.sel);
    var h = '<h1>Quando fica <em>melhor?</em></h1><p class="lead">Seu atendimento dura <b>'+dur(T.min)+'</b>. Dias apagados estão fechados ou lotados.</p>'+banner();
    h += '<div class="layout"><section class="card">'+stepper()+calendar(T.min);
    if (st.date){
      var slots = slotsFor(st.date, T.min);
      h += '<div class="slots-title">'+esc(longDate(st.date))+'</div>';
      if (slots.some(function(x){ return x.ok; })){
        h += '<div class="slots">';
        slots.forEach(function(x){ h += '<button class="slot" data-action="pick-time" data-t="'+x.t+'" '+(x.ok?"":"disabled title=\"Já reservado\" ")+'aria-label="'+hm(x.t)+(x.ok?"":" já reservado")+'" aria-pressed="'+(st.time===x.t)+'">'+hm(x.t)+'</button>'; });
        h += '</div><p class="note" style="margin:10px 0 0">Horários riscados já foram reservados e não podem ser escolhidos.</p>';
      } else h += '<p class="note">Sem horários livres neste dia.</p>';
    } else h += '<p class="note" style="margin-top:18px">Selecione um dia para ver os horários.</p>';
    h += '<div class="actions"><button class="btn" data-action="back">Voltar</button><button class="btn primary" data-action="next" '+(st.date&&st.time!==null?"":"disabled")+'>Continuar</button></div>';
    return h + '</section>'+summary()+'</div>';
  }
  function viewForm(){
    var e = st.errors, lock = isAdmin ? null : blocked(), w = isAdmin ? " da cliente" : "";
    var h = '<h1>Quase <em>lá</em></h1><p class="lead">'+(isAdmin?'Preencha os dados da cliente.':'Confira seus dados e confirme. O horário fica reservado na hora.')+'</p>'+banner();
    h += '<div class="layout"><section class="card">'+stepper();
    if (lock) h += '<div class="banner" style="border-color:var(--danger);color:var(--danger)">'+esc(lock)+'</div>';
    h += '<form id="form" novalidate>'
      + '<div class="field"><label for="f-name">Nome completo'+w+'</label><input type="text" id="f-name" autocomplete="name" value="'+esc(st.name)+'">'+(e.name?'<div class="err">'+e.name+'</div>':'')+'</div>'
      + '<div class="field"><label for="f-contact">WhatsApp com DDD'+w+'</label><input type="tel" id="f-contact" autocomplete="tel" placeholder="(89) 9 9999-9999" value="'+esc(st.contact)+'">'+(e.contact?'<div class="err">'+e.contact+'</div>':'')+'</div>'
      + '<div class="field"><label for="f-notes">Observações <span class="note">(opcional)</span></label><textarea id="f-notes" placeholder="Ex.: cor desejada, formato da unha, alergias">'+esc(st.notes)+'</textarea></div>'
      + '<div class="actions"><button type="button" class="btn" data-action="back">Voltar</button><button type="submit" class="btn primary" '+(st.busy||lock?"disabled":"")+'>'+(st.busy?"Reservando…":"Confirmar agendamento")+'</button></div></form></section>'+summary()+'</div>';
    return h;
  }
  function viewDone(){
    var b = st.done;
    var h = '<section class="card done"><div class="ok"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>'
      + '<h2>Agendamento confirmado!</h2><p class="note" style="margin:0">'+(b.by==="studio"?'O horário já está reservado na agenda.':'Seu horário está reservado, '+esc(String(b.name).split(" ")[0])+'. Te esperamos!')+'</p>'
      + '<div class="box"><div class="sum-row"><span>Serviços</span><b>'+esc(b.names.join(", "))+'</b></div>'
      + '<div class="sum-row"><span>Data</span><b>'+esc(longDate(b.date))+'</b></div>'
      + '<div class="sum-row"><span>Horário</span><b>'+hm(b.start)+' – '+hm(b.start+b.min)+'</b></div>'
      + '<div class="sum-row total"><span>Total</span><b>'+brl(b.price)+'</b></div></div><div class="actions">'
      + (b.by==="studio" ? '<button class="btn" data-action="view" data-view="admin">Ver agenda</button>' : '<button class="btn" data-action="view" data-view="mine">Meus agendamentos</button>')
      + '<button class="btn primary" data-action="again">Novo agendamento</button></div></section>';
    return h;
  }
  function badge(s){
    if (s === "cancelado") return '<span class="badge" style="color:var(--danger)">Cancelado</span>';
    if (s === "concluido") return '<span class="badge">Concluído</span>';
    if (s === "bloqueio") return '<span class="badge">Bloqueado</span>';
    return '<span class="badge ok">Confirmado</span>';
  }
  function dateBox(date){ var d = parse(date); return '<div class="datebox"><b>'+d.getDate()+'</b><span>'+esc(d.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""))+'</span></div>'; }

  function canCancel(b){ var hrs = parseInt(cfg.cancelHours); if (hrs < 0) return false; return minutesUntil(b.date, b.start) >= Math.max(hrs*60, 1); }
  function viewMine(){
    var h = '<h1>Meus <em>agendamentos</em></h1><p class="lead">Os agendamentos feitos neste aparelho.</p>';
    var lock = blocked();
    if (lock && !mine.length) return h + '<div class="card empty">'+esc(lock)+'</div>';
    var list = myItems().sort(sortAsc);
    if (!list.length) return h + '<div class="card empty"><p style="margin:0 0 14px">Você ainda não tem agendamentos.</p><button class="btn primary" data-action="again">Agendar agora</button></div>';
    var up = list.filter(function(b){ return liveStatus(b) === "confirmado"; });
    var old = list.filter(function(b){ return liveStatus(b) !== "confirmado"; }).reverse();
    function card(b){
      var s = liveStatus(b);
      return '<article class="card appt"><div class="when">'+dateBox(b.date)+'<div style="min-width:0"><div class="t">'+esc((b.names||[]).join(" + "))+badge(s)+'</div>'
        + '<div class="s">'+esc(parse(b.date).toLocaleDateString("pt-BR",{weekday:"long"}))+' · '+hm(b.start)+' – '+hm(b.start+b.min)+' · '+brl(b.price)+'</div>'
        + (b.notes?'<div class="s">“'+esc(b.notes)+'”</div>':'')+'</div></div>'
        + (s!=="confirmado" ? '' : canCancel(b)
            ? '<div class="btns"><button class="btn small" data-action="ask-cancel" data-id="'+esc(b.id)+'" data-owner="me">Cancelar</button></div>'
            : '<div class="btns"><a class="btn small wa" target="_blank" rel="noopener" href="'+esc(waLink(studioWa(), "Olá, Myrlla! Preciso falar sobre meu horário de "+longDate(b.date)+" às "+hm(b.start)+"."))+'">Falar com a Myrlla</a></div>')+'</article>';
    }
    h += '<div class="sec-title" style="margin-top:0">Próximos ('+up.length+')</div>';
    h += up.length ? '<div class="list">'+up.map(card).join("")+'</div>' : '<p class="note">Nenhum agendamento futuro.</p>';
    if (old.length) h += '<div class="sec-title">Anteriores e cancelados</div><div class="list">'+old.map(card).join("")+'</div>';
    return h;
  }

  /* ---------- Painel da Myrlla ---------- */
  function viewLogin(){
    if (dbState === "off") return '<div class="card empty">A agenda online ainda não foi configurada (veja o arquivo LEIAME).</div>';
    return '<div class="login"><h1>Área da <em>Myrlla</em></h1><p class="lead">Entre para ver a agenda e mudar horários e serviços.</p><form id="login" class="card" novalidate>'
      + '<div class="field"><label for="l-email">E-mail</label><input type="text" id="l-email" autocomplete="username" inputmode="email" value="'+esc(st.lemail)+'"></div>'
      + '<div class="field"><label for="l-pass">Senha</label><input type="password" id="l-pass" autocomplete="current-password" value=""></div>'
      + (st.lerr?'<div class="err" style="margin-bottom:10px">'+esc(st.lerr)+'</div>':'')
      + '<button type="submit" class="btn primary" style="width:100%" '+(st.busy?"disabled":"")+'>'+(st.busy?"Entrando…":"Entrar")+'</button></form>'
      + (canInstall() ? '<p style="text-align:center;margin-top:16px"><button class="btn small" data-action="install">Instalar o painel no celular</button></p>' : '') + '</div>';
  }
  function installBtn(){ return canInstall() ? '<button class="btn small primary" data-action="install">Instalar no celular</button> ' : ''; }
  function viewAdmin(){
    var h = '<div class="admin-head"><div><h1>Painel da <em>Myrlla</em></h1><p class="lead" style="margin:0">Só você vê o painel e os dados das clientes.</p></div><span>'+installBtn()+'<button class="btn small" data-action="reload">Atualizar</button> <button class="btn small" data-action="logout">Sair</button></span></div>';
    h += '<div class="subtabs">'
      + '<button class="chip" data-action="atab" data-v="agenda" aria-pressed="'+(st.atab==="agenda")+'">Agenda</button>'
      + '<button class="chip" data-action="atab" data-v="servicos" aria-pressed="'+(st.atab==="servicos")+'">Serviços e durações</button>'
      + '<button class="chip" data-action="atab" data-v="config" aria-pressed="'+(st.atab==="config")+'">⚙ Configurações</button></div>';
    if (st.atab === "config") return h + adminSettings();
    if (st.atab === "servicos") return h + adminServices();
    return h + adminAgenda();
  }
  function adminAgenda(){
    var items = allItems(), tday = ymd(today), wk = new Date(today); wk.setDate(wk.getDate()+7); var wkS = ymd(wk);
    var up = items.filter(function(b){ return liveStatus(b) === "confirmado"; });
    var week = up.filter(function(b){ return b.date < wkS; });
    var h = '<div class="stats"><div class="stat"><span>Hoje</span><b>'+up.filter(function(b){ return b.date===tday; }).length+'</b></div>'
      + '<div class="stat"><span>Próximos 7 dias</span><b>'+week.length+'</b></div>'
      + '<div class="stat"><span>Previsto em 7 dias</span><b>'+brl(week.reduce(function(s,b){ return s+(+b.price||0); },0))+'</b></div></div>';
    h += '<div class="actions" style="margin:0 0 14px;justify-content:flex-start"><button class="btn primary small" data-action="again">+ Agendar para cliente</button><button class="btn small" data-action="blk-open">Bloquear folga</button></div><p class="note" style="margin:-4px 0 14px">Quando uma cliente agenda, o horário fica riscado na hora para as outras. Use “Bloquear folga” só para dias ou horários em que você não vai atender.</p>';
    if (st.blk) h += blockForm();
    h += '<div class="chips"><button class="chip" data-action="apast" data-v="0" aria-pressed="'+!st.apast+'">Próximos</button><button class="chip" data-action="apast" data-v="1" aria-pressed="'+st.apast+'">Histórico</button></div>';
    var rows = [];
    if (st.apast){
      items.filter(function(b){ return liveStatus(b) !== "confirmado"; }).forEach(function(b){ rows.push({type:"appt", b:b}); });
      rows.sort(function(a,c){ return -sortAsc(a.b, c.b); });
    } else {
      up.forEach(function(b){ rows.push({type:"appt", b:b}); });
      Object.keys(busyMap).forEach(function(ds){ if (ds >= tday) entries(ds).forEach(function(e){ if (e.kind === "block") rows.push({type:"block", b:{id:e.id, date:ds, start:e.start, min:e.min, label:e.label}}); }); });
      rows.sort(function(a,c){ return sortAsc(a.b, c.b); });
    }
    if (!rows.length) return h + '<div class="card empty">'+(st.apast?'Nada no histórico ainda.':'Nenhum agendamento futuro.')+'</div>';
    var last = "";
    rows.forEach(function(r){
      var b = r.b;
      if (b.date !== last){ h += '<div class="sec-title">'+esc(longDate(b.date))+'</div>'; last = b.date; }
      if (r.type === "block"){
        h += '<article class="card appt block" style="margin-bottom:10px"><div class="when">'+dateBox(b.date)+'<div><div class="t">'+hm(b.start)+' – '+hm(b.start+b.min)+badge("bloqueio")+'</div><div class="s">'+esc(b.label||"Horário bloqueado")+'</div></div></div>'
          + '<div class="btns"><button class="btn small" data-action="unblock" data-id="'+esc(b.id)+'" data-date="'+esc(b.date)+'">Liberar</button></div></article>';
        return;
      }
      var s = liveStatus(b), ph = phoneOf(b.contact), btns = '';
      if (ph) btns += '<a class="btn small wa" target="_blank" rel="noopener" href="'+esc(waLink(ph, "Olá, "+String(b.name).split(" ")[0]+"! Aqui é a Myrlla, do "+STUDIO+"."))+'">WhatsApp</a>';
      if (s === "confirmado") btns += '<button class="btn small" data-action="ask-cancel" data-id="'+esc(b.id)+'" data-owner="admin">Cancelar</button>';
      h += '<article class="card appt" style="margin-bottom:10px"><div class="when">'+dateBox(b.date)+'<div style="min-width:0"><div class="t">'+hm(b.start)+' – '+hm(b.start+b.min)+' · '+esc(b.name||"Cliente")+badge(s)+'</div>'
        + '<div class="s">'+esc((b.names||[]).join(" + "))+' · '+brl(b.price)+'</div>'
        + '<div class="s">'+esc(b.contact)+(b.notes?' · “'+esc(b.notes)+'”':'')+(b.by==="studio"?' · marcado pelo studio':'')+'</div></div></div><div class="btns">'+btns+'</div></article>';
    });
    return h;
  }
  function blockForm(){
    var b = st.blk;
    return '<div class="card" style="margin-bottom:16px"><div class="grid2">'
      + '<div><span class="mini">Dia</span><input type="date" id="b-date" min="'+ymd(today)+'" value="'+esc(b.date)+'"></div>'
      + '<div><span class="mini">Das</span><input type="time" id="b-from" value="'+esc(b.from)+'" '+(b.all?"disabled":"")+'></div>'
      + '<div><span class="mini">Até</span><input type="time" id="b-to" value="'+esc(b.to)+'" '+(b.all?"disabled":"")+'></div>'
      + '<div><span class="mini">Motivo (opcional)</span><input type="text" id="b-label" value="'+esc(b.label)+'" placeholder="Folga, curso…"></div></div>'
      + '<div class="actions" style="margin-top:14px"><label class="switch"><input type="checkbox" id="b-all" '+(b.all?"checked":"")+'> Dia inteiro</label><span><button class="btn small" data-action="blk-close">Fechar</button> <button class="btn small primary" data-action="blk-save" '+(st.busy?"disabled":"")+'>Bloquear</button></span></div></div>';
  }
  function draft(){ if (!st.draft) st.draft = normCfg(cfg); return st.draft; }
  function saveBar(){ return st.dirty ? '<div class="savebar"><span>Alterações não salvas</span><span><button class="btn small" data-action="cfg-discard">Descartar</button> <button class="btn small primary" data-action="cfg-save" '+(st.busy?"disabled":"")+'>'+(st.busy?"Salvando…":"Salvar")+'</button></span></div>' : ''; }
  function timeIn(attrs, v, dis){ return '<input type="time" '+attrs+' value="'+hm(v)+'" '+(dis?"disabled":"")+'>'; }
  function opt(v, cur, label){ return '<option value="'+v+'" '+(String(cur)===String(v)?"selected":"")+'>'+label+'</option>'; }
  function adminSettings(){
    var d = draft(), h = '';
    // 1. Horário de cada dia
    h += '<div class="card"><div class="cat-title" style="margin-top:0">Horário de cada dia</div><p class="note" style="margin:0 0 6px">Marque os dias em que atende, o horário de abrir e fechar e, se quiser, uma pausa (almoço) só naquele dia.</p>';
    for (var w=1; w<=7; w++){
      var k = String(w % 7), v = d.hours[k], open = okRange(v), br = d.breaks[k], hasBr = open && okRange(br);
      h += '<div class="cfg-day"><div class="cfg-row"><span class="wd">'+WEEK[+k]+'</span><label class="switch"><input type="checkbox" data-cfg="open" data-k="'+k+'" '+(open?"checked":"")+'> Aberto</label>'
        + '<div><span class="mini">Abre</span>'+timeIn('data-cfg="from" data-k="'+k+'"', open?v[0]:540, !open)+'</div>'
        + '<div><span class="mini">Fecha</span>'+timeIn('data-cfg="to" data-k="'+k+'"', open?v[1]:1080, !open)+'</div></div>'
        + (open ? '<div class="cfg-row sub"><span></span><label class="switch"><input type="checkbox" data-cfg="brk" data-k="'+k+'" '+(hasBr?"checked":"")+'> Pausa</label>'
          + '<div><span class="mini">Pausa das</span>'+timeIn('data-cfg="bfrom" data-k="'+k+'"', hasBr?br[0]:720, !hasBr)+'</div>'
          + '<div><span class="mini">Até</span>'+timeIn('data-cfg="bto" data-k="'+k+'"', hasBr?br[1]:780, !hasBr)+'</div></div>' : '')
        + '</div>';
    }
    h += '</div>';
    // 2. Datas especiais
    var keys = Object.keys(d.special).sort();
    h += '<div class="card" style="margin-top:16px"><div class="cat-title" style="margin-top:0">Datas especiais</div><p class="note" style="margin:0 0 6px">Feriados, viagens ou um dia com horário diferente do normal. Vale só para a data escolhida.</p>';
    if (!keys.length) h += '<p class="note" style="margin:8px 0">Nenhuma data especial.</p>';
    keys.forEach(function(key){
      var v = d.special[key], closed = !okRange(v);
      h += '<div class="cfg-row sp"><div><span class="mini">Data</span><input type="date" data-cfg="sp-date" data-k="'+esc(key)+'" value="'+esc(key)+'" min="'+ymd(today)+'"></div>'
        + '<div><span class="mini">Como fica</span><select data-cfg="sp-type" data-k="'+esc(key)+'">'+opt("closed", closed?"closed":"open", "Fechado")+opt("open", closed?"closed":"open", "Horário diferente")+'</select></div>'
        + (closed ? '<div></div><div></div>' : '<div><span class="mini">Abre</span>'+timeIn('data-cfg="sp-from" data-k="'+esc(key)+'"', v[0], false)+'</div><div><span class="mini">Fecha</span>'+timeIn('data-cfg="sp-to" data-k="'+esc(key)+'"', v[1], false)+'</div>')
        + '<button class="btn small" data-action="sp-del" data-k="'+esc(key)+'">Remover</button></div>';
    });
    h += '<div class="actions" style="justify-content:flex-start;margin-top:12px"><button class="btn small" data-action="sp-add">+ Adicionar data</button></div></div>';
    // 3. Regras
    h += '<div class="card" style="margin-top:16px"><div class="cat-title" style="margin-top:0">Regras de agendamento</div><div class="grid2">'
      + '<div><span class="mini">Intervalo entre horários</span><select data-cfg="step">'+[10,15,20,30,40,45,60].map(function(n){ return opt(n, d.step, n+" min"); }).join("")+'</select></div>'
      + '<div><span class="mini">Agenda aberta por</span><select data-cfg="maxDays">'+[7,14,21,30,45,60,90,120,180].map(function(n){ return opt(n, d.maxDays, n+" dias"); }).join("")+'</select></div>'
      + '<div><span class="mini">Antecedência mínima para agendar</span><select data-cfg="minAdvance">'+[[0,"Nenhuma"],[30,"30 min"],[60,"1 hora"],[120,"2 horas"],[180,"3 horas"],[360,"6 horas"],[720,"12 horas"],[1440,"1 dia"],[2880,"2 dias"]].map(function(o){ return opt(o[0], d.minAdvance, o[1]); }).join("")+'</select></div>'
      + '<div><span class="mini">Máx. de agendamentos por WhatsApp</span><select data-cfg="maxPerPhone">'+[[0,"Sem limite"],[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"],[10,"10"]].map(function(o){ return opt(o[0], d.maxPerPhone, o[1]); }).join("")+'</select></div>'
      + '<div><span class="mini">Cliente pode cancelar pelo site</span><select data-cfg="cancelHours">'+[[0,"Até a hora do horário"],[1,"Até 1 hora antes"],[2,"Até 2 horas antes"],[6,"Até 6 horas antes"],[12,"Até 12 horas antes"],[24,"Até 1 dia antes"],[48,"Até 2 dias antes"],[-1,"Não pode (só pelo WhatsApp)"]].map(function(o){ return opt(o[0], d.cancelHours, o[1]); }).join("")+'</select></div>'
      + '</div></div>';
    // 4. Dados do studio
    var so = d.studio;
    h += '<div class="card" style="margin-top:16px"><div class="cat-title" style="margin-top:0">Dados do studio</div><div class="grid2">'
      + '<div><span class="mini">WhatsApp (com DDD)</span><input type="tel" data-cfg="st-wa" value="'+esc(so.whatsapp)+'"></div>'
      + '<div><span class="mini">Instagram</span><input type="text" data-cfg="st-ig" value="@'+esc(String(so.instagram).replace(/^@/,""))+'"></div>'
      + '</div><div class="field" style="margin:12px 0 0"><span class="mini">Endereço / frase do topo</span><input type="text" data-cfg="st-addr" maxlength="120" value="'+esc(so.address)+'"></div>'
      + '<div class="field" style="margin:12px 0 0"><span class="mini">Recado para as clientes (aparece no início do agendamento)</span><textarea data-cfg="st-msg" maxlength="300" placeholder="Ex.: Chegue 10 minutos antes. Atendimento só com hora marcada.">'+esc(so.message)+'</textarea></div></div>';
    h += '<p class="note" style="margin:12px 2px 0">Mudanças valem para novos agendamentos. Os já marcados continuam como estão.</p><div class="savebar-slot"></div>'+saveBar();
    // 5. Conta
    h += '<div class="card" style="margin-top:16px"><div class="cat-title" style="margin-top:0">Senha do painel</div><div class="grid2">'
      + '<div><span class="mini">Nova senha</span><input type="password" id="pw1" autocomplete="new-password" value="'+esc(st.pw1||"")+'"></div>'
      + '<div><span class="mini">Repita a nova senha</span><input type="password" id="pw2" autocomplete="new-password" value="'+esc(st.pw2||"")+'"></div></div>'
      + '<div class="actions" style="justify-content:flex-start;margin-top:12px"><button class="btn small" data-action="pw-save" '+(st.busy?"disabled":"")+'>Trocar senha</button></div></div>';
    return h;
  }
  function adminServices(){
    var d = draft(), h = '<div class="card"><p class="note" style="margin:0 0 8px">Ajuste o nome, a categoria, a duração e o preço de cada serviço. Desmarque “Ativo” para esconder um serviço das clientes.</p>';
    d.services.forEach(function(s, i){
      h += '<div class="svc-edit'+(s.on===false?" off":"")+'">'
        + '<div class="nm"><span class="mini">Serviço</span><input type="text" data-svc="name" data-i="'+i+'" value="'+esc(s.name)+'"></div>'
        + '<div><span class="mini">Categoria</span><input type="text" data-svc="cat" data-i="'+i+'" value="'+esc(s.cat)+'" list="cat-list"></div>'
        + '<div><span class="mini">Minutos</span><input type="number" min="5" max="600" step="5" data-svc="min" data-i="'+i+'" value="'+(+s.min)+'"></div>'
        + '<div><span class="mini">Preço R$</span><input type="number" min="0" step="1" data-svc="price" data-i="'+i+'" value="'+(+s.price)+'"></div>'
        + '<label class="switch"><input type="checkbox" data-svc="on" data-i="'+i+'" '+(s.on!==false?"checked":"")+'> Ativo</label>'
        + '<button class="btn small" data-action="svc-del" data-i="'+i+'" aria-label="Excluir '+esc(s.name)+'">Excluir</button></div>';
    });
    h += '<datalist id="cat-list">'+cats(d.services).map(function(c){ return '<option value="'+esc(c)+'">'; }).join("")+'</datalist>';
    h += '<div class="actions" style="justify-content:flex-start"><button class="btn small" data-action="svc-add">+ Novo serviço</button></div></div>'+saveBar();
    return h;
  }

  /* ================= Render ================= */
  function counts(){
    document.getElementById("count").textContent = myItems().filter(function(b){ return liveStatus(b)==="confirmado"; }).length;
    document.getElementById("count-admin").textContent = allItems().filter(function(b){ return liveStatus(b)==="confirmado"; }).length;
    document.getElementById("tab-admin").hidden = !(ADMIN_MODE && isAdmin);
    document.getElementById("tab-mine").hidden = ADMIN_MODE;
    document.getElementById("tab-book").hidden = ADMIN_MODE && !isAdmin;
    document.querySelector(".navbar").style.display = (ADMIN_MODE && !isAdmin) ? "none" : "";
    ["book","mine","admin"].forEach(function(v){ document.getElementById("tab-"+v).setAttribute("aria-selected", st.view===v); });
  }
  function render(){
    counts();
    var html;
    if (ADMIN_MODE && !isAdmin) html = viewLogin();
    else if (st.view === "mine" && !ADMIN_MODE) html = viewMine();
    else if (st.view === "admin" && ADMIN_MODE) html = viewAdmin();
    else if (st.done) html = viewDone();
    else html = st.step===1 ? viewServices() : st.step===2 ? viewDate() : viewForm();
    app.innerHTML = html;
  }
  var pending = false;
  function typing(){ var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && app.contains(a); }
  function softRender(){ if (typing()){ pending = true; counts(); return; } pending = false; render(); }
  document.addEventListener("focusout", function(){ setTimeout(function(){ if (pending && !typing()) softRender(); }, 0); });

  /* ================= Ações ================= */
  function toast(msg){ var t = document.createElement("div"); t.className = "toast"; t.textContent = msg; t.setAttribute("role","status"); document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 2800); }
  function closeModal(){ layer.innerHTML = ""; }
  function findItem(owner, id){ var src = owner === "me" ? myItems() : allItems(); for (var i=0;i<src.length;i++) if (src[i].id === id) return src[i]; return null; }
  function askCancel(owner, id){
    var b = findItem(owner, id); if (!b) return;
    layer.innerHTML = '<div class="overlay" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h3 id="mt">Cancelar agendamento?</h3>'
      + '<p class="note" style="margin:0">'+esc((b.names||[]).join(" + "))+' em '+esc(longDate(b.date))+' às '+hm(b.start)+'. O horário volta a ficar livre para outras pessoas.</p>'
      + '<div class="actions"><button class="btn" data-action="close-modal">Manter</button><button class="btn danger" data-action="do-cancel" data-id="'+esc(b.id)+'" data-owner="'+esc(owner)+'">Cancelar agendamento</button></div></div></div>';
    var k = layer.querySelector(".btn"); if (k) k.focus();
  }
  async function doCancel(owner, id){
    var b = findItem(owner, id); closeModal(); if (!b) return;
    var r;
    if (owner === "me") r = await sb.rpc("cancel_booking", {p_token: b.token});
    else r = await sb.from("bookings").update({status:"cancelado"}).eq("id", id).select("id");
    if (r.error) toast(errMsg(r.error));
    else if (owner === "me" && r.data === false) toast("Este agendamento não pode mais ser cancelado por aqui. Fale com a Myrlla.");
    else if (owner !== "me" && !(r.data && r.data.length)) { await sessionLost(); return; }
    else toast("Agendamento cancelado");
    refresh({mine:true});
  }
  async function submit(){
    if (st.busy) return;
    var e = {};
    if (st.name.trim().length < 3) e.name = "Informe o nome completo.";
    var c = st.contact.trim();
    if (c.replace(/\D/g,"").length < 10) e.contact = "Informe um WhatsApp com DDD.";
    st.errors = e;
    if (Object.keys(e).length){ render(); var f = document.querySelector(e.name?"#f-name":"#f-contact"); if (f) f.focus(); return; }
    if (!sb) return;
    st.busy = true; render();
    var r = await sb.rpc("book", {p_day:st.date, p_start:st.time, p_services:st.sel.slice(), p_name:st.name.trim(), p_phone:c, p_notes:st.notes.trim()});
    st.busy = false;
    if (r.error){
      toast(errMsg(r.error));
      if (retryable(r.error)){ st.time = null; st.step = 2; await refresh({}); window.scrollTo(0,0); return; }
      render(); return;
    }
    var row = Array.isArray(r.data) ? r.data[0] : r.data;
    if (!isAdmin){
      addToken(row.token);
      try{ localStorage.setItem("myrlla.profile.v1", JSON.stringify({name:st.name.trim(), contact:c})); }catch(x){}
    }
    st.done = {id:row.id, date:st.date, start:st.time, min:(+row.end_min)-st.time, price:+row.price, names:row.names || [], name:st.name.trim(), by:isAdmin?"studio":"cliente"};
    render(); window.scrollTo(0,0);
    refresh({mine:true});
  }
  function reset(){
    st.view = "book"; st.step = 1; st.sel = []; st.cat = "Todos"; st.date = null; st.time = null; st.notes = ""; st.errors = {}; st.done = null; st.busy = false;
    if (isAdmin){ st.name = ""; st.contact = ""; }
    else { try{ var pf = JSON.parse(localStorage.getItem("myrlla.profile.v1") || "null"); if (pf){ st.name = pf.name || ""; st.contact = pf.contact || ""; } }catch(e){} }
    st.month = new Date(today.getFullYear(), today.getMonth(), 1);
  }
  function prefill(){}

  async function saveCfg(){
    var d = st.draft; if (!d) return;
    for (var k in d.hours){
      var v = d.hours[k], br = d.breaks[k];
      if (v && !(v[1] > v[0])){ toast(WEEK[+k]+": o horário de fechar precisa ser depois do de abrir."); return; }
      if (!v) d.breaks[k] = null;
      else if (br){
        if (!(br[1] > br[0])){ toast(WEEK[+k]+": a pausa precisa terminar depois de começar."); return; }
        if (br[0] < v[0] || br[1] > v[1]){ toast(WEEK[+k]+": a pausa precisa ficar dentro do horário de atendimento."); return; }
      }
    }
    var tk = ymd(today), sp = {};
    for (var key in d.special){
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)){ toast("Há uma data especial sem data."); return; }
      var x = d.special[key];
      if (x && !(x[1] > x[0])){ toast(longDate(key)+": o horário de fechar precisa ser depois do de abrir."); return; }
      if (key >= tk) sp[key] = x ? [x[0], x[1]] : null;   // datas que já passaram são descartadas
    }
    d.special = sp;
    var wa = String(d.studio.whatsapp||"").replace(/\D/g,""); if (wa.length >= 10 && wa.length <= 11) wa = "55"+wa;
    if (wa.length < 12 || wa.length > 13){ toast("Confira o WhatsApp do studio (com DDD)."); return; }
    d.studio.whatsapp = wa;
    d.studio.instagram = String(d.studio.instagram||"").replace(/^@/,"").replace(/[^A-Za-z0-9._]/g,"");
    d.studio.address = String(d.studio.address||"").trim().slice(0,120);
    d.studio.message = String(d.studio.message||"").trim().slice(0,300);
    ["step","maxDays","minAdvance","maxPerPhone","cancelHours"].forEach(function(f){ d[f] = parseInt(d[f]); });

    for (var i=0;i<d.services.length;i++){ var s = d.services[i]; if (!String(s.name).trim()){ toast("Há um serviço sem nome."); return; } if (!(+s.min >= 5)){ toast(s.name+": duração mínima de 5 min."); return; } }
    d.services.forEach(function(s){ s.name = String(s.name).trim(); s.cat = String(s.cat||"Outros").trim() || "Outros"; s.min = Math.round(+s.min); s.price = +s.price || 0; s.on = s.on !== false; });
    d.maxDays = Math.max(7, Math.min(180, Math.round(+d.maxDays || 60)));
    st.busy = true; render();
    var r = await sb.from("settings").update({data:clone(d), updated_at:new Date().toISOString()}).eq("id", 1).select("id");
    st.busy = false;
    if (!r.error && !(r.data && r.data.length)) { st.busy = false; await sessionLost(); return; }
    if (r.error) toast("Não foi possível salvar. Tente de novo.");
    else { cfg = normCfg(d); applyStudio(); st.draft = null; st.dirty = false; toast("Configurações salvas"); }
    render();
  }
  async function savePassword(){
    var a = st.pw1 || "", b = st.pw2 || "";
    if (a.length < 8){ toast("A senha precisa ter pelo menos 8 caracteres."); return; }
    if (a !== b){ toast("As duas senhas não são iguais."); return; }
    st.busy = true; render();
    var r = await sb.auth.updateUser({password: a});
    st.busy = false; st.pw1 = ""; st.pw2 = "";
    if (r.error) toast(/session|jwt|auth/i.test(r.error.message||"") ? "Sua sessão expirou. Entre de novo." : "Não foi possível trocar a senha. Tente outra.");
    else toast("Senha trocada");
    render();
  }
  async function saveBlock(){
    var b = st.blk; if (!b || !b.date){ toast("Escolha o dia."); return; }
    var dt = parse(b.date), h = hoursFor(dt), from, to;
    if (b.all){ from = h ? h[0] : 0; to = h ? h[1] : 24*60; }
    else { from = toMin(b.from); to = toMin(b.to); }
    if (from == null || to == null || to <= from){ toast("Confira o horário do bloqueio."); return; }
    st.busy = true; render();
    var r = await sb.from("bookings").insert({day:b.date, start_min:from, end_min:to, kind:"block", label:String(b.label||"").slice(0,60), by_studio:true}).select("id");
    st.busy = false;
    if (!r.error && !(r.data && r.data.length)) { await sessionLost(); return; }
    if (r.error && r.error.code === "42501") { await sessionLost(); return; }
    if (r.error) toast(r.error.code === "23P01" ? "Já existe agendamento nesse período. Cancele-o antes de bloquear." : errMsg(r.error));
    else { st.blk = null; toast("Horário bloqueado"); }
    refresh({});
  }
  async function unblock(id){
    var r = await sb.from("bookings").delete().eq("id", id).eq("kind", "block").select("id");
    if (!r.error && !(r.data && r.data.length)) { await sessionLost(); return; }
    toast(r.error ? "Não foi possível liberar." : "Horário liberado"); refresh({});
  }
  async function login(){
    if (!sb) return;
    st.lerr = ""; st.busy = true; render();
    var r = await sb.auth.signInWithPassword({email:st.lemail.trim(), password:st.lpass});
    st.busy = false; st.lpass = "";
    if (r.error){ st.lerr = "E-mail ou senha incorretos."; render(); return; }
    await checkAdmin();
    if (!isAdmin){ st.lerr = "Esta conta não é administradora."; await sb.auth.signOut(); render(); return; }
    reset(); st.view = "admin"; await refresh({}); render();
  }
  async function sessionLost(){
    await checkAdmin().catch(function(){});
    if (!isAdmin){ toast("Sua sessão expirou. Entre de novo."); st.view = "admin"; adminRows = []; }
    else toast("Não foi possível concluir. Tente de novo.");
    refresh({});
  }
  /* ---------- App no celular (só o painel) ---------- */
  var installEvt = null;
  function standalone(){ return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function canInstall(){ return ADMIN_MODE && !standalone() && (installEvt || isIOS() || /android/i.test(navigator.userAgent)); }
  function installHelp(){
    var ios = isIOS();
    layer.innerHTML = '<div class="overlay" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="it"><h3 id="it">Instalar o painel</h3>'
      + (ios
        ? '<ol class="note" style="padding-left:18px;margin:0"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li></ol>'
        : '<ol class="note" style="padding-left:18px;margin:0"><li>Abra este endereço no <b>Chrome</b>.</li><li>Toque nos <b>três pontinhos</b> no canto de cima.</li><li>Escolha <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).</li></ol>')
      + '<div class="actions"><button class="btn primary" data-action="close-modal">Entendi</button></div></div></div>';
  }
  async function install(){
    if (installEvt){ var ev = installEvt; installEvt = null; ev.prompt(); try{ await ev.userChoice; }catch(e){} render(); return; }
    installHelp();
  }
  if (ADMIN_MODE){
    window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); installEvt = e; softRender(); });
    window.addEventListener("appinstalled", function(){ installEvt = null; toast("Painel instalado no celular"); softRender(); });
    if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw-admin.js", {scope:"./admin.html"}).catch(function(){});
  }
  async function logout(){ await sb.auth.signOut(); isAdmin = false; session = null; adminRows = []; reset(); st.view = "admin"; render(); }

  document.addEventListener("click", function(ev){
    var el = ev.target.closest("[data-action]"); if (!el) return;
    var a = el.getAttribute("data-action");
    if (a === "close-modal"){ if (ev.target !== el) return; closeModal(); return; }
    if (el.tagName === "A" && el.getAttribute("href") === "#admin") ev.preventDefault();
    switch(a){
      case "view": st.view = el.getAttribute("data-view"); if (st.view==="book" && st.done) reset(); render(); window.scrollTo(0,0); if (st.view !== "admin") refresh({mine: st.view === "mine"}); break;
      case "cat": st.cat = el.getAttribute("data-cat"); render(); break;
      case "toggle-service": var id = el.getAttribute("data-id"), i = st.sel.indexOf(id); if (i >= 0) st.sel.splice(i,1); else st.sel.push(id); st.date = null; st.time = null; render(); break;
      case "pick-date": st.date = el.getAttribute("data-date"); st.time = null; render(); break;
      case "pick-time": st.time = +el.getAttribute("data-t"); render(); break;
      case "month": st.month = new Date(st.month.getFullYear(), st.month.getMonth() + (+el.getAttribute("data-d")), 1); render(); break;
      case "next": st.step = Math.min(3, st.step+1); render(); window.scrollTo(0,0); if (st.step === 2) refresh({cfg:true}); break;
      case "back": st.step = Math.max(1, st.step-1); render(); window.scrollTo(0,0); break;
      case "again": reset(); render(); window.scrollTo(0,0); break;
      case "ask-cancel": askCancel(el.getAttribute("data-owner"), el.getAttribute("data-id")); break;
      case "do-cancel": doCancel(el.getAttribute("data-owner"), el.getAttribute("data-id")); break;
      case "atab": if (st.dirty && !confirm("Você tem alterações não salvas. Sair mesmo assim?")) break; if (st.dirty){ st.draft = null; st.dirty = false; } st.atab = el.getAttribute("data-v"); render(); break;
      case "apast": st.apast = el.getAttribute("data-v") === "1"; render(); break;
      case "blk-open": st.blk = {date:ymd(today), from:"09:00", to:"12:00", all:false, label:""}; render(); break;
      case "blk-close": st.blk = null; render(); break;
      case "blk-save": saveBlock(); break;
      case "unblock": unblock(el.getAttribute("data-id")); break;
      case "cfg-save": saveCfg(); break;
      case "cfg-discard": st.draft = null; st.dirty = false; render(); break;
      case "svc-add": draft().services.push({id:"s-"+uid(), name:"Novo serviço", cat:"Outros", min:60, price:0, on:true}); st.dirty = true; render(); var ins = app.querySelectorAll('[data-svc="name"]'); if (ins.length){ ins[ins.length-1].focus(); ins[ins.length-1].select(); } break;
      case "svc-del": draft().services.splice(+el.getAttribute("data-i"), 1); st.dirty = true; render(); break;
      case "logout": logout(); break;
      case "install": install(); break;
      case "pw-save": savePassword(); break;
      case "sp-add": (function(){ var d = draft(), dt = new Date(today); dt.setDate(dt.getDate()+1); while (Object.prototype.hasOwnProperty.call(d.special, ymd(dt))) dt.setDate(dt.getDate()+1); d.special[ymd(dt)] = null; st.dirty = true; render(); })(); break;
      case "sp-del": delete draft().special[el.getAttribute("data-k")]; st.dirty = true; render(); break;
      case "reload": refresh({}); break;
    }
  });
  function onField(ev){
    var t = ev.target, id = t.id;
    if (id==="f-name") st.name = t.value; else if (id==="f-contact") st.contact = t.value; else if (id==="f-notes") st.notes = t.value;
    else if (id==="l-email") st.lemail = t.value; else if (id==="l-pass") st.lpass = t.value;
    else if (st.blk && /^b-/.test(id)){
      if (id==="b-date") st.blk.date = t.value; else if (id==="b-from") st.blk.from = t.value; else if (id==="b-to") st.blk.to = t.value; else if (id==="b-label") st.blk.label = t.value;
      else if (id==="b-all"){ st.blk.all = t.checked; render(); }
    }
    if (id==="pw1") st.pw1 = t.value; else if (id==="pw2") st.pw2 = t.value;
    var f = t.getAttribute && t.getAttribute("data-cfg");
    if (f){
      var d = draft(), k = t.getAttribute("data-k"), re = false, m = toMin(t.value);
      if (f === "open"){ d.hours[k] = t.checked ? [540,1080] : null; if (!t.checked) d.breaks[k] = null; re = true; }
      else if ((f === "from" || f === "to") && m != null && d.hours[k]) d.hours[k][f==="from"?0:1] = m;
      else if (f === "brk"){ d.breaks[k] = t.checked ? [720,780] : null; re = true; }
      else if ((f === "bfrom" || f === "bto") && m != null && d.breaks[k]) d.breaks[k][f==="bfrom"?0:1] = m;
      else if (f === "sp-date"){ if (ev.type === "change" && t.value && t.value !== k && !Object.prototype.hasOwnProperty.call(d.special, t.value)){ d.special[t.value] = d.special[k]; delete d.special[k]; re = true; } }
      else if (f === "sp-type"){ d.special[k] = t.value === "open" ? [540,1080] : null; re = true; }
      else if ((f === "sp-from" || f === "sp-to") && m != null && d.special[k]) d.special[k][f==="sp-from"?0:1] = m;
      else if (f === "step" || f === "maxDays" || f === "minAdvance" || f === "maxPerPhone" || f === "cancelHours") d[f] = parseInt(t.value);
      else if (f === "st-wa") d.studio.whatsapp = t.value; else if (f === "st-ig") d.studio.instagram = t.value;
      else if (f === "st-addr") d.studio.address = t.value; else if (f === "st-msg") d.studio.message = t.value;
      var was = st.dirty; st.dirty = true;
      if (re) render();
      else if (!was && !app.querySelector(".savebar")){ var slot = app.querySelector(".savebar-slot"); if (slot) slot.insertAdjacentHTML("afterend", saveBar()); else app.insertAdjacentHTML("beforeend", saveBar()); }
    }
    var sv = t.getAttribute && t.getAttribute("data-svc");
    if (sv){
      var s = draft().services[+t.getAttribute("data-i")]; if (!s) return;
      if (sv === "on"){ s.on = t.checked; t.closest(".svc-edit").classList.toggle("off", !t.checked); }
      else if (sv === "min" || sv === "price") s[sv] = t.value === "" ? 0 : +t.value;
      else s[sv] = t.value;
      if (!st.dirty){ st.dirty = true; app.insertAdjacentHTML("beforeend", saveBar()); }
    }
  }
  document.addEventListener("input", onField);
  document.addEventListener("change", function(ev){ if (ev.target.type === "checkbox" || ev.target.type === "date" || ev.target.tagName === "SELECT") onField(ev); });
  document.addEventListener("submit", function(ev){ ev.preventDefault(); if (ev.target.id === "login") login(); else submit(); });
  document.addEventListener("keydown", function(ev){ if (ev.key==="Escape") closeModal(); });

  render();

  /* ================= Conexão ================= */
  (async function(){
    var C = window.MYRLLA_CONFIG || {};
    if (!window.supabase || !C.SUPABASE_URL || /COLE_AQUI/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY)){ dbState = "off"; render(); return; }
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    if (ADMIN_MODE){ try{ await checkAdmin(); }catch(e){} }
    dbState = "loading"; softRender();
    await refresh({cfg:true, mine:true});
    setInterval(function(){ if (!document.hidden) refresh({cfg: !st.dirty, mine: st.view === "mine"}); }, 30000);
    document.addEventListener("visibilitychange", function(){ if (!document.hidden) refresh({cfg: !st.dirty, mine:true}); });
  })();
})();

// ALTA_CLIENTE · alta de clientes nuevos desde la app (v40, Albert 30/11/2026)
// El agente pide el alta -> Albert/Aracely la revisan (Aprobar/Rechazar, pueden editar) -> el PC la crea en FactuSOL y ContaSOL.
// Todo lo del alta vive en este archivo. index.html sólo tiene unas pocas líneas marcadas con «ALTA_CLIENTE»
// (cargar este archivo, la pestaña, el contador, el botón en la búsqueda de clientes y window.CARLETT_ALTA(...)).
(function(){
"use strict";
// ---------- 1) Estilos, icono, sección y botón (se inyectan aquí para no tocar index.html) ----------
var css=document.createElement("style");css.textContent=
 ".b-aprobada{background:var(--info-soft);color:var(--info)}.b-rechazada{background:var(--danger-soft);color:var(--danger)}.b-creada{background:var(--ok-soft);color:var(--ok)}"+
 ".al-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:12px}.al-grid .full{grid-column:1/-1}"+
 ".al-err{color:var(--danger);font-size:12px;font-weight:500}"+
 "label.f.bad input,label.f.bad select,label.f.bad textarea{border-color:var(--danger);box-shadow:0 0 0 1px var(--danger)}"+
 ".al-dup{margin:12px 0}.al-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}";
document.head.appendChild(css);
var sym=document.querySelector("svg symbol#i-home");
if(sym){var ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"symbol");s.setAttribute("id","i-user");s.setAttribute("viewBox","0 0 24 24");
  [["circle",{cx:10,cy:8,r:4}],["path",{d:"M3 20a7 7 0 0 1 14 0"}],["path",{d:"M19 8v6M16 11h6"}]].forEach(function(x){var e=document.createElementNS(ns,x[0]);Object.keys(x[1]).forEach(function(k){e.setAttribute(k,x[1][k])});s.appendChild(e)});
  sym.parentNode.insertBefore(s,sym)}
var sec=document.createElement("section");sec.id="pAltas";sec.hidden=true;sec.innerHTML=
 '<div class="al-head"><div><h1 id="alTit">Clientes nuevos</h1><p class="sub" id="alSub"></p></div><button type="button" class="btn primary" id="btnAltaNueva"><svg class="i"><use href="#i-plus"/></svg>Dar de alta cliente</button></div>'+
 '<div class="filters" id="alFilt" hidden><div class="seg" id="segAltas"><button aria-pressed="true" data-e="pendiente">Pendientes</button><button aria-pressed="false" data-e="curso">Aprobadas / en curso</button><button aria-pressed="false" data-e="todos">Todas</button></div></div>'+
 '<div class="list" id="listaAltas"></div>';
var pv=document.getElementById("pValidar");if(pv)pv.after(sec);
var cr=document.getElementById("cliRes");if(cr){var b0=document.createElement("button");b0.type="button";b0.className="btn sm line";b0.id="btnAltaCli";b0.style.marginTop="10px";b0.textContent="+ Dar de alta un cliente nuevo";cr.after(b0)}

// ---------- 2) Lógica (la app la arranca con window.CARLETT_ALTA(contexto)) ----------
window.CARLETT_ALTA=function(C){
var $=C.$,el=C.el,toast=C.toast,fail=C.fail,fdate=C.fdate,initials=C.initials,sheet=C.sheet,closeSheet=C.closeSheet,prompt2=C.prompt2;
function S(){return C.st()}   // estado vivo de la app: me, uid, isOficina, isValidador, view, PERF, CLI
var api=C.api,A=null;
if(api.sb){var sb=api.sb;var chk=function(r){if(r.error)throw r.error;return r.data};
  A={formasPago:function(){return sb.from("forma_pago").select("codigo,descripcion,tipo").eq("activo",true).then(chk)},
     altas:function(){return sb.from("alta_cliente").select("*").order("creado",{ascending:false}).limit(300).then(chk)},
     crearAlta:function(o){return sb.from("alta_cliente").insert(o).select("*").single().then(chk)},
     revisarAlta:function(id,o){return sb.from("alta_cliente").update(o).eq("id",id).select("*").then(chk).then(function(d){if(!d||!d.length)throw {message:"no se ha guardado (sin permiso o ya se está creando en FactuSOL)"};return d[0]})},
     nifExiste:function(n){return sb.rpc("nif_cliente_existe",{p_nif:n}).then(chk)}}}
else if(api.altas)A=api;   // modo demo (demo.js)
var FPA=[],ALT=[],AL_OK=false,AL_ERR="",fAl="pendiente";
var ESTADO_AL={pendiente:"Pendiente de revisar",aprobada:"Aprobada",rechazada:"Rechazada",en_proceso:"Creándose en FactuSOL",creada:"Creada",error:"Revisar en oficina"};
function badgeAl(e){return el("span","badge b-"+e,ESTADO_AL[e]||e)}
var PAISES=[["724","España"],["620","Portugal"],["250","Francia"],["380","Italia"],["276","Alemania"],["826","Reino Unido"],["756","Suiza"],["040","Austria"],["056","Bélgica"],["528","Países Bajos"],["442","Luxemburgo"],["372","Irlanda"],["208","Dinamarca"],["752","Suecia"],["578","Noruega"],["246","Finlandia"],["616","Polonia"],["203","Chequia"],["348","Hungría"],["300","Grecia"],["020","Andorra"]];
var TIPOS_AL=[[1,"Ortopedia / farmacia"],[2,"Ferretería / menaje"],[3,"Grandes superficies"],[4,"Electrodomésticos"],[5,"Otros"]];   // F_ACT de FactuSOL (6 ecommerce, 7 Amazon y 8 B2C no son de agentes)
var PROV_CP={"01":"ALAVA","02":"ALBACETE","03":"ALICANTE","04":"ALMERIA","05":"AVILA","06":"BADAJOZ","07":"BALEARES","08":"BARCELONA","09":"BURGOS","10":"CACERES","11":"CADIZ","12":"CASTELLON","13":"CIUDAD REAL","14":"CORDOBA","15":"A CORUÑA","16":"CUENCA","17":"GIRONA","18":"GRANADA","19":"GUADALAJARA","20":"GUIPUZCOA","21":"HUELVA","22":"HUESCA","23":"JAEN","24":"LEON","25":"LLEIDA","26":"LA RIOJA","27":"LUGO","28":"MADRID","29":"MALAGA","30":"MURCIA","31":"NAVARRA","32":"OURENSE","33":"ASTURIAS","34":"PALENCIA","35":"LAS PALMAS","36":"PONTEVEDRA","37":"SALAMANCA","38":"SANTA CRUZ DE TENERIFE","39":"CANTABRIA","40":"SEGOVIA","41":"SEVILLA","42":"SORIA","43":"TARRAGONA","44":"TERUEL","45":"TOLEDO","46":"VALENCIA","47":"VALLADOLID","48":"VIZCAYA","49":"ZAMORA","50":"ZARAGOZA","51":"CEUTA","52":"MELILLA"};
var FPA_TOP=["1","4","27","19","22","0","01","26","5"];   // las más usadas en FactuSOL, primero
function soloAZ(v){return String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}
function nifOk(v){v=soloAZ(v);var L="TRWAGMYFPDXBNJZSQVHLCKE";
  if(/^\d{8}[A-Z]$/.test(v))return L[+v.slice(0,8)%23]===v[8];
  if(/^[XYZ]\d{7}[A-Z]$/.test(v))return L[+("XYZ".indexOf(v[0])+v.slice(1,8))%23]===v[8];
  if(/^[KLM]\d{7}[A-Z]$/.test(v))return L[+v.slice(1,8)%23]===v[8];
  if(/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(v)){var s=0;for(var i=0;i<7;i++){var x=+v[1+i];if(i%2===0){x*=2;x=Math.floor(x/10)+x%10}s+=x}var c=(10-s%10)%10,k=v[8];
    if(/[PQRSNW]/.test(v[0]))return k==="JABCDEFGHI"[c];if(/[ABEH]/.test(v[0]))return k===String(c);return k===String(c)||k==="JABCDEFGHI"[c]}
  return false}
function ibanOk(v){v=soloAZ(v);if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(v))return false;if(v.slice(0,2)==="ES"&&v.length!==24)return false;
  var r=v.slice(4)+v.slice(0,4),m=0;for(var i=0;i<r.length;i++){var ch=r.charCodeAt(i),d=ch>=65?String(ch-55):r[i];for(var j=0;j<d.length;j++)m=(m*10+(+d[j]))%97}return m===1}
function emailOk(v){return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(v||"").trim())}
function fpaDe(c){return FPA.find(function(x){return x.codigo===c})||null}
function ibanObligatorio(c){var f=fpaDe(c);return !!f&&f.tipo==="giro"}
function agenteNom(cod){var P=S().PERF||[];var a=P.find(function(x){return x.agente_codigo===cod&&x.rol==="agente"})||P.find(function(x){return x.agente_codigo===cod});return a?a.nombre:(cod?"Agente "+cod:"—")}
function initAltas(){if(!A){AL_ERR="No disponible en esta versión";$("btnAltaCli").hidden=true;$("btnAltaNueva").hidden=true;return}
  $("btnAltaNueva").onclick=function(){altaForm(altaPref(""),null)};$("btnAltaCli").onclick=function(){altaForm(altaPref($("qCli").value),null)};
  Array.prototype.forEach.call(document.querySelectorAll("#segAltas button"),function(b){b.addEventListener("click",function(){fAl=b.dataset.e;Array.prototype.forEach.call(document.querySelectorAll("#segAltas button"),function(x){x.setAttribute("aria-pressed",String(x===b))});renderAltas()})});
  loadAltas();if(S().isValidador)setInterval(function(){if(document.visibilityState==="visible")loadAltas()},120000)}
function loadAltas(){if(!A)return Promise.resolve();
  return Promise.all([FPA.length?FPA:A.formasPago(),A.altas()]).then(function(r){FPA=r[0]||[];ALT=r[1]||[];AL_OK=true;AL_ERR="";cntAltas();if(S().view==="altas")renderAltas()})
    .catch(function(e){AL_ERR=(e&&e.message)||"sin conexión";console.warn("altas",e);if(S().view==="altas")renderAltas()})}
function cntAltas(){var c=$("cnt-altas");if(!c)return;var n=S().isValidador?ALT.filter(function(a){return a.estado==="pendiente"}).length:ALT.filter(function(a){return a.estado==="rechazada"&&!altaCorregida(a)}).length;c.textContent=String(n);c.hidden=!n}
function altaCorregida(a){return ALT.some(function(x){return x.id>a.id&&x.nif===a.nif&&x.usuario===a.usuario})}
function renderAltas(){
  var st=S(),val=st.isValidador;if(!$("pAltas"))return;
  $("alTit").textContent=val?"Altas de clientes":"Clientes nuevos";
  $("alSub").textContent=val?"Revisa las altas que piden los agentes. Al aprobarla, el cliente se crea solo en FactuSOL.":"Pide el alta de un cliente que aún no está en FactuSOL. La oficina la revisa y aquí verás cómo va.";
  $("alFilt").hidden=!val;
  var box=$("listaAltas");box.textContent="";
  if(!AL_OK){var e0=el("div","empty");e0.appendChild(el("b",null,AL_ERR?"No se han podido cargar las altas":"Cargando…"));if(AL_ERR)e0.appendChild(el("span",null,AL_ERR));box.appendChild(e0);return}
  var rows=ALT.filter(function(a){if(!val)return true;if(fAl==="pendiente")return a.estado==="pendiente";if(fAl==="curso")return ["aprobada","en_proceso","error"].indexOf(a.estado)>=0;return true});
  if(!rows.length){var e=el("div","empty");e.appendChild(el("b",null,val&&fAl==="pendiente"?"Todo al día":"No hay altas en esta vista"));e.appendChild(el("span",null,val?"Cuando un agente pida un alta aparecerá aquí.":"Pulsa «Dar de alta cliente» para pedir el alta de un cliente nuevo."));box.appendChild(e);return}
  rows.forEach(function(a){
    var r=el("button","row");r.type="button";r.appendChild(el("span","ini",initials(a.nombre_comercial)));
    var m=el("div","main");m.appendChild(el("div","t",a.nombre_comercial+(a.codcli?" · Cód. "+a.codcli:"")));
    m.appendChild(el("div","m",[a.nif,a.poblacion,val?agenteNom(a.agente):null,fdate(a.creado)].filter(Boolean).join(" · ")));
    if(a.estado==="rechazada"&&a.motivo_rechazo)m.appendChild(el("div","aviso-mini","Motivo: "+a.motivo_rechazo));
    r.appendChild(m);var rr=el("div","r");rr.appendChild(badgeAl(a.estado));r.appendChild(rr);
    r.addEventListener("click",function(){verAlta(a)});box.appendChild(r)});
}
function altaPref(q){q=String(q||"").trim();var o={pais:"724"};if(q){if(/^[A-Za-z]?\d{7,8}[A-Za-z]?$/.test(q.replace(/[\s.-]/g,"")))o.nif=soloAZ(q);else if(!/^\d+$/.test(q))o.nombre_comercial=q}return o}
function kvAlta(b,a){
  var kv=el("dl","kv");function add(k,v){if(v==null||v==="")return;kv.appendChild(el("dt",null,k));kv.appendChild(el("dd",null,String(v)))}
  var fp=fpaDe(a.forma_pago),pa=PAISES.find(function(x){return x[0]===a.pais}),tp=TIPOS_AL.find(function(x){return x[0]===a.tipo});
  add("Nombre fiscal",a.nombre_fiscal);add("Nombre comercial",a.nombre_comercial);add("NIF / CIF",a.nif);
  add("Dirección",[a.direccion,[a.cp,a.poblacion].filter(Boolean).join(" "),a.provincia].filter(Boolean).join(", "));add("País",pa?pa[1]:a.pais);
  add("Teléfono",a.telefono);add("Contacto",a.contacto);add("Email",a.email);add("Agente",agenteNom(a.agente));
  add("IBAN",a.iban?String(a.iban).replace(/(.{4})/g,"$1 ").trim():"—");add("Recargo de equivalencia",a.recargo?"Sí":"No");
  add("Forma de pago",fp?fp.codigo+" · "+fp.descripcion:a.forma_pago);add("Día de pago",a.dia_pago||"—");add("Tipo de cliente",tp?tp[1]:(a.tipo||"—"));
  add("Enviada",fdate(a.creado));if(a.revisado_en)add("Revisada",fdate(a.revisado_en)+(a.revisado_por?" · "+(((S().PERF||[]).find(function(x){return x.id===a.revisado_por})||{}).nombre||""):""));
  if(a.codcli)add("Código de cliente",a.codcli);b.appendChild(kv);
  if(a.observaciones)b.appendChild(el("div","obs",a.observaciones));
}
function verAlta(a){
  var st=S(),val=st.isValidador;
  sheet(function(b){
    var top=el("div");top.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px";top.appendChild(el("h3",null,a.nombre_comercial));top.appendChild(badgeAl(a.estado));b.appendChild(top);
    if(a.estado==="rechazada"&&a.motivo_rechazo)b.appendChild(el("div","aviso-cli","Rechazada: "+a.motivo_rechazo));
    if(a.estado==="error"&&a.error_txt)b.appendChild(el("div","aviso-cli",(val?"Error: ":"La oficina lo está revisando: ")+a.error_txt));
    if(a.estado==="creada")b.appendChild(el("div","hint","Cliente creado en FactuSOL con el código "+a.codcli+". En unos minutos aparece en «Nuevo pedido»."));
    var dup=el("div","al-dup");b.appendChild(dup);
    kvAlta(b,a);
    if(val&&["pendiente","aprobada","rechazada"].indexOf(a.estado)>=0)A.nifExiste(a.nif).then(function(d){d=(d||[]).filter(function(x){return !(x.origen==="alta"&&x.codigo===a.id)});if(d.length){dup.className="aviso-cli al-dup";dup.textContent="⚠ Este NIF ya existe: "+d.map(function(x){return x.origen==="cliente"?"cliente "+x.codigo+(x.nombre?" ("+x.nombre+")":""):"otra alta nº "+x.codigo+" ("+(ESTADO_AL[x.estado]||x.estado)+")"}).join(", ")}}).catch(function(){});
    var ac=el("div","actions");
    if(val&&["pendiente","aprobada","rechazada"].indexOf(a.estado)>=0){
      var ed=el("button","btn line","Editar datos");ed.type="button";ed.addEventListener("click",function(){altaForm(a,a.id)});ac.appendChild(ed);
      if(a.estado!=="rechazada"){var rj=el("button","btn danger","Rechazar");rj.type="button";rj.addEventListener("click",function(){prompt2(b,function(m){A.revisarAlta(a.id,{estado:"rechazada",motivo_rechazo:m}).then(function(){toast("Alta rechazada. El agente verá el motivo.");closeSheet();loadAltas()}).catch(function(e){closeSheet();fail(e)})})});ac.appendChild(rj)}
      if(a.estado!=="aprobada"){var ok=el("button","btn ok","Aprobar y crear en FactuSOL");ok.type="button";ok.addEventListener("click",function(){ok.disabled=true;ok.textContent="Aprobando…";A.revisarAlta(a.id,{estado:"aprobada"}).then(function(){toast("Aprobada. Se creará en FactuSOL.");closeSheet();loadAltas()}).catch(function(e){ok.disabled=false;ok.textContent="Aprobar y crear en FactuSOL";fail(e)})});ac.appendChild(ok)}
      else{var vp=el("button","btn line","Volver a pendiente");vp.type="button";vp.addEventListener("click",function(){A.revisarAlta(a.id,{estado:"pendiente"}).then(function(){toast("Vuelve a estar pendiente");closeSheet();loadAltas()}).catch(fail)});ac.appendChild(vp)}
    }
    if(!val&&a.estado==="rechazada"&&a.usuario===st.uid&&!altaCorregida(a)){var co=el("button","btn primary","Corregir y volver a enviar");co.type="button";co.addEventListener("click",function(){var o={};Object.keys(a).forEach(function(k){if(["id","creado","usuario","estado","revisado_por","revisado_en","motivo_rechazo","codcli","error_txt","actualizado"].indexOf(k)<0)o[k]=a[k]});altaForm(o,null)});ac.appendChild(co)}
    if(a.estado==="creada"&&a.codcli&&(st.CLI||[]).some(function(c){return c.codigo===a.codcli})){var hp=el("button","btn primary","Hacer un pedido");hp.type="button";hp.addEventListener("click",function(){closeSheet();C.nuevoPedido(a.codcli)});ac.appendChild(hp)}
    var cl=el("button","btn line","Cerrar");cl.type="button";cl.addEventListener("click",closeSheet);ac.appendChild(cl);b.appendChild(ac);
  });
}
function altaForm(pref,editId){
  if(!A){toast("No disponible");return}
  if(!FPA.length){A.formasPago().then(function(d){FPA=d||[];if(FPA.length)altaForm(pref,editId);else toast("No se han podido cargar las formas de pago. Contacta con la oficina.")}).catch(function(){toast("Sin conexión. Vuelve a probar.")});return}
  var st=S(),me=st.me||{},DK="carlett_alta_"+(st.uid||"");pref=pref||{};
  if(!editId&&!pref.nombre_fiscal){try{var d=JSON.parse(localStorage.getItem(DK)||"null");if(d&&(d.nombre_fiscal||d.nif)&&!pref.nif&&!pref.nombre_comercial){pref=d;toast("Hemos recuperado el alta que tenías a medias")}}catch(e){}}
  sheet(function(b){
    b.appendChild(el("h3",null,editId?"Editar alta de "+(pref.nombre_comercial||""):"Dar de alta un cliente nuevo"));
    b.appendChild(el("div","hint",editId?"Corrige lo que haga falta. Después podrás aprobarla.":"Rellena los datos del cliente. La oficina lo revisa y lo crea en FactuSOL; te avisamos aquí."));
    var g=el("div","al-grid");b.appendChild(g);var F={},E={};
    function lab(k,t,req,full){var l=el("label","f",t+(req?" *":""));if(full)l.classList.add("full");g.appendChild(l);var er=el("span","al-err");er.hidden=true;E[k]={l:l,e:er};return l}
    function txt(k,t,ml,req,o){o=o||{};var l=lab(k,t,req,o.full);var i=document.createElement(o.area?"textarea":"input");if(!o.area)i.type=o.type||"text";i.maxLength=ml;if(o.ph)i.placeholder=o.ph;if(o.im)i.inputMode=o.im;if(o.ac)i.autocomplete=o.ac;i.value=pref[k]!=null?String(pref[k]):"";l.appendChild(i);l.appendChild(E[k].e);F[k]=i;i.addEventListener("input",guarda);return i}
    function sel(k,t,ops,req,o){o=o||{};var l=lab(k,t,req,o.full);var s=document.createElement("select");if(o.vacio!==false){var z=el("option",null,o.vacio||"Elige…");z.value="";s.appendChild(z)}ops.forEach(function(x){var op=el("option",null,x[1]);op.value=String(x[0]);s.appendChild(op)});s.value=pref[k]!=null?String(pref[k]):(o.def||"");l.appendChild(s);l.appendChild(E[k].e);F[k]=s;s.addEventListener("change",guarda);return s}
    txt("nombre_fiscal","Nombre fiscal (razón social)",100,true,{ph:"Como sale en sus facturas"});
    txt("nombre_comercial","Nombre comercial",100,true,{ph:"Nombre de la tienda"});
    var iNif=txt("nif","NIF / CIF",20,true,{ph:"B12345678",ac:"off"});
    var sPais=sel("pais","País",PAISES,true,{vacio:false,def:"724"});
    txt("direccion","Dirección",100,true,{ph:"Calle y número",full:true});
    var iCp=txt("cp","Código postal",10,true,{im:"numeric"});
    txt("poblacion","Población",50,true);
    var iProv=txt("provincia","Provincia",40,false);
    txt("telefono","Teléfono de contacto",30,true,{type:"tel",im:"tel"});
    txt("contacto","Persona de contacto",50,true);
    txt("email","Email",100,true,{type:"email",im:"email",ac:"off"});
    if(st.isOficina){var ags=(st.PERF||[]).filter(function(x){return x.rol==="agente"&&x.agente_codigo}).sort(function(x,y){return x.nombre<y.nombre?-1:1}).map(function(x){return [x.agente_codigo,x.nombre+" ("+x.agente_codigo+")"]});
      if(pref.agente&&!ags.some(function(x){return x[0]===pref.agente}))ags.unshift([pref.agente,"Agente "+pref.agente]);
      sel("agente","Agente comercial",ags,true,{def:String(pref.agente||me.agente_codigo||"")})}
    else{var la=lab("agente","Agente comercial",false);var ia=document.createElement("input");ia.type="text";ia.disabled=true;ia.value=(me.nombre||"")+(me.agente_codigo?" ("+me.agente_codigo+")":"");la.appendChild(ia)}
    var fops=FPA.slice().sort(function(x,y){var a=FPA_TOP.indexOf(x.codigo),c=FPA_TOP.indexOf(y.codigo);if(a<0)a=99;if(c<0)c=99;return a-c||(x.descripcion<y.descripcion?-1:1)}).map(function(x){return [x.codigo,x.descripcion]});
    var sFp=sel("forma_pago","Forma de pago",fops,true);
    var iIban=txt("iban","IBAN",42,false,{ph:"ES00 0000 0000 0000 0000 0000",ac:"off"});
    sel("recargo","Recargo de equivalencia",[["true","Sí"],["false","No"]],true);
    txt("dia_pago","Día de pago (opcional)",2,false,{type:"number",im:"numeric",ph:"1 a 31"});F.dia_pago.min=1;F.dia_pago.max=31;
    sel("tipo","Tipo de cliente",TIPOS_AL,true);
    txt("observaciones","Observaciones para la oficina",1000,false,{area:true,full:true});
    var dup=el("div","al-dup");b.appendChild(dup);var dupOk=false,dupNif="";
    function ibanLabel(){var ob=ibanObligatorio(sFp.value);E.iban.l.firstChild.textContent=ob?"IBAN * (obligatorio con giro o recibo)":"IBAN (opcional con transferencia o anticipado)"}
    sFp.addEventListener("change",ibanLabel);ibanLabel();
    function prov(){if(sPais.value==="724"){var c=iCp.value.trim();if(/^\d{5}$/.test(c)&&PROV_CP[c.slice(0,2)]&&(!iProv.value.trim()||iProv.dataset.auto)){iProv.value=PROV_CP[c.slice(0,2)];iProv.dataset.auto="1"}}}
    iCp.addEventListener("input",prov);sPais.addEventListener("change",prov);iProv.addEventListener("input",function(){delete iProv.dataset.auto});
    iIban.addEventListener("blur",function(){var v=soloAZ(iIban.value);if(v)iIban.value=v.replace(/(.{4})/g,"$1 ").trim()});
    function miraDup(){var n=soloAZ(iNif.value);if(n.length<5||n===dupNif)return Promise.resolve();dupNif=n;dupOk=false;dup.className="al-dup";dup.textContent="";
      return A.nifExiste(n).then(function(d){d=(d||[]).filter(function(x){return !(editId&&x.origen==="alta"&&x.codigo===editId)});if(!d.length)return;
        dup.className="aviso-cli al-dup";dup.textContent="⚠ Este NIF ya existe: "+d.map(function(x){return x.origen==="cliente"?"cliente "+x.codigo+(x.nombre?" ("+x.nombre+")":" (de otro agente)"):"alta nº "+x.codigo+(x.nombre?" ("+x.nombre+")":"")+" · "+(ESTADO_AL[x.estado]||x.estado)}).join(", ")+". Si aun así es un cliente nuevo, vuelve a pulsar Enviar."}).catch(function(){})}
    iNif.addEventListener("blur",miraDup);if(pref.nif)miraDup();
    function guarda(){if(editId)return;try{localStorage.setItem(DK,JSON.stringify(valores()))}catch(e){}}
    function valores(){var v={};Object.keys(F).forEach(function(k){v[k]=F[k].value.trim()});return v}
    function marca(k,m){E[k].l.classList.toggle("bad",!!m);E[k].e.hidden=!m;E[k].e.textContent=m||""}
    function valida(v){var er={};["nombre_fiscal","nombre_comercial","nif","direccion","cp","poblacion","telefono","contacto","email","forma_pago","recargo","tipo"].forEach(function(k){if(!v[k])er[k]="Obligatorio"});
      if(st.isOficina&&!v.agente)er.agente="Obligatorio";
      if(v.nif&&v.pais==="724"&&!nifOk(v.nif))er.nif="NIF/CIF no válido: revisa la letra o el número";
      if(v.cp&&v.pais==="724"&&!/^\d{5}$/.test(v.cp))er.cp="En España son 5 cifras";
      if(v.email&&!emailOk(v.email))er.email="Email no válido";
      if(v.telefono&&v.telefono.replace(/\D/g,"").length<9)er.telefono="Mínimo 9 cifras";
      if(v.iban&&!ibanOk(v.iban))er.iban="IBAN no válido: revisa los números";
      if(!v.iban&&ibanObligatorio(v.forma_pago))er.iban="Con giro o recibo el IBAN es obligatorio";
      if(v.dia_pago&&!(+v.dia_pago>=1&&+v.dia_pago<=31))er.dia_pago="De 1 a 31";
      Object.keys(E).forEach(function(k){marca(k,er[k])});return er}
    var a2=el("div","actions");a2.style.marginTop="16px";
    var no=el("button","btn line","Cancelar");no.type="button";no.addEventListener("click",closeSheet);
    var ok=el("button","btn primary",editId?"Guardar cambios":"Enviar a la oficina");ok.type="button";
    ok.addEventListener("click",function(){
      var v=valores();var er=valida(v);var ks=Object.keys(er);if(ks.length){toast("Revisa los campos marcados");try{E[ks[0]].l.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){}return}
      ok.disabled=true;ok.textContent="Comprobando…";
      miraDup().then(function(){
        if(dup.textContent&&!dupOk){dupOk=true;ok.disabled=false;ok.textContent=editId?"Guardar igualmente":"Enviar igualmente";try{dup.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){}return}
        var o={nombre_fiscal:v.nombre_fiscal,nombre_comercial:v.nombre_comercial,nif:soloAZ(v.nif),direccion:v.direccion,cp:v.cp,poblacion:v.poblacion,provincia:v.provincia||null,pais:v.pais||"724",
          telefono:v.telefono,contacto:v.contacto,email:v.email.toLowerCase(),iban:soloAZ(v.iban)||null,recargo:v.recargo==="true",forma_pago:v.forma_pago,dia_pago:v.dia_pago?+v.dia_pago:null,tipo:+v.tipo,observaciones:v.observaciones||null};
        if(st.isOficina&&v.agente)o.agente=+v.agente;
        ok.textContent="Enviando…";
        (editId?A.revisarAlta(editId,o):A.crearAlta(o)).then(function(){try{if(!editId)localStorage.removeItem(DK)}catch(e){}
          toast(editId?"Cambios guardados":"Alta enviada. La oficina la revisará.");closeSheet();loadAltas();if(!editId)C.go("altas")})
          .catch(function(e){ok.disabled=false;ok.textContent=editId?"Guardar cambios":"Enviar a la oficina";fail(e)})});
    });
    a2.appendChild(no);a2.appendChild(ok);b.appendChild(a2);
    setTimeout(function(){try{(pref.nombre_fiscal?F.nombre_comercial:F.nombre_fiscal).focus({preventScroll:true})}catch(e){}},50);
  });
}
return {init:initAltas,load:loadAltas,cnt:cntAltas,render:renderAltas,form:altaForm,pref:altaPref,ok:!!A};
};
})();

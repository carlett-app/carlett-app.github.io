// Modo demostración: datos FICTICIOS para enseñar la app sin Supabase.
// Se activa si config.js está vacío o con ?demo en la URL. ?demo=oficina entra como oficina.
(function(){
  var cfg=window.CARLETT_CONFIG||{};
  if(cfg.supabaseUrl&&location.search.indexOf("demo")<0)return;
  var oficina=location.search.indexOf("demo=oficina")>=0,PW_FET=false;
  var ME=oficina?{id:"u0",nombre:"Albert Demo",rol:"oficina",admin:true,ver_kpis:location.search.indexOf("nodir")<0,agente_codigo:null,activo:true}
                :{id:"u1",nombre:"Agente Demo",rol:"agente",agente_codigo:7,activo:true};
  var PERF=[{id:"u0",nombre:"Oficina Carlett",rol:"oficina"},{id:"u1",nombre:"Agente Demo",rol:"agente",agente_codigo:7},{id:"u2",nombre:"Agente Norte",rol:"agente",agente_codigo:9}];
  var KPIS=location.search.indexOf("kbuit")>=0?[]:[{id:"k1",ordre:10,grup:"Vendes",nom:"Vendes del mes (sense IVA)",descripcio:"Suma de factures emeses del mes, totes les sèries (dada fictícia).",unitat:"€",objectiu:250000,sentit:"mes_alt_millor",frequencia:"mensual",valor:231500,valor_anterior:198000,periode:"Novembre 2026",actualitzat_el:new Date().toISOString(),actualitzat_per:"Claude",font:"auto"},
   {id:"k2",ordre:20,grup:"Vendes",nom:"Comandes de l'app validades",unitat:"comandes",objectiu:40,sentit:"mes_alt_millor",frequencia:"setmanal",valor:44,valor_anterior:38,periode:"Setmana 23/11",actualitzat_el:new Date().toISOString(),actualitzat_per:"Claude",font:"auto"},
   {id:"k3",ordre:10,grup:"Clients",nom:"Temps de resposta info@",descripcio:"Mediana d'hores fins a la primera resposta (dada fictícia).",unitat:"h",objectiu:12,sentit:"mes_baix_millor",frequencia:"setmanal",valor:18,valor_anterior:19,periode:"2026",actualitzat_el:new Date().toISOString(),actualitzat_per:"Claude",font:"auto"},
   {id:"k4",ordre:20,grup:"Clients",nom:"Clients nous amb una denominació comercial molt llarga per provar",unitat:"clients",objectiu:null,sentit:"mes_alt_millor",frequencia:"mensual",valor:null,font:"manual",notes:"Pendent de definir."}];
  var KPH_D=[{kpi_id:"k1",valor:180000},{kpi_id:"k1",valor:205000},{kpi_id:"k1",valor:198000},{kpi_id:"k1",valor:231500},{kpi_id:"k3",valor:22},{kpi_id:"k3",valor:19},{kpi_id:"k3",valor:18}];
  var COM=[{agente_codigo:7,comision_pct:10},{agente_codigo:9,comision_pct:0,manual:true}];
  var CLI=[
    {codigo:1201,nombre:"Ortopedia Ejemplo S.L.",nombre_com:"Orto Ejemplo",nif:"B00000001",agente_codigo:7,forma_pago_txt:"Recibo 30 días",direccion:"Calle Mayor 1",cp:"08001",poblacion:"Barcelona",provincia:"Barcelona",pais:"ES"},
    {codigo:1202,nombre:"Farmacia Modelo C.B.",nombre_com:"Farmacia Modelo",nif:"E00000002",agente_codigo:7,forma_pago_txt:"Transferencia 30 días",direccion:"Av. Central 22",cp:"17001",poblacion:"Girona",provincia:"Girona",pais:"ES"},
    {codigo:1350,aviso:"Pago por adelantado (no servir sin cobro previo)",nombre:"Salud y Movilidad S.A.",nombre_com:"SaludMov",nif:"A00000003",agente_codigo:7,forma_pago_txt:"Recibo 60 días",direccion:"Polígono Sur nave 4",cp:"46001",poblacion:"Valencia",provincia:"Valencia",pais:"ES"},
    {codigo:1411,tarifa_tipo:"SHOPPING",nombre:"Ayudas Técnicas Demo S.L.",nombre_com:"",nif:"B00000004",agente_codigo:7,forma_pago_txt:"Recibo 30 días",direccion:"Rambla 8",cp:"25001",poblacion:"Lleida",provincia:"Lleida",pais:"ES"},
    {codigo:1500,nombre:"Ortopedia del Norte S.L.",nombre_com:"Orto Norte",nif:"B00000005",agente_codigo:9,forma_pago_txt:"Recibo 30 días",direccion:"Gran Vía 3",cp:"48001",poblacion:"Bilbao",provincia:"Bizkaia",pais:"ES"}
  ];
  var DIR={1201:[{id:"1201-1",cliente_codigo:1201,nombre:"Tienda Gràcia",direccion:"Carrer Gran 10",cp:"08012",poblacion:"Barcelona",provincia:"Barcelona",pais:"ES"},{id:"1201-2",cliente_codigo:1201,nombre:"Almacén",direccion:"Pol. Ind. 5",cp:"08940",poblacion:"Cornellà",provincia:"Barcelona",pais:"ES"}],
           1350:[{id:"1350-1",cliente_codigo:1350,nombre:"Tienda Ruzafa",direccion:"Calle Sueca 4",cp:"46006",poblacion:"Valencia",provincia:"Valencia",pais:"ES"}]};
  var ART=[
    {codigo:"DEMO-800",descripcion:"Carro andador Comfort Move",modelo:"Comfort Move",colores:["Volcano","Ruby","Marine"],precio:119,familia:"001"},
    {codigo:"DEMO-900",descripcion:"Carro andador Comfort Assist",modelo:"Comfort Assist",colores:["Negro","Gris"],precio:139,familia:"001"},
    {codigo:"DEMO-LS",descripcion:"Carro compra Lite Style",modelo:"Lite Style",colores:["Volcano","Sand"],precio:59,familia:"002"},
    {codigo:"DEMO-CD",descripcion:"Carro compra Classic Duo",modelo:"Classic Duo",colores:["Cherry","Ice","Moon","Marine","Denim"],precio:49,familia:"002"},
    {codigo:"DEMO-CF",descripcion:"Carro compra Classic Family",modelo:"Classic Family",colores:["Gris","Rojo"],precio:54,familia:"002"},
    {codigo:"DEMO-LG",descripcion:"Andador Lett Go",modelo:"Lett Go",colores:["Negro"],precio:132,familia:"001"},{codigo:"DEMO-LG-O1",descripcion:"Andador Lett Go B-STOCK",modelo:"Lett Go",colores:["Negro"],precio:90,familia:"001"},{codigo:"DEMO-915",descripcion:"Lett One",modelo:"Lett One",colores:["BLACK","RED","GREEN"],precio:150,familia:"001"},{codigo:"DEMO-BG4",descripcion:"Bolsa Urban Quad",modelo:"Bolsa Urban",colores:["U4"],precio:20,familia:"003"},
    {codigo:"DEMO-R1",descripcion:"Rueda delantera de recambio",modelo:"Recambios",colores:["Negro"],precio:6.5,familia:"003"},
    {codigo:"DEMO-EXP",descripcion:"Expositor de tienda",modelo:"PLV",colores:[],precio:0,familia:"003"},
    {codigo:"PORTES",descripcion:"TRANSPORTE / POSTAGE",modelo:"",colores:[],precio:0,familia:"004"}
  ];
  var now=Date.now();
  var PED=[
    {id:"p3",numero:1043,agente_id:"u1",agente_codigo:7,cliente_codigo:1350,direccion_id:"1350-1",observaciones:"Regalar ganchos",base:1046,estado:"pendiente",creado:new Date(now-36e5).toISOString()},
    {id:"p2",numero:1038,agente_id:"u1",agente_codigo:7,cliente_codigo:1201,direccion_id:"1201-1",observaciones:"",base:537,estado:"albaran",albaran:"1-0XXXXX",albaran_en:new Date(now-864e5).toISOString(),creado:new Date(now-1728e5).toISOString()},
    {id:"p1",numero:1031,agente_id:"u2",agente_codigo:9,cliente_codigo:1500,direccion_id:null,observaciones:"Pago a 60 días",base:792,estado:"validado",creado:new Date(now-2592e5).toISOString()}
  ];
  var LIN={p3:[{pos:1,articulo_codigo:"DEMO-800",descripcion:"Carro andador Comfort Move",color:"Negro",unidades:6,precio:132,dto_pct:0,importe:792},{pos:2,articulo_codigo:"DEMO-CD",descripcion:"Carro compra Classic Duo",color:"Azul",unidades:3,precio:84.67,dto_pct:0,importe:254}],
           p2:[{pos:1,articulo_codigo:"DEMO-CD",descripcion:"Carro compra Classic Duo",color:"Gris",unidades:6,precio:89.5,dto_pct:0,importe:537}],
           p1:[{pos:1,articulo_codigo:"DEMO-800",descripcion:"Carro andador Comfort Move",color:"Rojo",unidades:6,precio:132,dto_pct:0,importe:792}]};

  var TRU=[];(function(){var ex=[["particular","recanvis","es","ES","web Shopify","LETT800","retornar","Maria P.","600 000 000","Li falta la roda del darrere"],["botiga-ortopèdia-farmàcia nacional","comanda B2B","ca","ES","B2B directe",null,"derivat","Orto Ejemplo",null,"Vol 6 Comfort Move per divendres"],["particular","info producte-mides-muntatge","es","ES","desconegut","Comfort Move","resolt",null,null,null],["distribuïdor-importador estranger","voler ser distribuïdor","fr","FR","desconegut",null,"email","Médical Lyon","contact@exemple.fr","Envia tarifa en francès"],["particular","estat enviament-incidència transport","es","ES","Amazon","Classic Duo","resolt",null,null,null],["particular","garantia-defecte","ca","ES","botiga física","LETT900","retornar","Joan R.","611 111 111","Fre trencat"],["professional sanitari-residència","preu-tarifa-condicions B2B","es","ES","desconegut","Andador / rollator","email","Residencia Demo","info@exemple.es",null],["particular","recanvis","es","ES","web Shopify","Classic Family","resolt",null,null,null]];var ag=["Sandra","Paola","Aracely","Albert"];
    for(var i=0;i<26;i++){var e=ex[i%ex.length];var d=new Date(Date.now()-i*5.3e6-(i>12?3*864e5:0));TRU.push({id:"t"+i,ts:d.toISOString(),dia:d.toLocaleDateString("sv-SE"),hora:d.getHours(),user_id:i%4===3?"u0":"ux",agent:ag[i%4],tipus:e[0],motiu:e[1],idioma:e[2],pais:e[3],canal:e[4],producte:e[5],resultat:e[6],pendent:e[6]==="retornar"&&i<10,nom:e[7],contacte:e[8],nota:e[9]})}
    [["+34 612 345 678","Colgó antes de ser atendida"],["+33 6 12 34 56 78","Fuera de horario"]].forEach(function(x,j){var d=new Date(Date.now()-(j+1)*7.2e6);TRU.unshift({id:"n"+j,ts:d.toISOString(),dia:d.toLocaleDateString("sv-SE"),hora:d.getHours(),user_id:"u0",agent:"NETELIP",tipus:"altres",motiu:"altres",idioma:"es",pais:"ES",canal:null,producte:null,resultat:"retornar",pendent:true,nom:null,contacte:x[0],nota:x[1],origen:"netelip"})});})();
  var twatch=[];
  var logged=true,watchers=[];
  function P(v){return new Promise(function(r){setTimeout(function(){r(v)},120)})}
  function mine(){return oficina?CLI:CLI.filter(function(c){return c.agente_codigo===ME.agente_codigo})}
  function visibles(){return (oficina?PED:PED.filter(function(p){return p.agente_id===ME.id})).slice().sort(function(a,b){return a.creado<b.creado?1:-1})}
  function notify(){watchers.forEach(function(f){f()})}
  window.CARLETT_DEMO={
    session:function(){return P(logged?{user:{id:ME.id,user_metadata:{cambiar_password:location.search.indexOf("primera")>=0&&!PW_FET}}}:null)},   /* v67: ?demo&primera = primera entrada */
    login:function(){logged=true;return P({})},
    reset:function(){return P({})},
    setPassword:function(){PW_FET=true;return P({})},
    onAuth:function(){},
    logout:function(){logged=false;return P()},
    perfil:function(){return P(ME)},
    pedidoVoz:function(p){if(location.search.indexOf("local")>=0)return Promise.reject(new Error("sense IA"));var n=function(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};var t=n(p.text);
      var NUM={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,quatre:4,cinco:5,cinc:5,seis:6,sis:6,siete:7,set:7,ocho:8,vuit:8,nueve:9,nou:9,diez:10,deu:10,doce:12,dotze:12,veinte:20,vint:20};
      var cand=[],dub=[];
      if(/ejemplo/.test(t))cand=[{codigo:1201,nombre:"Ortopedia Ejemplo S.L."}];
      else if(/ortopedia|orto/.test(t)){cand=[{codigo:1201,nombre:"Ortopedia Ejemplo S.L."},{codigo:1500,nombre:"Ortopedia del Norte S.L."}];dub.push("Hay dos ortopedias que encajan: elige cuál.")}
      else if(/farmacia|modelo/.test(t))cand=[{codigo:1202,nombre:"Farmacia Modelo C.B."}];
      else dub.push("No he entendido el nombre del cliente.");
      var segs=t.split(/,| y | i |\.|;/).map(function(s){return s.trim()}).filter(Boolean),lin=[];
      segs.forEach(function(s){var arts=ART.filter(function(a){return a.modelo&&a.codigo!=="PORTES"&&s.indexOf(n(a.modelo))>=0});if(!arts.length)return;var a=arts[0];
        var q=null,m=s.match(/\b(\d+)\b/);if(m)q=+m[1];else s.split(/\s+/).some(function(w){if(NUM[w]){q=NUM[w];return true}});
        var col=(a.colores||[]).find(function(c){return s.indexOf(n(c))>=0})||null;
        if(!col&&a.colores&&a.colores.length>1)dub.push("Falta el color de "+a.modelo+".");if(!q)dub.push("Falta la cantidad de "+a.modelo+".");
        lin.push({text:s,article_candidats:[{codigo:a.codigo,descripcion:a.descripcion}],quantitat:q,color:col})});
      var adr=[];if(cand.length===1&&cand[0].codigo===1201){if(/almacen|cornella/.test(t))adr=[{id:"1201-2",text:"Almacén"}];else dub.push("Ortopedia Ejemplo tiene varias direcciones: elige a cuál se envía.")}
      return new Promise(function(res){setTimeout(function(){res({client_candidats:cand,adreca_candidats:adr,linies:lin,dubtes:dub})},700)})},
    kpis:function(){return P(KPIS.slice())},kpisHist:function(){return P(KPH_D.slice())},
    kpiSave:function(id,o){if(id){KPIS.forEach(function(k){if(k.id===id){if(o.valor!==undefined&&o.valor!==k.valor){o.valor_anterior=k.valor;KPH_D.push({kpi_id:id,periode:o.periode,valor:o.valor,registrat_el:new Date().toISOString()})}for(var x in o)k[x]=o[x]}})}else{o.id="k"+Date.now();KPIS.push(o)}return P(null)},
    kpiDel:function(id){KPIS=KPIS.filter(function(k){return k.id!==id});return P(null)},
    kpiOrdre:function(rows){rows.forEach(function(r){KPIS.forEach(function(k){if(k.id===r.id)k.ordre=r.ordre})});return P(null)},
    perfiles:function(){return P(PERF)},
    comisiones:function(){return P(oficina?COM:[])},
    clientes:function(){return P(mine())},
    precios:function(c){var m={1201:[{articulo_codigo:"DEMO-CD",precio:89.5,dto_pct:0,fecha:"2026-11-10"},{articulo_codigo:"DEMO-800",precio:128,dto_pct:5,fecha:"2026-09-02"}],1350:[{articulo_codigo:"DEMO-800",precio:132,dto_pct:0,fecha:"2026-11-12"}]};return P(m[c]||[])},
    direcciones:function(c){return P(DIR[c]||[])},
    crearDir:function(o){var r={id:"app-"+Date.now(),cliente_codigo:o.cliente,nombre:o.nombre,direccion:o.direccion,cp:o.cp,poblacion:o.poblacion,provincia:o.provincia};(DIR[o.cliente]=DIR[o.cliente]||[]).push(r);return P([r]).then(function(x){return x[0]})},
    direccion:function(id){var all=[].concat.apply([],Object.keys(DIR).map(function(k){return DIR[k]}));return P(all.find(function(d){return d.id===id})||null)},
    articulos:function(){return P(ART)},
    stock:function(){var t=new Date().toISOString();return P([{articulo_codigo:"DEMO-800",disponible:10,mas_de_10:true,actualizado:t},{articulo_codigo:"DEMO-900",disponible:3,mas_de_10:false,actualizado:t},{articulo_codigo:"DEMO-LG",disponible:0,mas_de_10:false,actualizado:t},{articulo_codigo:"DEMO-CD",disponible:10,mas_de_10:true,actualizado:t}])},
    tarifaCli:function(){return P([{cliente_codigo:1411,articulo_codigo:"DEMO-CD",precio:70.54}])},
    tarifa:function(){return P([{tarifa:"SHOPPING 2026",articulo_codigo:"DEMO-CD",modelo:"Classic Duo",t1:67.83,t2:64.44,q2:4,t3:61.22,q3:7,pvpr:120},{tarifa:"SHOPPING 2026",articulo_codigo:"DEMO-LS",modelo:"Lite Style",t1:43.70,t2:41.52,q2:4,t3:39.44,q3:7,pvpr:64.95},{tarifa:"SHOPPING 2026",articulo_codigo:"DEMO-CF",modelo:"Classic Family",t1:79.22,t2:75.26,q2:4,t3:71.50,q3:7,pvpr:139},{tarifa:"ORTOPEDIA 2026",articulo_codigo:"DEMO-800",modelo:"Comfort Move",t1:156.58,t2:144.86,q2:2,t3:131.58,q3:6,pvpr:230},{tarifa:"ORTOPEDIA 2026",articulo_codigo:"DEMO-900",modelo:"Comfort Assist",t1:166.97,t2:155.76,q2:2,t3:145.76,q3:6,pvpr:259},{tarifa:"ORTOPEDIA 2026",articulo_codigo:"DEMO-LG",modelo:"Lett Go",t1:122.4,t2:113.22,q2:2,t3:110.16,q3:6,pvpr:189}])},
    pedidos:function(){return P(visibles())},
    lineas:function(id){return P(LIN[id]||[])},
    crearPedido:function(o){var id="p"+(PED.length+1),num=1044+PED.length-3;var ls=o.lineas.map(function(l,i){return{pos:i+1,articulo_codigo:l.articulo,descripcion:l.descripcion,color:l.color,unidades:l.unidades,precio:l.precio,dto_pct:l.dto,importe:Math.round(l.unidades*l.precio*(1-l.dto/100)*100)/100}});
      LIN[id]=ls;PED.push({id:id,numero:num,agente_id:ME.id,agente_codigo:ME.agente_codigo,cliente_codigo:o.cliente,direccion_id:o.direccion||null,observaciones:o.obs,forma_pago_pedida:o.pago,base:ls.reduce(function(s,l){return s+l.importe},0),estado:"pendiente",creado:new Date().toISOString()});notify();return P({id:id,numero:num})},
    cancelar:function(id,m){var p=PED.find(function(x){return x.id===id});if(p.estado!=="pendiente")return Promise.reject({message:"El pedido #"+p.numero+" ya está validado y no se puede cancelar. Contacta con Carlett."});p.estado="cancelado";p.motivo="Cancelado por el agente"+(m?": "+m:"");notify();return P([{id:id,numero:p.numero}])},
    modificar:function(id,o){var p=PED.find(function(x){return x.id===id});if(p.estado!=="pendiente")return Promise.reject({message:"El pedido #"+p.numero+" ya está validado y no se puede modificar. Contacta con Carlett."});var ls=o.lineas.map(function(l,i){return{pos:i+1,articulo_codigo:l.articulo,descripcion:l.descripcion,color:l.color,unidades:l.unidades,precio:l.precio,dto_pct:l.dto,importe:Math.round(l.unidades*l.precio*(1-l.dto/100)*100)/100}});LIN[id]=ls;p.direccion_id=o.direccion||null;p.observaciones=o.obs;p.forma_pago_pedida=o.pago;p.base=ls.reduce(function(s,l){return s+l.importe},0);p.modificado_en=new Date().toISOString();notify();return P({id:id,numero:p.numero})},
    validar:function(id){var p=PED.find(function(x){return x.id===id});p.estado="validado";notify();return P()},
    rechazar:function(id,m){var p=PED.find(function(x){return x.id===id});p.estado="rechazado";p.motivo=m;notify();return P()},
    watch:function(fn){watchers.push(fn)},
    trucades:function(){return P(oficina?TRU.slice():[])},
    netelip:function(){var o=[],cols=["Administración","Comercial","TodosEspañol"],mot=["Cuelga llamada","Locución FueraHorarioES","Locución Idioma"];for(var i=0;i<140;i++){var d=new Date(Date.now()-Math.floor(i/10)*864e5);d.setHours(8+((i*7)%12),(i*13)%60);var w=d.getDay();var dow=w===0?7:w;var lost=i%4===0;o.push({uniqueid:"d"+i,ts:d.toISOString(),dia:d.toLocaleDateString("sv-SE"),hora:d.getHours(),dow:dow,finde:dow>=6,estado:lost?"perdida":"atendida",detalle:lost?mot[i%3]:cols[i%3],duracion:lost?0:60+i})}return P(oficina?o:[])},
    novaTrucada:function(r){var d=new Date();var x=Object.assign({id:"t"+Date.now(),ts:d.toISOString(),dia:d.toLocaleDateString("sv-SE"),hora:d.getHours(),user_id:ME.id},r);TRU.unshift(x);return P(x)},
    tornada:function(id,q){var c=TRU.find(function(x){return x.id===id});c.pendent=false;c.retornada_per=q;return P()},
    esborrarTrucada:function(id){TRU=TRU.filter(function(x){return x.id!==id});return P()},
    watchTrucades:function(fn){twatch.push(fn)},
    tasques:function(){if(!oficina)return P([]);var n=new Date(),d=function(h,m){var x=new Date();x.setHours(h,m,0,0);return x.toISOString()};return P([
      {id:"w-app",ordre:10,grup:"sempre",hora:"cada 5 min des de les 06:00",dies:"cada dia",nom:"App de comandes",qui:"PC (Windows)",descripcio:"Comanda d'un agent ➜ DELSOL ➜ correu a l'agent.",estat:"fet",resum:"Actualitzat 07:15 · tot correcte",actualitzat:n.toISOString()},
      {id:"w-exe",ordre:20,grup:"sempre",hora:"cada 2 min des de les 06:00",dies:"cada dia",nom:"Executor de CONAN",qui:"PC (Windows)",descripcio:"Fa al PC els encàrrecs de CONAN.",estat:"fet",resum:"Actualitzat 07:16 · tot correcte",actualitzat:n.toISOString()},
      {id:"c-estoc",ordre:20,grup:"dia",hora:"06:00",dies:"cada dia",nom:"Estoc del matí",qui:"CONAN",descripcio:"Excel de Staci ➜ estoc FactuSOL.",estat:"fet",resum:"Actualitzat 06:02 · tot correcte",darrera:d(6,2),actualitzat:n.toISOString()},
      {id:"c-vendor",ordre:30,grup:"dia",hora:"06:10",dies:"dl dc",nom:"Comandes Amazon Vendor",qui:"CONAN",descripcio:"Llegeix les comandes dels 5 països i et fa el resum.",estat:"avui_no",resum:"Avui no li toca.",actualitzat:n.toISOString()},
      {id:"w-pen",ordre:40,grup:"dia",hora:"08:40 i 16:15",dies:"dl dc",nom:"Penalitzacions Amazon",qui:"PC (Windows)",descripcio:"Avís d'entrega tardana ➜ albarans ➜ transportista.",estat:"avui_no",resum:"Avui no li toca.",actualitzat:n.toISOString()},
      {id:"c-fac",ordre:50,grup:"dia",hora:"09:30",dies:"cada dia",nom:"Factures cada matí",qui:"CONAN",descripcio:"Emeses, rebudes, ContaSOL i SII. Un sol correu.",estat:"en_marxa",resum:"Ha començat a les 09:30. Treballant…",actualitzat:n.toISOString()},
      {id:"c-resp",ordre:60,grup:"dia",hora:"10:27 i 16:27",dies:"de dl a dv",nom:"Respostes dels transportistes",qui:"CONAN (núvol)",descripcio:"Contesta Staci i MBE.",estat:"nuvol",resum:"Corre al núvol (no al PC). Avui a les 10:27 i 16:27.",actualitzat:n.toISOString()},
      {id:"c-dash",ordre:70,grup:"dia",hora:"11:00",dies:"cada dia",nom:"Dashboard de vendes",qui:"CONAN",descripcio:"Vendes i marges.",estat:"pendent",resum:"Li toca a les 11:00.",actualitzat:n.toISOString()},
      {id:"w-sii",ordre:80,grup:"dia",hora:"10:00",dies:"dl dc dv",nom:"Enviar al SII",qui:"PC (Windows)",descripcio:"Factures revisades ➜ Agència Tributària.",estat:"error",resum:"Actualitzat 10:05 · ha acabat amb error (codi 1)",actualitzat:n.toISOString()},
      {id:"w-est",ordre:95,grup:"dia",hora:"17:10",dies:"cada dia",nom:"Estoc de tarda",qui:"PC (Windows)",descripcio:"Albarans nous ➜ es resten de l'estoc.",estat:"pendent",resum:"Li toca a les 17:10.",actualitzat:n.toISOString()},
      {id:"c-fv",ordre:10,grup:"setmana",hora:"18:00",dies:"dc",nom:"Factures Amazon Vendor",qui:"CONAN",descripcio:"Només s'envien amb el teu OK.",estat:"espera_ok",resum:"3 factures a punt. Falta el teu «OK envia factures Vendor».",actualitzat:n.toISOString()},
      {id:"c-rm",ordre:10,grup:"mes",hora:"09:30",dies:"dia 3 de cada mes",nom:"Revisió de la comptabilitat",qui:"CONAN",descripcio:"Proposta per a la Paola.",estat:"avui_no",resum:"Avui no li toca.",actualitzat:n.toISOString()}])},
    pcEstat:function(){return P({id:1,batec:new Date(Date.now()-60000).toISOString(),detall:"demo"})},
    watchTasques:function(fn){},
    avisos:function(){if(!oficina)return P([]);var d=function(dd,h,m){var x=new Date(Date.now()-dd*864e5);x.setHours(h,m,0,0);return x.toISOString()};return P([
      {id:"a1",rebut:d(0,10,32),titol:"SII enviat · 26/11/2026 10:32",nivell:"info",cos:"REBUDES (A0): 8 correctes, 0 acceptades amb errors, 0 rebutjades.",remitent:"info@carlett.com",llegit:false},
      {id:"a2",rebut:d(0,9,40),titol:"⚠ Factures 26/11: cal revisar",nivell:"alerta",cos:"Hola Albert,\n\n⚠ Atenció al termini del SII (4 dies): hi ha 9 factures rebudes que fa més de 4 dies que són a la carpeta o a FactuSOL i encara no són al SII.\n\n1) Factures emeses\nAvui és dijous: no toca facturar.\n\n2) Factures rebudes\nCreada i comptabilitzada: 1-8145 CO.MARK 2612000608.\n\nCONAN",remitent:"info@carlett.com",llegit:false},
      {id:"a3",rebut:d(0,8,0),titol:"Estoc Carlett 26/11: 5 s'esgoten en <15 dies",nivell:"alerta",cos:"Estoc Carlett dijous, 26 de novembre 2026 · magatzem Staci. Hi ha 5 referències que s'esgotaran en menys de 15 dies.",remitent:"info@carlett.com",llegit:true},
      {id:"a4",rebut:d(0,7,35),titol:"Resum albarans app 25/11: 0 creats",nivell:"info",cos:"Hola Albert, Resum dels albarans de l'app del 25/11/2026: Cap albarà de l'app.",remitent:"info@carlett.com",llegit:true},
      {id:"a5",rebut:d(1,17,11),titol:"⚠ SII: Hisenda no respon · 25/11/2026 17:11",nivell:"alerta",cos:"Hisenda no respon des del PC (caiguda): les factures pendents es reintentaran a la passada següent.",remitent:"info@carlett.com",llegit:true}])},
    llegitAvis:function(){return P()},
    resoltAvis:function(){return P()},
    fils:function(){if(!oficina)return P([]);var n=new Date().toISOString(),v=new Date(Date.now()-30*36e5).toISOString();return P([
      {id:"d:1",projecte:"DELSOL (Carlett)",projecte_actualitzat:n,titol:"App: Tasques, Avisos i Fils",estat:"espera_ok",que_fa:"Avisos a la vista prèvia.",espera_albert:true,pregunta:"Escriu «OK publica tasques».",enllac:"https://claude.ai/",actualitzat:n,ordre:1},
      {id:"d:2",projecte:"DELSOL (Carlett)",projecte_actualitzat:n,titol:"Factures rebudes",estat:"treballant",que_fa:"Correu, FactuSOL, ContaSOL i SII cada matí.",espera_albert:false,enllac:"https://claude.ai/",actualitzat:n,ordre:2},
      {id:"d:3",projecte:"DELSOL (Carlett)",projecte_actualitzat:n,titol:"Amazon Vendor",estat:"fet",que_fa:"Comandes, albarans i factures Vendor.",espera_albert:false,enllac:"https://claude.ai/",actualitzat:n,ordre:3},
      {id:"m:1",projecte:"Màrqueting",projecte_actualitzat:v,titol:"Campanya Black Friday",estat:"treballant",que_fa:"Preparant correus.",espera_albert:false,enllac:"https://claude.ai/",actualitzat:v,ordre:1}])},
    watchFils:function(fn){},
    crm:function(){if(!oficina)return P([]);var d={periode:"2026-01-01..2026-11-28",clients:{n:2100,pct_resp:88.5,med_h:19},publicitat:{n:180},no_classificats:{n:42,de:2100,pct:2},mensual:{"2026-01":{n:70,pct_resp:94},"2026-02":{n:190,pct_resp:90},"2026-03":{n:230,pct_resp:88},"2026-04":{n:210,pct_resp:87},"2026-05":{n:250,pct_resp:91},"2026-06":{n:220,pct_resp:89},"2026-07":{n:240,pct_resp:86},"2026-08":{n:160,pct_resp:84},"2026-09":{n:200,pct_resp:88},"2026-10":{n:230,pct_resp:90},"2026-11":{n:100,pct_resp:85}},tema_x_tipologia:{"recanvis":{"particular":400,"botiga":40},"factura-dades fiscals":{"botiga":140,"particular":70},"info producte-mides-muntatge":{"particular":200,"botiga":60},"comanda B2B":{"botiga":120,"distribuidor":20}},idioma_resposta:{"es":{n:1000},"en":{n:270},"fr":{n:260},"de":{n:160},"ca":{n:60}},factura:{total:{n:230},per_canal:{"B2B directe":140,"web Shopify":50,"Amazon":6},peticions:{"enviar factura":60,"duplicat":40,"dades fiscals":30}},recanvis:{total:{n:510},peces:{"rodes":200,"frens":50,"manillar / nansa":70},per_model:{"Comfort Move":16,"Classic Duo":10,"Lett Go":3},per_pais:{"ES":260,"DE":80,"FR":65}},garantia:{total:{n:150},per_model:{"Comfort Move":3,"Classic Duo":5}},leads_b2b:{total_converses:190,remitents:180,top40:[{data:"2026-11-20",nom:"Ortopedia Demo",tip:"botiga",pais:"ES",idioma:"es",tema:"preu-tarifa-condicions B2B",resp:true},{data:"2026-11-18",nom:"Farmacia Ejemplo",tip:"botiga",pais:"ES",idioma:"es",tema:"comanda B2B",resp:false}]},sense_resposta_30d:[{data:"2026-11-10",nom:"Cliente D.",tip:"particular",tema:"recanvis",idioma:"es",pais:"ES",dies:18}]};return P([{setmana:"2026-11-23",generat:new Date().toISOString(),periode:d.periode,dades:d},{setmana:"2026-11-16",generat:new Date(Date.now()-6048e5).toISOString(),periode:d.periode,dades:{clients:{n:2050}}}])},
    vendes:function(){if(!oficina)return P(null);var C=["Amazon Vendor","Amazon Seller","Ortopedias grandes","Ferretería grandes","Web y postventa","Otros distribuidores"],ms=[],cl=[],pr=[];
      [2024,2025,2026].forEach(function(a,ai){for(var m=1;m<=(a===2026?11:12);m++)C.forEach(function(c,ci){var v=Math.round((60000-ci*8000)*(1+ai*0.04)*(0.8+((m*7+ci*3+ai)%5)/10));if(a===2026&&m===11)v=Math.round(v*0.6);ms.push({a:a,m:m,c:c,v:v,k:Math.round(v*(0.56-ai*0.02)),u:Math.round(v/60)})});
        ["Client Demo A","Client Demo B","Client Demo C","Client Demo D"].forEach(function(n,i){for(var m=1;m<=(a===2026?11:12);m++)cl.push({a:a,m:m,n:n,v:Math.round((20000-i*4000)*(1+ai*0.05))})});
        ["LETT100 · Model demo 1","LETT200 · Model demo 2","LETT300 · Model demo 3"].forEach(function(n,i){pr.push({a:a,mo:n.split(" · ")[0],n:n.split(" · ")[1],v:300000-i*70000,u:5000-i*1200,k:(300000-i*70000)*0.55})})});
      return P({id:1,dades:{mesos:ms,clients:cl,productes:pr},font_actualitzada:new Date().toISOString()})},
    watchAvisos:function(fn){},
    // v40: alta de clientes (datos ficticios, en memoria)
    formasPago:function(){return P([{codigo:"1",descripcion:"GIRO A 30 DÍAS",tipo:"giro"},{codigo:"4",descripcion:"GIRO A 60 DÍAS",tipo:"giro"},{codigo:"19",descripcion:"WIRE TRANSFER 30 DAYS",tipo:"transferencia"},{codigo:"01",descripcion:"PAGO ANTICIPADO / ADVANCED PAYMENT",tipo:"anticipado"},{codigo:"15",descripcion:"PAYPAL",tipo:"otro"}])},
    altas:function(){return P(ALTAS_DEMO.slice().sort(function(a,b){return b.id-a.id}).filter(function(a){return ME.rol==="oficina"||a.usuario===ME.id}))},
    crearAlta:function(o){var a=Object.assign({},o,{id:ALTAS_DEMO.length+1,creado:new Date().toISOString(),usuario:ME.id,agente:o.agente||ME.agente_codigo,estado:"pendiente"});ALTAS_DEMO.push(a);return P(a)},
    revisarAlta:function(id,o){var a=ALTAS_DEMO.find(function(x){return x.id===id});if(!a)return Promise.reject(new Error("no existe"));if(o.estado==="rechazada"&&!o.motivo_rechazo)return Promise.reject(new Error("Falta el motivo del rechazo"));Object.assign(a,o);if(o.estado){a.revisado_por=ME.id;a.revisado_en=new Date().toISOString()}return P(a)},
    nifExiste:function(n){return P(n==="B12345674"?[{origen:"cliente",codigo:1201,nombre:"Ortopedia Ejemplo S.L.",estado:null}]:[])}
  };
  var ALTAS_DEMO=[{id:1,creado:new Date(Date.now()-3600e3).toISOString(),usuario:"u1",agente:7,nombre_fiscal:"FARMACIA DEMO GARCIA SL",nombre_comercial:"Farmacia Demo",nif:"B76543214",direccion:"C/ Mayor, 10",cp:"08001",poblacion:"Barcelona",provincia:"BARCELONA",pais:"724",telefono:"930000001",contacto:"Ana Demo",email:"demo@example.com",iban:"ES9121000418450200051332",recargo:true,forma_pago:"1",dia_pago:null,tipo:1,observaciones:"Alta de ejemplo (demo)",estado:"pendiente"}];
})();




/* gastos.js - Pestaña "Gastos" (tickets sin factura) para la app CARLETT.  ESBORRANY 2/12/2026.
   Ús: CarlettGastos.mount(divPanel, {sb, me, direccion, perfiles, toast})
     sb        = client supabase-js ja autenticat
     me        = perfil {id, nombre}
     direccion = true si veu tots els tickets (Albert, Josep, Oriol, Paola = pot_veure_gastos())
     perfiles  = [{id,nombre}] per mostrar noms (direcció)
   Requereix: taules gastos/viajes + bucket 'tickets' (schema_v26_gastos.sql) i Edge Function leer-ticket. */
(function () {
  "use strict";
  var CAT = { cafe: "Café / desayuno", comida: "Comida", cena: "Cena", hotel: "Hotel", gasolina: "Gasolina", parking: "Parking", peaje: "Peaje", taxi: "Taxi", transporte: "Tren / avión / bus", otros: "Otros" };
  var PAGO = { tarjeta_empresa: "Tarjeta empresa", tarjeta_personal: "Tarjeta personal", efectivo: "Efectivo", otro: "Otro" };
  var AVISO = { borroso: "Foto poco clara", duplicado: "Posible duplicado", importe_alto: "Importe alto", fecha_rara: "Fecha rara", sin_total: "Sin importe" };
  var EUR = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
  var S = { sb: null, me: null, dir: false, perf: {}, toast: function (m) { alert(m); }, root: null,
            gastos: [], viajes: [], filtroPersona: "", filtroMes: "", filtroViaje: "", viajeActual: "" };

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function eur(n) { return n == null || n === "" ? "-" : EUR.format(+n); }
  function hoy() { return new Date().toISOString().slice(0, 10); }
  function mesDe(f) { return String(f || "").slice(0, 7); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---------- Imatge: reduir i hash ----------
  function comprimir(file) {
    return new Promise(function (ok) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { ok(b || file); }, "image/jpeg", 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); ok(file); }; // HEIC no llegible: s'envia tal qual
      img.src = url;
    });
  }
  function sha256(blob) {
    return blob.arrayBuffer().then(function (b) { return crypto.subtle.digest("SHA-256", b); }).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }

  // ---------- Cua sense connexió (IndexedDB) ----------
  function idb() {
    return new Promise(function (ok, ko) {
      var r = indexedDB.open("carlett_gastos", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("cola", { keyPath: "id", autoIncrement: true }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); };
    });
  }
  function colaOp(modo, fn) { return idb().then(function (db) { return new Promise(function (ok, ko) { var tx = db.transaction("cola", modo); var res = fn(tx.objectStore("cola")); tx.oncomplete = function () { ok(res && res.result); }; tx.onerror = function () { ko(tx.error); }; }); }); }
  function colaPoner(item) { return colaOp("readwrite", function (s) { return s.add(item); }); }
  function colaTodo() { return idb().then(function (db) { return new Promise(function (ok) { var r = db.transaction("cola").objectStore("cola").getAll(); r.onsuccess = function () { ok(r.result || []); }; r.onerror = function () { ok([]); }; }); }).catch(function () { return []; }); }
  function colaQuitar(id) { return colaOp("readwrite", function (s) { return s.delete(id); }); }

  var vaciando = false;
  function vaciarCola() {
    if (vaciando || !navigator.onLine) return Promise.resolve();
    vaciando = true;
    return colaTodo().then(function (items) {
      return items.reduce(function (p, it) {
        return p.then(function () { return subirYLeer(it.blob, it.hash, it.extra).then(function (g) { return guardar(g, true); }).then(function () { return colaQuitar(it.id); }); })
          .catch(function (e) { console.warn("cola", e); });
      }, Promise.resolve()).then(function () { if (items.length) { S.toast(items.length + " ticket(s) pendientes enviados"); return cargar(); } });
    }).finally(function () { vaciando = false; pintarCola(); });
  }

  // ---------- Pujar + IA ----------
  function subirYLeer(blob, hash, extra) {
    var d = new Date(), ruta = S.me.id + "/" + d.getFullYear() + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getTime() + "_" + hash.slice(0, 8) + ".jpg";
    return S.sb.storage.from("tickets").upload(ruta, blob, { contentType: blob.type || "image/jpeg", upsert: false }).then(function (r) {
      if (r.error) throw r.error;
      return S.sb.functions.invoke("leer-ticket", { body: { foto_path: ruta } }).then(function (x) {
        var ia = x && x.data && x.data.ok ? x.data.datos : null;
        return { foto_path: ruta, foto_hash: hash, ia: ia, extra: extra || {} };
      }).catch(function () { return { foto_path: ruta, foto_hash: hash, ia: null, extra: extra || {} }; });
    });
  }

  function avisosDe(g) {
    var a = [];
    if (g.ia && (g.ia.legible === false || g.ia.confianza === "baja")) a.push("borroso");
    if (g.total == null || g.total === "") a.push("sin_total");
    if (+g.total > 150 || ((g.categoria === "cafe") && +g.total > 25)) a.push("importe_alto");
    if (g.fecha && (g.fecha > hoy() || g.fecha < new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10))) a.push("fecha_rara");
    var dup = S.gastos.some(function (x) { return x.id !== g.id && x.fecha === g.fecha && +x.total === +g.total && x.usuario_id === (g.usuario_id || S.me.id) && g.total != null; });
    if (dup) a.push("duplicado");
    return a;
  }

  function filaDe(r) {
    var ia = r.ia || {}, ex = r.extra || {};
    var g = { usuario_id: S.me.id, foto_path: r.foto_path, foto_hash: r.foto_hash, viaje_id: ex.viaje_id || null,
      fecha: ex.fecha || ia.fecha || null, establecimiento: ex.establecimiento || ia.establecimiento || null, nif_emisor: ia.nif_emisor || null,
      total: ex.total != null ? ex.total : (ia.total != null ? ia.total : null), base: ia.base, iva: ia.iva, tipo_iva: ia.tipo_iva,
      moneda: ia.moneda || "EUR", categoria: ex.categoria || ia.categoria || "otros", forma_pago: ex.forma_pago || ia.forma_pago || "tarjeta_personal",
      nota: ex.nota || null, ia_json: r.ia, ia_confianza: ia.confianza || null };
    g.ia = r.ia; g.avisos = avisosDe(g); delete g.ia;
    return g;
  }

  function guardar(r, silencioso) {
    var g = filaDe(r);
    return S.sb.from("gastos").insert(g).select().single().then(function (x) {
      if (x.error) {
        if (String(x.error.code) === "23505") { S.sb.storage.from("tickets").remove([g.foto_path]); S.toast("Este ticket ya estaba guardado (misma foto)."); return null; }
        throw x.error;
      }
      if (!silencioso) S.gastos.unshift(x.data);
      return x.data;
    });
  }

  // ---------- Flux de foto ----------
  function nuevaFoto(file) {
    if (!file) return;
    var extra = { viaje_id: S.viajeActual ? +S.viajeActual : null };
    pintarProceso("Preparando la foto…");
    comprimir(file).then(function (blob) {
      return sha256(blob).then(function (hash) {
        var ja = S.gastos.filter(function (x) { return x.foto_hash === hash; })[0];
        if (ja) { S.toast("Este ticket ya estaba guardado (misma foto)."); pintar(); return; }
        if (!navigator.onLine) {
          return colaPoner({ blob: blob, hash: hash, extra: extra, ts: Date.now() }).then(function () {
            S.toast("Sin conexión: el ticket se enviará solo al volver la cobertura."); pintar();
          });
        }
        pintarProceso("Leyendo el ticket…");
        return subirYLeer(blob, hash, extra).then(function (r) { confirmar(r); })
          .catch(function (e) {
            console.warn(e);
            return colaPoner({ blob: blob, hash: hash, extra: extra, ts: Date.now() }).then(function () {
              S.toast("No se ha podido enviar. Queda guardado en el móvil y se reintentará."); pintar();
            });
          });
      });
    });
  }

  // Pantalla de confirmació: la persona revisa el que ha llegit la IA.
  function confirmar(r) {
    var ia = r.ia || {}, box = S.root; box.textContent = "";
    var card = el("div", "card gx-card");
    card.appendChild(el("h3", null, "Revisa el ticket"));
    if (!r.ia) card.appendChild(el("p", "gx-warn", "No se ha podido leer automáticamente. Rellena los datos a mano."));
    else if (ia.legible === false || ia.confianza === "baja") card.appendChild(el("p", "gx-warn", "La foto no se lee bien. Revisa los datos o repite la foto."));
    if (ia.observaciones) card.appendChild(el("p", "gx-muted", ia.observaciones));
    var img = el("img", "gx-foto"); S.sb.storage.from("tickets").createSignedUrl(r.foto_path, 600).then(function (u) { if (u.data) img.src = u.data.signedUrl; });
    card.appendChild(img);
    var f = {};
    function campo(lbl, key, tipo, val, opts) {
      var w = el("label", "gx-f"); w.appendChild(el("span", null, lbl));
      var i;
      if (opts) { i = el("select"); Object.keys(opts).forEach(function (k) { var o = el("option", null, opts[k]); o.value = k; i.appendChild(o); }); }
      else { i = el("input"); i.type = tipo; if (tipo === "number") { i.step = "0.01"; i.inputMode = "decimal"; } }
      i.value = val == null ? "" : val; f[key] = i; w.appendChild(i); card.appendChild(w);
    }
    campo("Fecha", "fecha", "date", ia.fecha || hoy());
    campo("Establecimiento", "establecimiento", "text", ia.establecimiento);
    campo("Importe total (€)", "total", "number", ia.total);
    campo("Tipo de gasto", "categoria", null, ia.categoria || "otros", CAT);
    campo("Forma de pago", "forma_pago", null, ia.forma_pago || "tarjeta_personal", PAGO);
    var vOpts = { "0": "Sin viaje" }; S.viajes.filter(function (v) { return !v.cerrado; }).forEach(function (v) { vOpts[v.id] = v.nombre; });
    campo("Viaje", "viaje_id", null, String(r.extra.viaje_id || 0), vOpts);
    campo("Nota (opcional)", "nota", "text", "");
    var bar = el("div", "gx-bar");
    var bOk = el("button", "btn primary", "Guardar ticket"), bNo = el("button", "btn", "Descartar");
    bOk.onclick = function () {
      bOk.disabled = true;
      r.extra = { fecha: f.fecha.value || null, establecimiento: f.establecimiento.value.trim() || null,
        total: f.total.value === "" ? null : +String(f.total.value).replace(",", "."), categoria: f.categoria.value,
        forma_pago: f.forma_pago.value, viaje_id: +f.viaje_id.value || null, nota: f.nota.value.trim() || null };
      guardar(r).then(function () { S.toast("Ticket guardado"); pintar(); }).catch(function (e) { bOk.disabled = false; S.toast("Error al guardar: " + (e.message || e)); });
    };
    bNo.onclick = function () { S.sb.storage.from("tickets").remove([r.foto_path]); pintar(); };
    bar.appendChild(bNo); bar.appendChild(bOk); card.appendChild(bar);
    box.appendChild(card);
  }

  // ---------- Dades ----------
  function cargar() {
    return Promise.all([
      S.sb.from("gastos").select("*").order("fecha", { ascending: false }).limit(2000),
      S.sb.from("viajes").select("*").order("creado_en", { ascending: false }).limit(200)
    ]).then(function (r) {
      if (r[0].error) throw r[0].error; if (r[1].error) throw r[1].error;
      S.gastos = r[0].data || []; S.viajes = r[1].data || []; pintar();
    }).catch(function (e) { S.root.textContent = ""; S.root.appendChild(el("p", "gx-warn", "No se han podido cargar los gastos: " + (e.message || e))); });
  }

  function nuevoViaje() {
    var nombre = prompt("Nombre del viaje (ej.: Madrid 3-5 diciembre)");
    if (!nombre) return;
    S.sb.from("viajes").insert({ nombre: nombre.trim(), creado_por: S.me.id, desde: hoy() }).select().single().then(function (x) {
      if (x.error) return S.toast("Error: " + x.error.message);
      S.viajes.unshift(x.data); S.viajeActual = String(x.data.id); ls("gx_viaje", S.viajeActual); pintar();
    });
  }

  function exportarCSV(lista) {
    var cab = ["Fecha", "Persona", "Viaje", "Establecimiento", "NIF", "Tipo", "Pago", "Base", "IVA", "Total", "Estado", "Avisos", "Nota"];
    var vi = {}; S.viajes.forEach(function (v) { vi[v.id] = v.nombre; });
    var filas = lista.map(function (g) {
      return [g.fecha, S.perf[g.usuario_id] || "", vi[g.viaje_id] || "", g.establecimiento, g.nif_emisor, CAT[g.categoria] || g.categoria, PAGO[g.forma_pago] || "",
        g.base, g.iva, g.total, g.estado, (g.avisos || []).map(function (a) { return AVISO[a] || a; }).join(", "), g.nota]
        .map(function (v) { v = v == null ? "" : String(v); if (/^-?\d+(\.\d+)?$/.test(v)) v = v.replace(".", ","); return '"' + v.replace(/"/g, '""') + '"'; }).join(";");
    });
    var blob = new Blob(["﻿" + cab.join(";") + "\r\n" + filas.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = el("a"); a.href = URL.createObjectURL(blob); a.download = "gastos_" + (S.filtroMes || "todo") + ".csv"; a.click();
  }

  // ---------- Pintar ----------
  function pintarProceso(txt) { S.root.textContent = ""; var c = el("div", "card gx-card gx-center"); c.appendChild(el("div", "gx-spin")); c.appendChild(el("p", null, txt)); S.root.appendChild(c); }
  function pintarCola() { colaTodo().then(function (it) { var b = document.getElementById("gxCola"); if (b) { b.hidden = !it.length; b.textContent = it.length + " ticket(s) esperando conexión"; } }); }

  function pintar() {
    var R = S.root; R.textContent = "";
    // Botó gran de foto
    var top = el("div", "card gx-card");
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "environment"); inp.hidden = true;
    inp.onchange = function () { nuevaFoto(inp.files && inp.files[0]); };
    var bFoto = el("button", "btn primary gx-big", "📷  Foto del ticket"); bFoto.onclick = function () { inp.click(); };
    top.appendChild(bFoto); top.appendChild(inp);
    top.appendChild(el("p", "gx-muted gx-center", "Guarda también el ticket en papel (sobre del mes). Si puedes, pide factura a nombre de CARLETT: así se recupera el IVA."));
    var cola = el("p", "gx-warn"); cola.id = "gxCola"; cola.hidden = true; top.appendChild(cola);
    // Viatge actual
    var vw = el("div", "gx-row"); vw.appendChild(el("span", "gx-muted", "Viaje actual:"));
    var vs = el("select"); var o0 = el("option", null, "Sin viaje"); o0.value = ""; vs.appendChild(o0);
    S.viajes.filter(function (v) { return !v.cerrado; }).forEach(function (v) { var o = el("option", null, v.nombre); o.value = v.id; vs.appendChild(o); });
    vs.value = S.viajeActual; vs.onchange = function () { S.viajeActual = vs.value; ls("gx_viaje", vs.value); };
    var bV = el("button", "btn", "+ Viaje"); bV.onclick = nuevoViaje;
    vw.appendChild(vs); vw.appendChild(bV); top.appendChild(vw);
    R.appendChild(top);

    // Filtres
    var lista = S.gastos.slice();
    var fil = el("div", "gx-row gx-fil");
    var meses = {}; lista.forEach(function (g) { if (g.fecha) meses[mesDe(g.fecha)] = 1; });
    var sm = el("select"); [["", "Todos los meses"]].concat(Object.keys(meses).sort().reverse().map(function (m) { return [m, m.split("-").reverse().join("/")]; }))
      .forEach(function (p) { var o = el("option", null, p[1]); o.value = p[0]; sm.appendChild(o); });
    sm.value = S.filtroMes; sm.onchange = function () { S.filtroMes = sm.value; pintar(); }; fil.appendChild(sm);
    var sv = el("select"); [["", "Todos los viajes"]].concat(S.viajes.map(function (v) { return [String(v.id), v.nombre]; }))
      .forEach(function (p) { var o = el("option", null, p[1]); o.value = p[0]; sv.appendChild(o); });
    sv.value = S.filtroViaje; sv.onchange = function () { S.filtroViaje = sv.value; pintar(); }; fil.appendChild(sv);
    if (S.dir) {
      var sp = el("select"); var ids = {}; lista.forEach(function (g) { ids[g.usuario_id] = 1; });
      [["", "Todas las personas"]].concat(Object.keys(ids).map(function (id) { return [id, S.perf[id] || "?"]; }))
        .forEach(function (p) { var o = el("option", null, p[1]); o.value = p[0]; sp.appendChild(o); });
      sp.value = S.filtroPersona; sp.onchange = function () { S.filtroPersona = sp.value; pintar(); }; fil.appendChild(sp);
    }
    R.appendChild(fil);
    lista = lista.filter(function (g) {
      return (!S.filtroMes || mesDe(g.fecha) === S.filtroMes) && (!S.filtroViaje || String(g.viaje_id) === S.filtroViaje) && (!S.filtroPersona || g.usuario_id === S.filtroPersona);
    });

    // Totals
    var tot = lista.reduce(function (s, g) { return s + (+g.total || 0); }, 0);
    var nAv = lista.filter(function (g) { return (g.avisos || []).length && g.estado === "pendiente"; }).length;
    var res = el("div", "card gx-card gx-res");
    res.appendChild(el("div", "gx-tot", eur(tot)));
    res.appendChild(el("div", "gx-muted", lista.length + " tickets" + (nAv ? " · " + nAv + " con aviso" : "")));
    if (S.dir && lista.length) { var bx = el("button", "btn", "Descargar Excel"); bx.onclick = function () { exportarCSV(lista); }; res.appendChild(bx); }
    R.appendChild(res);

    // Llista
    var vi = {}; S.viajes.forEach(function (v) { vi[v.id] = v.nombre; });
    if (!lista.length) R.appendChild(el("p", "gx-muted gx-center", "Todavía no hay tickets. Pulsa «Foto del ticket»."));
    lista.forEach(function (g) {
      var it = el("div", "card gx-item");
      var l1 = el("div", "gx-row gx-sb");
      l1.appendChild(el("strong", null, g.establecimiento || "(sin nombre)"));
      l1.appendChild(el("strong", null, eur(g.total)));
      it.appendChild(l1);
      var meta = [g.fecha ? g.fecha.split("-").reverse().join("/") : "sin fecha", CAT[g.categoria] || g.categoria, PAGO[g.forma_pago] || ""];
      if (g.viaje_id) meta.push("✈ " + (vi[g.viaje_id] || ""));
      if (S.dir) meta.unshift(S.perf[g.usuario_id] || "?");
      it.appendChild(el("div", "gx-muted", meta.filter(Boolean).join(" · ")));
      var chips = el("div", "gx-row");
      if (g.estado !== "pendiente") chips.appendChild(el("span", "gx-chip " + (g.estado === "revisado" ? "ok" : "ko"), g.estado === "revisado" ? "Revisado" : "Rechazado"));
      (g.avisos || []).forEach(function (a) { chips.appendChild(el("span", "gx-chip warn", AVISO[a] || a)); });
      if (chips.children.length) it.appendChild(chips);
      it.onclick = function () { detalle(g); };
      R.appendChild(it);
    });
    pintarCola();
  }

  function detalle(g) {
    var R = S.root; R.textContent = "";
    var c = el("div", "card gx-card");
    var back = el("button", "btn", "← Volver"); back.onclick = pintar; c.appendChild(back);
    c.appendChild(el("h3", null, (g.establecimiento || "Ticket") + " · " + eur(g.total)));
    var img = el("img", "gx-foto"); S.sb.storage.from("tickets").createSignedUrl(g.foto_path, 600).then(function (u) { if (u.data) img.src = u.data.signedUrl; });
    c.appendChild(img);
    [["Fecha", g.fecha], ["Pago", PAGO[g.forma_pago] || g.forma_pago], ["Tipo", CAT[g.categoria] || g.categoria], ["NIF", g.nif_emisor], ["Base", eur(g.base)], ["IVA", eur(g.iva) + (g.tipo_iva ? " (" + g.tipo_iva + "%)" : "")], ["Nota", g.nota]]
      .forEach(function (p) { if (p[1]) c.appendChild(el("div", "gx-muted", p[0] + ": " + p[1])); });
    var bar = el("div", "gx-bar");
    if ((g.estado === "pendiente" && g.usuario_id === S.me.id) || S.dir) {
      var bEd = el("button", "btn", "✏️ Editar"); bEd.onclick = function () { editar(g); }; bar.appendChild(bEd);
    }
    if (g.estado === "pendiente" && (g.usuario_id === S.me.id || S.dir)) {
      var bDel = el("button", "btn", "Borrar");
      bDel.onclick = function () {
        if (!confirm("¿Borrar este ticket?")) return;
        S.sb.from("gastos").delete().eq("id", g.id).then(function (x) {
          if (x.error) return S.toast("Error: " + x.error.message);
          S.sb.storage.from("tickets").remove([g.foto_path]); S.gastos = S.gastos.filter(function (y) { return y.id !== g.id; }); pintar();
        });
      };
      bar.appendChild(bDel);
    }
    if (S.dir && g.estado === "pendiente") {
      ["revisado", "rechazado"].forEach(function (est) {
        var b = el("button", "btn" + (est === "revisado" ? " primary" : ""), est === "revisado" ? "Marcar revisado" : "Rechazar");
        b.onclick = function () {
          S.sb.from("gastos").update({ estado: est, revisado_por: S.me.id }).eq("id", g.id).select().single().then(function (x) {
            if (x.error) return S.toast("Error: " + x.error.message);
            Object.assign(g, x.data); pintar();
          });
        };
        bar.appendChild(b);
      });
    }
    c.appendChild(bar); R.appendChild(c);
  }

  // Editar un ticket ja guardat (Albert 02/12: p. ex. si s'ha oblidat la forma de pagament).
  // RLS: el propietari mentre està pendent; direcció i Paola sempre.
  function editar(g) {
    var R = S.root; R.textContent = "";
    var c = el("div", "card gx-card");
    c.appendChild(el("h3", null, "Editar ticket"));
    var img = el("img", "gx-foto"); S.sb.storage.from("tickets").createSignedUrl(g.foto_path, 600).then(function (u) { if (u.data) img.src = u.data.signedUrl; });
    c.appendChild(img);
    var f = {};
    function campo(lbl, key, tipo, val, opts) {
      var w = el("label", "gx-f"); w.appendChild(el("span", null, lbl));
      var i;
      if (opts) { i = el("select"); Object.keys(opts).forEach(function (k) { var o = el("option", null, opts[k]); o.value = k; i.appendChild(o); }); }
      else { i = el("input"); i.type = tipo; if (tipo === "number") { i.step = "0.01"; i.inputMode = "decimal"; } }
      i.value = val == null ? "" : val; f[key] = i; w.appendChild(i); c.appendChild(w);
    }
    campo("Forma de pago", "forma_pago", null, g.forma_pago || "tarjeta_personal", PAGO);
    campo("Fecha", "fecha", "date", g.fecha);
    campo("Establecimiento", "establecimiento", "text", g.establecimiento);
    campo("Importe total (€)", "total", "number", g.total);
    campo("Tipo de gasto", "categoria", null, g.categoria || "otros", CAT);
    var vOpts = { "0": "Sin viaje" }; S.viajes.filter(function (v) { return !v.cerrado || v.id === g.viaje_id; }).forEach(function (v) { vOpts[v.id] = v.nombre; });
    campo("Viaje", "viaje_id", null, String(g.viaje_id || 0), vOpts);
    campo("Nota (opcional)", "nota", "text", g.nota);
    var bar = el("div", "gx-bar");
    var bNo = el("button", "btn", "Cancelar"), bOk = el("button", "btn primary", "Guardar cambios");
    bNo.onclick = function () { detalle(g); };
    bOk.onclick = function () {
      bOk.disabled = true;
      var cambios = { fecha: f.fecha.value || null, establecimiento: f.establecimiento.value.trim() || null,
        total: f.total.value === "" ? null : +String(f.total.value).replace(",", "."), categoria: f.categoria.value,
        forma_pago: f.forma_pago.value, viaje_id: +f.viaje_id.value || null, nota: f.nota.value.trim() || null };
      var prov = Object.assign({}, g, cambios); prov.ia = null;
      var av = avisosDe(prov); if ((g.avisos || []).indexOf("borroso") >= 0) av.unshift("borroso");
      cambios.avisos = av;
      S.sb.from("gastos").update(cambios).eq("id", g.id).select().single().then(function (x) {
        if (x.error || !x.data) { bOk.disabled = false; return S.toast("No se ha podido guardar" + (x.error ? ": " + x.error.message : " (sin permiso)")); }
        Object.assign(g, x.data); S.toast("Ticket actualizado"); detalle(g);
      });
    };
    bar.appendChild(bNo); bar.appendChild(bOk); c.appendChild(bar); R.appendChild(c);
  }

  function estilos() {
    if (document.getElementById("gxCss")) return;
    var s = el("style"); s.id = "gxCss";
    s.textContent = ".gx-card{padding:16px;margin:0 0 12px}.gx-big{width:100%;font-size:1.15rem;padding:18px;border-radius:var(--r,18px)}" +
      ".gx-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.gx-sb{justify-content:space-between;margin-top:0}" +
      ".gx-fil select,.gx-row select{flex:1;min-width:0;padding:10px;border-radius:var(--r-sm,12px);border:1px solid var(--line);background:var(--surface);color:var(--fg)}" +
      ".gx-muted{color:var(--muted);font-size:.9rem;margin-top:4px}.gx-warn{color:var(--warn);background:var(--warn-soft);padding:8px 12px;border-radius:var(--r-sm,12px)}" +
      ".gx-center{text-align:center}.gx-tot{font-size:2rem;font-weight:700}.gx-res{display:flex;flex-direction:column;gap:6px}" +
      ".gx-item{padding:14px 16px;margin:0 0 8px;cursor:pointer}.gx-chip{font-size:.78rem;padding:2px 8px;border-radius:99px;background:var(--info-soft);color:var(--info)}" +
      ".gx-chip.warn{background:var(--warn-soft);color:var(--warn)}.gx-chip.ok{background:var(--ok-soft);color:var(--ok)}.gx-chip.ko{background:var(--danger-soft);color:var(--danger)}" +
      ".gx-foto{width:100%;max-height:420px;object-fit:contain;border-radius:var(--r-sm,12px);background:var(--bg);margin:10px 0}" +
      ".gx-f{display:flex;flex-direction:column;gap:4px;margin:10px 0}.gx-f span{font-size:.85rem;color:var(--muted)}" +
      ".gx-f input,.gx-f select{padding:12px;font-size:1rem;border-radius:var(--r-sm,12px);border:1px solid var(--line);background:var(--surface);color:var(--fg)}" +
      ".gx-bar{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}" +
      ".gx-spin{width:36px;height:36px;margin:12px auto;border:4px solid var(--line);border-top-color:var(--fg);border-radius:50%;animation:gxs 1s linear infinite}@keyframes gxs{to{transform:rotate(360deg)}}";
    document.head.appendChild(s);
  }

  window.CarlettGastos = {
    mount: function (root, o) {
      S.root = root; S.sb = o.sb; S.me = o.me; S.dir = !!o.direccion; if (o.toast) S.toast = o.toast;
      S.perf = {}; (o.perfiles || []).forEach(function (p) { S.perf[p.id] = p.nombre; }); S.perf[o.me.id] = o.me.nombre;
      S.viajeActual = ls("gx_viaje") || "";
      estilos(); pintarProceso("Cargando…");
      if (!this._on) { this._on = true; window.addEventListener("online", vaciarCola); }
      return cargar().then(vaciarCola);
    }
  };
})();

(function(){
  'use strict';
  const C=window.DealerCore, $=id=>document.getElementById(id), E=C.esc;
  const money=n=>'$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
  const colors=['#F5B544','#5B8DEF','#34D399','#A78BFA','#FB923C'];
  let data=structuredClone(window.DealerSamples),sources={ventas:'Ejemplo',inventario:'Ejemplo',grados:'Ejemplo'},view,importState;
  const month=()=>$('period').value,asOf=()=>$('asOf').value;
  function table(headers,rows){return '<div class="table-scroll"><table class="kmt"><thead><tr>'+headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
  function modal(title,body,sub=''){
    $('kpiModal').innerHTML='<div class="km"><div class="km-h"><div><div class="kv" style="font-size:23px">'+E(title)+'</div><div class="kt">'+E(sub)+'</div></div><button class="kx" id="kmX" aria-label="Cerrar">✕</button></div><div class="km-b">'+body+'</div></div>';
    $('kpiModal').hidden=false;$('kmX').onclick=()=>{$('kpiModal').hidden=true;$('importExcel').focus();};$('kmX').focus();
  }
  function toast(message){$('toast').textContent=message;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),3500);}
  $('kpiModal').onclick=e=>{if(e.target===$('kpiModal'))$('kpiModal').hidden=true;};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('kpiModal').hidden=true;$('reportModal').hidden=true;}});
  function saleTable(rows){return table(['Operación','Vendedor','Stock','Precio','Down','Estado'],rows.map(v=>[E(v.id),E(v.vendedor),E(v.stock),money(v.precio),money(v.down),E(v.estado)]));}
  function refresh(){
    view=C.summarize(data,month(),asOf());const t=view.total;
    $('monthPill').textContent='Periodo: '+month();$('datePill').textContent='Corte: '+asOf();
    $('dataStatus').textContent='Fuentes: '+Object.entries(sources).map(([k,v])=>k+': '+v).join(' · ')+'. Carga manual; al recargar la página vuelven los ejemplos.';
    const cards=[
      ['Unidades vendidas',t.units+' / 40','Meta de ejemplo: 40',()=>modal('Ventas registradas',saleTable(view.sold),month())],
      ['Down colectado',money(t.down),'Meta de ejemplo: $120,000',()=>modal('Down por vendedor',sellerTable())],
      ['Comisión del equipo',money(t.commission),'Regla de ejemplo: 10% del down',()=>modal('Comisiones',sellerTable(),'Solo ventas con estado Vendida')],
      ['Down promedio por venta',money(Math.round(t.average)),t.units?'Down ÷ '+t.units+' ventas · redondeado':'Sin ventas en este periodo',()=>modal('Down promedio',sellerTable())],
      ['Escenario de cierre',String(t.units+t.pending),'Si cierran las '+t.pending+' pendientes; meta 40',()=>modal('Escenario, no predicción','<div class="kmnote">'+t.units+' vendidas + '+t.pending+' pendientes = <b>'+(t.units+t.pending)+'</b>. '+Math.max(0,40-t.units-t.pending)+' unidades faltarían para la meta. No se garantiza el cierre de las pendientes.</div>'+saleTable(view.pending))],
      ['Valor pendiente de cierre',money(t.pendingValue),t.pending+' operaciones; no es down cobrado',()=>modal('Operaciones pendientes',saleTable(view.pending))]
    ];
    $('kpis').innerHTML='';cards.forEach((k,i)=>{
      const b=document.createElement('button');b.className='kpi clickable '+(['','accent','gold','accent','','gold'][i]);b.innerHTML='<div class="lab">'+k[0]+'<span class="kgo">ver →</span></div><div class="val">'+E(k[1])+'</div><div class="sub">'+E(k[2])+'</div>';b.onclick=k[3];$('kpis').append(b);
    });
    $('pipe').innerHTML='';['Negociación','Por cerrar'].forEach(st=>{
      const rows=view.pending.filter(v=>v.estado===st),b=document.createElement('button');b.className='stage clickable';
      b.innerHTML='<div class="st-n">'+E(st)+'<span class="stgo">ver operaciones →</span></div><div class="st-c">'+rows.length+'</div><div class="st-v">'+money(rows.reduce((a,v)=>a+v.precio,0))+' en precio de venta</div>';
      b.onclick=()=>modal(st,saleTable(rows),month());$('pipe').append(b);
    });
    renderChart();renderSellers();renderQuality();renderInventory();
    const alerts=[];
    if(t.below)alerts.push(t.below+' ventas con down por debajo del requerido; diferencia total '+money(t.gap)+'.');
    if(t.missing)alerts.push(t.missing+' ventas sin grado asociado: completar el archivo de grados.');
    const aging=view.active.filter(v=>v.days>60).length;if(aging)alerts.push(aging+' autos con más de 60 días en lote.');
    if(t.units<40)alerts.push('Faltan '+(40-t.units)+' ventas registradas para la meta de ejemplo.');
    alerts.push(...view.warnings.filter(v=>!v.includes('sin grado')));
    $('alerts').innerHTML=(alerts.length?alerts:['Sin alertas con los datos disponibles.']).map(a=>'<div class="alert"><span class="ad" style="background:var(--warn)"></span><div class="atx">'+E(a)+'</div></div>').join('');
    document.querySelectorAll('.synced').forEach(el=>el.textContent='Carga manual · cálculo con archivos de esta sesión');
  }
  function sellerTable(){return table(['Vendedor','Ventas','Down','Comisión','Down promedio'],view.sellers.map(v=>[E(v.name),v.units,money(v.down),money(v.down*0.1),money(v.down/v.units)]));}
  function renderSellers(){
    $('lb').innerHTML='';view.sellers.forEach((v,i)=>{
      const b=document.createElement('button');b.className='lrow';b.style.width='100%';b.innerHTML='<span class="rank">'+(i+1)+'</span><span class="lav" style="background:'+colors[i%5]+'">'+E(v.name.split(' ').map(w=>w[0]).slice(0,2).join(''))+'</span><span class="lmeta"><span class="ln">'+E(v.name)+'</span><span class="ls">'+v.units+' ventas · meta ilustrativa 8</span></span><span class="lnums"><span class="n down"><span class="nv">'+money(v.down)+'</span><span class="nk"> down</span></span><span class="n com"><span class="nv">'+money(v.down*0.1)+'</span><span class="nk"> comisión</span></span></span>';
      b.onclick=()=>modal(v.name,saleTable(v.deals),'Ventas del periodo seleccionado');$('lb').append(b);
    });if(!view.sellers.length)$('lb').innerHTML='<p class="pad">No hay ventas cerradas en este periodo.</p>';
  }
  function renderQuality(){
    $('qlist').innerHTML='<div class="qhead">El grado proviene del archivo de grados. Se compara el down cobrado con el porcentaje requerido sobre el precio de venta. Este panel no asigna grados ni aprueba crédito.</div>'+table(['Vendedor','Ventas con grado','Cumplen down','Sin grado'],view.sellers.map(v=>[E(v.name),v.graded,v.graded?Math.round(v.ok/v.graded*100)+'% ('+v.ok+'/'+v.graded+')':'Sin datos',v.units-v.graded]));
    $('levelTable').innerHTML=table(['Grado','Ventas','Requerido*','Cobrado*','Cumplen'],view.levels.map(l=>[E(l.grade),l.units,(l.required/l.price*100).toFixed(1)+'%',(l.collected/l.price*100).toFixed(1)+'%',l.ok+'/'+l.units]))+'<p class="kmnote">* Porcentajes ponderados por precio de venta. El cumplimiento se revisa operación por operación.</p>';
    const t=view.total;
    $('findings').innerHTML='<div class="pad"><p>'+t.below+' de '+(t.units-t.missing)+' ventas con grado tienen down inferior al requerido.</p><p>Diferencia acumulada: <b>'+money(t.gap)+'</b>.</p><p>'+t.missing+' ventas sin grado, excluidas de este análisis.</p><p>Estos son cálculos de los archivos cargados; no una evaluación de riesgo ni una garantía de cobranza.</p></div>';
  }
  function renderInventory(){
    const list=view.active,avg=list.length?Math.round(list.reduce((a,c)=>a+c.days,0)/list.length):0;
    $('invSum').innerHTML=[[list.length,'autos no vendidos'],[avg+' días','promedio en lote'],[list.filter(v=>v.days>60).length,'con más de 60 días']].map(r=>'<div class="inv-tile"><div class="v">'+E(r[0])+'</div><div class="k">'+E(r[1])+'</div></div>').join('');
    $('invList').innerHTML=list.map(c=>'<div class="iv"><div class="im">'+E(c.modelo)+' <span class="ip">'+E(c.anio)+' · '+E(c.stock)+' · '+E(c.estado)+'</span></div><div class="ip">'+money(c.precio)+'</div><div class="days '+(c.days>60?'bad':c.days>40?'mid':'ok')+'">'+c.days+' días</div></div>').join('')||'<p class="pad">Sin autos activos.</p>';
  }
  function renderChart(){
    const max=Math.max(12,...view.weeks),bars=view.weeks.map((v,i)=>{
      const x=45+i*105,y=180-v/max*150;
      return '<rect x="'+x+'" y="'+y+'" width="48" height="'+(180-y)+'" rx="5" fill="#5B8DEF"/><text x="'+(x+24)+'" y="'+(y-8)+'" text-anchor="middle" fill="#E8ECF5">'+v+'</text><text x="'+(x+24)+'" y="205" text-anchor="middle" fill="#8C98B2">Días '+(i*7+1)+'–'+Math.min(31,(i+1)*7)+'</text>';
    }).join('');$('chartBox').innerHTML='<svg viewBox="0 0 560 230" width="100%" role="img" aria-label="Ventas por bloques de siete días">'+bars+'</svg><p class="kmnote">Ventas cerradas del periodo. Los bloques usan días 1–7, 8–14, etc.</p>';
  }
  function importMenu(){
    modal('Importar de Excel','<div class="kmnote"><b>Excel es el programa; OneDrive es una ubicación en la nube.</b> Puedes usar archivos separados. La carga manual ya funciona y se procesa en este navegador; no se envían tus datos a un servidor.</div><h5>Prueba con los archivos ficticios</h5><div class="import-actions">'+['ventas','inventario','grados'].map(t=>'<a class="xls" href="ejemplos/'+t+'_ejemplo.xlsx" download>Descargar '+t+'</a>').join('')+'</div><p class="kmnote">Descarga los tres archivos. Cambia el down de V-001 de 2800 a 3800, guarda y carga ventas: el down total aumenta $1,000 y la comisión $100. Se reemplaza cada conjunto completo, no se agregan filas. Al recargar vuelven los ejemplos.</p><h5>¿Dónde están tus archivos?</h5><div class="import-actions"><button class="addbtn" id="localOption">En mi computadora o carpeta local</button><button class="addbtn" id="cloudOption">OneDrive / SharePoint</button><button class="addbtn" id="unknownOption">No estoy seguro</button></div><div id="importArea" style="margin-top:18px"></div>');
    $('localOption').onclick=localImport;
    $('cloudOption').onclick=()=>{$('importArea').innerHTML='<div class="kmnote"><b>Conexión automática pendiente.</b> La integración real requiere autorización de Microsoft y seleccionar los archivos y hojas. Tener Excel no significa que estén en OneDrive. Para probar hoy, descarga una copia del Excel y usa la carga local. No se ha conectado ninguna cuenta.</div>';};
    $('unknownOption').onclick=()=>{$('importArea').innerHTML='<div class="kmnote">Abre el archivo en Excel → <b>Archivo → Información</b> y revisa la ubicación. Si muestra OneDrive/SharePoint está en la nube; Documentos o Escritorio puede ser una carpeta local. Para actualizar archivos locales automáticamente se necesita un servicio configurado; esta prueba usa carga manual.</div>';};
  }
  function localImport(){
    importState=null;
    $('importArea').innerHTML='<div class="kmnote">Selecciona el conjunto y un archivo. Puedes cargar los tres por separado, en cualquier orden. Los conjuntos que no cargues conservarán sus datos anteriores; sus fuentes aparecen arriba del dashboard.</div><label class="import-label">Tipo de datos<select id="importType"><option value="ventas">Ventas</option><option value="inventario">Inventario</option><option value="grados">Grados A–E</option></select></label><label class="import-label">Archivo Excel<input id="excelFile" type="file" accept=".xlsx,.xls,.csv"></label><div id="fileError" role="alert"></div><div id="mappingArea"></div>';
    $('excelFile').onchange=readFile;
    $('importType').onchange=()=>{if(importState){importState.kind=$('importType').value;mapping();}};
  }
  async function readFile(){
    const f=$('excelFile').files[0];$('mappingArea').innerHTML='';$('fileError').textContent='';importState=null;if(!f)return;
    try{
      if(f.size>10*1024*1024)throw Error('Límite de la demo: 10 MB por archivo.');
      if(!/\.(xlsx|xls|csv)$/i.test(f.name))throw Error('Selecciona un archivo .xlsx, .xls o .csv.');
      if(!window.XLSX)throw Error('No se cargó la librería de Excel. Abre la herramienta desde su carpeta completa.');
      const buffer=await f.arrayBuffer();
      const book=XLSX.read(buffer,{type:'array',cellDates:true});
      importState={book,name:f.name,kind:$('importType').value,sheet:book.SheetNames[0],header:1};mapping();
    }catch(e){$('fileError').textContent='No se pudo leer el archivo: '+e.message;}
  }
  function getRows(){return XLSX.utils.sheet_to_json(importState.book.Sheets[importState.sheet],{header:1,defval:'',blankrows:true,raw:true});}
  function mapping(){
    const s=importState;let rows;
    try{rows=getRows();if(rows.length>5001)throw Error('Límite: 5,000 registros por hoja.');}catch(e){$('mappingArea').textContent=e.message;return;}
    const headers=rows[s.header-1]||[],map=C.autoMap(s.kind,headers);
    $('mappingArea').innerHTML='<h5>Vista previa y columnas</h5><label class="import-label">Hoja<select id="sheetPick">'+s.book.SheetNames.map(n=>'<option '+(n===s.sheet?'selected':'')+'>'+E(n)+'</option>').join('')+'</select></label><label class="import-label">Fila de encabezados<input id="headerRow" type="number" min="1" max="'+Math.max(1,rows.length)+'" value="'+s.header+'"></label><div class="mapping-grid">'+Object.entries(C.fields[s.kind]).map(([k,label])=>'<label class="import-label">'+E(label)+'<select data-field="'+k+'"><option value="-1">Selecciona columna</option>'+headers.map((h,i)=>'<option value="'+i+'" '+(map[k]===i?'selected':'')+'>'+E(h||'Columna '+(i+1))+'</option>').join('')+'</select></label>').join('')+'</div>'+table(headers.map(h=>h||'Sin título'),rows.slice(s.header,s.header+5).map(r=>headers.map((_,i)=>E(r[i] instanceof Date?r[i].toISOString().slice(0,10):r[i]))))+'<div id="validation" role="status" aria-live="polite"></div><button class="report-btn" id="applyImport" style="margin:14px 0 0;width:100%">Validar y aplicar al dashboard</button>';
    $('sheetPick').onchange=()=>{s.sheet=$('sheetPick').value;s.header=1;mapping();};
    $('headerRow').onchange=()=>{s.header=Math.max(1,Math.min(rows.length,Number($('headerRow').value)||1));mapping();};
    document.querySelectorAll('[data-field]').forEach(el=>el.onchange=validate);
    $('applyImport').onclick=()=>{
      const result=validate();if(result.errors.length)return;
      data[s.kind]=result.rows;sources[s.kind]=s.name+' · '+s.sheet;refresh();$('kpiModal').hidden=true;toast(result.rows.length+' registros de '+s.kind+' aplicados.');
    };validate();
  }
  function validate(){
    const s=importState,map=Object.fromEntries([...document.querySelectorAll('[data-field]')].map(el=>[el.dataset.field,Number(el.value)]));
    const result=C.parse(s.kind,getRows(),map,s.header);
    $('applyImport').disabled=!!result.errors.length;
    $('validation').innerHTML=result.errors.length?'<p class="import-error">No se aplicará el archivo: '+result.errors.length+' problemas.</p><ul>'+result.errors.slice(0,12).map(e=>'<li>'+E(e)+'</li>').join('')+'</ul>':'<p class="import-success">'+result.rows.length+' registros válidos. Aplicar reemplaza '+E(s.kind)+'; los otros conjuntos se conservan. Las relaciones con otros archivos se revisan en el dashboard.</p>';
    return result;
  }
  function exportBook(rankingOnly=false){
    if(!window.XLSX){toast('Librería de Excel no disponible.');return;}
    const wb=XLSX.utils.book_new();
    const add=(name,rows)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows.length?rows:[{Nota:'Sin registros'}]),name);
    add('Resumen',[{Periodo:month(),Corte:asOf(),Ventas:view.total.units,Down:view.total.down,Comision:view.total.commission,DownPromedio:view.total.average}]);
    add('Vendedores',view.sellers.map(v=>({Vendedor:v.name,Ventas:v.units,Down:v.down,Comision:v.down*0.1})));
    if(!rankingOnly){add('Ventas',data.ventas);add('Inventario',data.inventario);add('Grados',data.grados);}
    XLSX.writeFile(wb,'centro_ventas_'+month()+'.xlsx');
  }
  function report(){
    const t=view.total;$('reportModal').innerHTML='<div class="rpt-bar"><button id="printReport">Imprimir / guardar PDF</button><button id="closeReport">Cerrar ✕</button></div><div class="rpt"><h1>Reporte de ventas</h1><p>'+E(month())+' · Corte de inventario '+E(asOf())+'</p><p>'+E($('dataStatus').textContent)+'</p><h2>Resumen</h2><p>'+t.units+' ventas · Down '+money(t.down)+' · Comisión '+money(t.commission)+'</p><h2>Vendedores</h2>'+sellerTable()+'<h2>Operaciones pendientes</h2>'+saleTable(view.pending)+'<h2>Revisión postventa</h2><p>'+t.below+' ventas debajo del down requerido · Diferencia '+money(t.gap)+' · '+t.missing+' sin grado.</p><h2>Inventario</h2><p>'+view.active.length+' autos activos · '+view.active.filter(c=>c.days>60).length+' con más de 60 días.</p><p>Meta y comisión son reglas de ejemplo. No hay conexión automática a Excel ni evaluación de crédito.</p></div>';
    $('reportModal').hidden=false;$('closeReport').onclick=()=>{$('reportModal').hidden=true;};$('printReport').onclick=()=>window.print();
  }
  $('importExcel').onclick=importMenu;
  $('xlsTop').onclick=()=>exportBook();$('xlsLb').onclick=()=>exportBook(true);$('reportBtn').onclick=report;
  $('addCar').textContent='Importar inventario';$('addCar').onclick=()=>{importMenu();localImport();$('importType').value='inventario';};
  $('period').onchange=()=>{if(month())refresh();};$('asOf').onchange=()=>{if(asOf())refresh();};
  $('resetDemo').onclick=()=>{data=structuredClone(window.DealerSamples);sources={ventas:'Ejemplo',inventario:'Ejemplo',grados:'Ejemplo'};$('period').value='2026-10';$('asOf').value='2026-10-14';refresh();toast('Datos ficticios restaurados.');};
  refresh();
})();

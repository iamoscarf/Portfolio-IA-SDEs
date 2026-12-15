(function(root){
  'use strict';
  const fields = {
    ventas: {id:'ID operación',fecha:'Fecha',vendedor:'Vendedor',stock:'Stock',precio:'Precio',down:'Down',estado:'Estado'},
    inventario: {stock:'Stock',modelo:'Modelo',anio:'Año',precio:'Precio',entrada:'Fecha entrada',estado:'Estado'},
    grados: {id:'ID operación',grado:'Grado',requerido:'Down requerido (%)'}
  };
  const norm = v => String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function number(v){
    if(typeof v==='number' && Number.isFinite(v)) return v;
    let s=String(v??'').trim().replace(/[$%\s]/g,'');
    if(!s) throw Error('valor numérico vacío');
    if(s.includes(',') && s.includes('.')) s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
    else if(s.includes(',')) s=/^\d{1,3}(,\d{3})+$/.test(s)?s.replace(/,/g,''):s.replace(',','.');
    if(!/^-?\d+(\.\d+)?$/.test(s)) throw Error('número inválido: '+String(v));
    const n=Number(s); if(!Number.isFinite(n)||n<0)throw Error('se requiere un número positivo o cero'); return n;
  }
  function date(v){
    let d;
    if(v instanceof Date) d=new Date(Date.UTC(v.getFullYear(),v.getMonth(),v.getDate()));
    else if(typeof v==='number') d=new Date(Date.UTC(1899,11,30)+Math.floor(v)*86400000);
    else {
      const s=String(v??'').trim();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('fecha: usa una celda de fecha de Excel o AAAA-MM-DD');
      d=new Date(s+'T00:00:00Z'); if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error('fecha inexistente');
    }
    if(!Number.isFinite(d.getTime()))throw Error('fecha inválida');return d.toISOString().slice(0,10);
  }
  function autoMap(type,headers){
    const aliases={id:['id','idoperacion','idventa','operacion'],fecha:['fecha','fechaventa'],stock:['stock','numerostock','vin'],down:['down','enganche','downpayment'],anio:['ano','anio','year'],entrada:['fechaentrada','entrada','fechadeingreso'],requerido:['downrequerido','downrequeridopct','downrequerido','porcentajerequerido']};
    return Object.fromEntries(Object.entries(fields[type]).map(([k,label])=>[k,headers.findIndex(h=>[norm(label),k,...(aliases[k]||[])].includes(norm(h)))]));
  }
  function parse(type,rows,map,start=1){
    const errors=[],result=[],seen=new Set();
    for(const k of Object.keys(fields[type]))if(map[k]==null||Number(map[k])<0)errors.push('Selecciona la columna '+fields[type][k]);
    if(new Set(Object.values(map).map(Number)).size!==Object.keys(fields[type]).length)errors.push('Cada campo debe usar una columna diferente.');
    if(errors.length)return {rows:[],errors};
    rows.slice(start).forEach((row,idx)=>{
      if(!row.some(v=>v!=null&&String(v).trim()!==''))return;
      try{
        const r={};for(const [k,label]of Object.entries(fields[type])){
          const v=row[Number(map[k])];if(v==null||String(v).trim()==='')throw Error(label+': celda vacía');r[k]=v;
        }
        const key=type==='inventario'?'stock':'id';r[key]=String(r[key]).trim();
        if(seen.has(r[key]))throw Error('ID duplicado: '+r[key]);seen.add(r[key]);
        if(type==='ventas'){
          r.stock=String(r.stock).trim();r.vendedor=String(r.vendedor).trim();r.fecha=date(r.fecha);
          ['precio','down'].forEach(k=>r[k]=number(r[k]));if(r.precio<=0)throw Error('Precio debe ser mayor que cero');if(r.down>r.precio)throw Error('Down supera el precio');
          const st=norm(r.estado);r.estado={vendida:'Vendida',vendido:'Vendida',cerrada:'Vendida',negociacion:'Negociación',porcerrar:'Por cerrar'}[st];
          if(!r.estado)throw Error('Estado: Vendida, Negociación o Por cerrar');
        }else if(type==='inventario'){
          r.modelo=String(r.modelo).trim();r.anio=number(r.anio);if(!Number.isInteger(r.anio)||r.anio<1900||r.anio>2100)throw Error('Año inválido');
          r.precio=number(r.precio);r.entrada=date(r.entrada);
          r.estado={disponible:'Disponible',reservado:'Reservado',reservada:'Reservado',vendido:'Vendido',vendida:'Vendido'}[norm(r.estado)];if(!r.estado)throw Error('Estado: Disponible, Reservado o Vendido');
        }else{
          r.grado=String(r.grado).trim().toUpperCase();if(!/^[A-E]$/.test(r.grado))throw Error('Grado debe ser A, B, C, D o E');
          const pct=String(r.requerido).includes('%');r.requerido=number(r.requerido);if(!pct&&r.requerido>0&&r.requerido<=1)r.requerido*=100;
          if(r.requerido>100)throw Error('Porcentaje supera 100%');
        }
        result.push(r);
      }catch(e){errors.push('Fila '+(start+idx+1)+': '+e.message);}
    });
    if(!result.length&&!errors.length)errors.push('No hay registros debajo de los encabezados.');
    return {rows:result,errors};
  }
  function summarize(data,month,asOf){
    const sales=(data.ventas||[]).filter(v=>v.fecha.startsWith(month));
    const sold=sales.filter(v=>v.estado==='Vendida'),pending=sales.filter(v=>v.estado!=='Vendida');
    const gradeMap=new Map((data.grados||[]).map(r=>[r.id,r]));
    const total={units:sold.length,down:0,commission:0,average:0,pending:pending.length,pendingValue:0,missing:0,below:0,gap:0};
    const sellers=new Map(),levels={},weeks=[0,0,0,0,0];
    sold.forEach(v=>{
      total.down+=v.down;weeks[Math.min(4,Math.floor((Number(v.fecha.slice(8))-1)/7))]++;
      if(!sellers.has(v.vendedor))sellers.set(v.vendedor,{name:v.vendedor,units:0,down:0,graded:0,ok:0,tiers:[0,0,0,0,0],deals:[]});
      const person=sellers.get(v.vendedor);person.units++;person.down+=v.down;person.deals.push(v);
      const g=gradeMap.get(v.id);if(!g){total.missing++;return;}
      const required=v.precio*g.requerido/100, ok=v.down+0.005>=required;
      person.graded++;person.ok+=Number(ok);person.tiers[g.grado.charCodeAt(0)-65]++;
      if(!levels[g.grado])levels[g.grado]={grade:g.grado,units:0,ok:0,required:0,collected:0,price:0};
      const l=levels[g.grado];l.units++;l.ok+=Number(ok);l.required+=required;l.collected+=v.down;l.price+=v.precio;
      if(!ok){total.below++;total.gap+=required-v.down;}
    });
    total.commission=total.down*0.1;total.average=total.units?total.down/total.units:0;
    total.pendingValue=pending.reduce((a,v)=>a+v.precio,0);
    const active=(data.inventario||[]).filter(v=>v.estado!=='Vendido').map(v=>({...v,days:Math.max(0,Math.floor((Date.parse(asOf)-Date.parse(v.entrada))/86400000))}));
    const warnings=[];
    if(total.missing)warnings.push(total.missing+' ventas sin grado: se excluyen del análisis por nivel.');
    const stockSet=new Set((data.inventario||[]).map(v=>v.stock));
    const unmatched=sales.filter(v=>!stockSet.has(v.stock)).length;if(unmatched)warnings.push(unmatched+' operaciones sin stock coincidente en inventario.');
    return {total,sold,pending,sellers:[...sellers.values()].sort((a,b)=>b.units-a.units),levels:Object.values(levels).sort((a,b)=>a.grade.localeCompare(b.grade)),weeks,active,warnings};
  }
  const api={fields,norm,esc,number,date,autoMap,parse,summarize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DealerCore=api;
})(typeof window!=='undefined'?window:globalThis);

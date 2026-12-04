import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {seed,validate,move,begin,decide} from './engine.js';
import './style.css';

const KEY='fluxokit.steps.v1';
const roles=['Solicitação','Aprovação','Conclusão'];
function initial(){
  try{
    const x=JSON.parse(localStorage.getItem(KEY));
    if(Array.isArray(x)&&x.length<=60&&x.every(s=>s&&['id','name','team'].every(k=>typeof s[k]==='string')&&roles.includes(s.kind))&&new Set(x.map(s=>s.id)).size===x.length) return x;
  }catch{}
  return seed;
}
function App(){
  const [steps,setSteps]=useState(initial);
  const [edit,setEdit]=useState(null);
  const [run,setRun]=useState(null);
  const [reason,setReason]=useState('');
  const [drag,setDrag]=useState(null);
  const [warning,setWarning]=useState(false);
  const [tab,setTab]=useState('edit');
  const errors=validate(steps);
  function change(x){setSteps(x);try{localStorage.setItem(KEY,JSON.stringify(x));}catch{}}
  function save(e){
    e.preventDefault();
    if(!edit.name.trim()||!edit.team.trim())return;
    const row={...edit,name:edit.name.trim(),team:edit.team.trim()};
    if(row.id)change(steps.map(s=>s.id===row.id?row:s));
    else {const idx=steps.findIndex(s=>s.kind==='Conclusão');const next=[...steps];next.splice(idx<0?steps.length:idx,0,{...row,id:crypto.randomUUID?.()??String(Date.now())});change(next);}
    setEdit(null);
  }
  function start(){const next=begin(steps);if(!next){setWarning(true);return;}setReason('');setRun(next);setTab('run');}
  const current=run?.steps[run.index];
  return <><header><div className="brand"><span className="logo" aria-hidden="true">⌘</span> FluxoKit <small>LAB</small></div><span className="top-label">DEMO • DADOS FICTÍCIOS</span></header>
  <main>
    <section className="intro"><div className="eyebrow">WORKSPACE / OPERAÇÕES</div><h1>Fluxos de aprovação</h1><p>Desenhe o processo. Teste as decisões antes de colocar em produção.</p></section>
    <nav aria-label="Áreas"><button className={tab==='edit'?'active':''} aria-pressed={tab==='edit'} onClick={()=>setTab('edit')}>Editor de fluxo</button><button className={tab==='run'?'active':''} aria-pressed={tab==='run'} onClick={()=>setTab('run')}>Simulação</button></nav>
    {tab==='edit'?<div className="grid"><section className="panel"><div className="panel-head"><div><p className="eyebrow">FLUXO 01</p><h2>Solicitação fiscal</h2></div><button className="primary" onClick={start}>Simular fluxo</button></div>
    <p className="muted">Arraste pelo ícone ou use os botões de ordem.</p>
    <ol className="steps">{steps.map((s,i)=><li key={s.id} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag!==null)change(move(steps,drag,i));setDrag(null)}}>
       <span className="grip" draggable onDragStart={e=>{setDrag(i);e.dataTransfer.setData('text/plain',s.id);e.dataTransfer.effectAllowed='move'}} onDragEnd={()=>setDrag(null)} aria-hidden="true">⠿</span>
       <span className="number">{String(i+1).padStart(2,'0')}</span><div className="step-main"><strong>{s.name}</strong><span>{s.team} · {s.kind}</span></div>
       <div className="step-actions"><button className="icon" title="Subir" aria-label={'Subir '+s.name} disabled={!i} onClick={()=>change(move(steps,i,i-1))}>↑</button><button className="icon" title="Descer" aria-label={'Descer '+s.name} disabled={i===steps.length-1} onClick={()=>change(move(steps,i,i+1))}>↓</button><button className="subtle" onClick={()=>setEdit({...s})} aria-label={'Editar '+s.name}>Editar</button></div>
    </li>)}</ol>
    <button className="outline" disabled={steps.length>=60} onClick={()=>setEdit({name:'',team:'',kind:'Aprovação'})}>+ Nova etapa</button></section>
    <aside className="panel sidebar"><p className="eyebrow">VALIDAÇÃO</p><h2>{errors.length?'Fluxo com pendências':'Pronto para simular'}</h2>{errors.length?<ul className={'errors '+(warning?'highlight':'')} aria-live="polite">{errors.map(x=><li key={x}>{x}</li>)}</ul>:<p className="good" role="status">Todas as regras do fluxo foram atendidas.</p>}<hr/><p className="muted">Cada fluxo tem uma solicitação inicial, pelo menos uma aprovação e uma conclusão.</p><p className="muted">As mudanças no editor ficam salvas neste navegador. A simulação não envia nada a ninguém.</p><button className="outline" onClick={()=>{change(seed);setWarning(false);setEdit(null)}}>Restaurar exemplo</button></aside></div>
    : <div className="grid"><section className="panel"><div className="panel-head"><div><p className="eyebrow">TESTE LOCAL</p><h2>Simulação fiscal</h2></div>{run&&<button className="outline" onClick={start} disabled={errors.length>0}>Nova simulação</button>}</div>
    {!run?<><p className="muted">Execute o fluxo de exemplo ou edite as etapas antes de começar.</p><button className="primary" onClick={start} disabled={errors.length>0}>Iniciar simulação</button></>:run.status==='pending'?<><span className="badge">AGUARDANDO {current.team.toLocaleUpperCase('pt-BR')}</span><h3>{current.name}</h3><p className="muted">Solicitação fictícia: correção do centro de custo da nota NF-1042.</p>
    <label htmlFor="reason">Motivo da rejeição</label><textarea id="reason" value={reason} maxLength={300} onChange={e=>setReason(e.target.value)} placeholder="Obrigatório apenas se rejeitar"/>
    <div className="row"><button className="primary" onClick={()=>{setRun(decide(run,true));setReason('')}}>Aprovar etapa</button><button className="danger" disabled={!reason.trim()} onClick={()=>setRun(decide(run,false,reason))}>Rejeitar</button></div></>:<div className={'result '+run.status} role="status"><h3>{run.status==='complete'?'Solicitação aprovada':'Solicitação rejeitada'}</h3><p>{run.status==='complete'?'Todas as etapas foram aprovadas e o fluxo foi concluído.':'O fluxo encerrou na primeira rejeição. O motivo aparece no histórico.'}</p></div>}
    </section><aside className="panel sidebar"><p className="eyebrow">AUDITORIA DA DEMO</p><h2>Histórico</h2>{run?<ol className="history">{run.history.map((h,i)=><li key={i}><strong>{h.action}</strong><p>{h.step.name} · {h.step.team}</p>{h.reason&&<p>{h.reason}</p>}</li>)}</ol>:<p className="muted">As decisões da simulação aparecem aqui.</p>}</aside></div>}
    {edit&&<div className="overlay"><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="edit-title" onKeyDown={e=>{if(e.key==='Escape')setEdit(null)}}><div className="panel-head"><h2 id="edit-title">{edit.id?'Editar etapa':'Nova etapa'}</h2><button className="outline" onClick={()=>setEdit(null)}>Fechar</button></div><form onSubmit={save}><label>Nome<input autoFocus required maxLength={80} value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label><label>Responsável<input required maxLength={45} value={edit.team} onChange={e=>setEdit({...edit,team:e.target.value})}/></label><label>Tipo<select value={edit.kind} onChange={e=>setEdit({...edit,kind:e.target.value})}>{roles.map(role=><option key={role}>{role}</option>)}</select></label><div className="row"><button className="primary">Salvar etapa</button>{edit.id&&<button type="button" className="danger" onClick={()=>{change(steps.filter(s=>s.id!==edit.id));setEdit(null)}}>Remover</button>}</div></form></section></div>}
    <footer>FLUXOKIT / PROTÓTIPO 01 <span>EDITOR E SIMULADOR DE APROVAÇÕES</span></footer>
  </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);

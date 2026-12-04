export const seed = [
  {id:'request', name:'Abrir solicitação', team:'Solicitante', kind:'Solicitação'},
  {id:'fiscal', name:'Conferir documentação', team:'Fiscal', kind:'Aprovação'},
  {id:'finance', name:'Autorizar lançamento', team:'Financeiro', kind:'Aprovação'},
  {id:'finish', name:'Registrar conclusão', team:'Sistema', kind:'Conclusão'},
];
export function validate(steps) {
  const errors = [];
  if(steps[0]?.kind !== 'Solicitação' || steps.filter(s=>s.kind==='Solicitação').length!==1) errors.push('O fluxo precisa começar com uma única solicitação.');
  if(steps.at(-1)?.kind !== 'Conclusão' || steps.filter(s=>s.kind==='Conclusão').length!==1) errors.push('O fluxo precisa terminar com uma única conclusão.');
  if(!steps.some(s=>s.kind==='Aprovação')) errors.push('Adicione pelo menos uma etapa de aprovação.');
  if(steps.some(s=>!s.name.trim()||!s.team.trim())) errors.push('Preencha o nome e o responsável de todas as etapas.');
  return errors;
}
export function move(steps, source, target) {
  if(source===target||source<0||target<0||source>=steps.length||target>=steps.length) return steps;
  const copy=[...steps]; copy.splice(target,0,...copy.splice(source,1)); return copy;
}
export function begin(steps) {
  if(validate(steps).length) return null;
  const stepsCopy=steps.map(s=>({...s}));
  return {steps:stepsCopy,index:1,status:'pending',history:[{step:stepsCopy[0],action:'Solicitação aberta'}]};
}
export function decide(run, approved, reason='') {
  if(!run||run.status!=='pending') return run;
  const step=run.steps[run.index];
  if(!approved&&!reason.trim()) return run;
  const history=[...run.history,{step,action:approved?'Aprovado':'Rejeitado',reason:approved?'':reason.trim()}];
  if(!approved) return {...run,history,status:'rejected'};
  const index=run.index+1;
  if(run.steps[index]?.kind==='Conclusão') return {...run,index,history:[...history,{step:run.steps[index],action:'Fluxo concluído'}],status:'complete'};
  return {...run,index,history};
}

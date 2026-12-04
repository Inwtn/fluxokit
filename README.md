# FluxoKit

Editor visual de fluxos de aprovação para operações de ERP. A demo usa uma solicitação fiscal fictícia e não envia dados a nenhum serviço.

## Demo

![FluxoKit em ação: edição, aprovação fiscal e financeira e histórico final](docs/fluxokit-demo.gif)

[Abrir a demo no GitHub Pages](https://inwtn.github.io/fluxokit/).

## Experimente
1. No editor, crie uma etapa ou altere o responsável de uma etapa existente.
2. Reordene por arrastar e soltar ou pelos botões de ordem. A validação acusa início ou conclusão ausentes, duplicados ou fora de posição.
3. Clique em **Simular fluxo**. Experimente aprovar todas as etapas e, numa nova simulação, rejeitar uma etapa com justificativa.
4. Confira o histórico. As alterações no editor ficam salvas no navegador.

## Desenvolvimento
Requisitos: Node.js 22.12+ (ou 24 LTS) e npm.

```sh
npm ci
npm test
npm run dev
```

`npm run build` gera a versão estática em `dist/`. Para publicar no GitHub Pages, selecione **GitHub Actions** em **Settings → Pages**, então execute o workflow **Demo no GitHub Pages**. Confira as permissões de publicação do repositório.

`src/engine.js` é o motor de regras, isolado da interface. Hoje o fluxo é linear e o histórico é apenas de simulação, não uma trilha de auditoria de produção. Não há backend ou IA. Próxima etapa: API Laravel para persistir fluxos e versões, controle de acesso, trilha de auditoria e, só depois, assistência por chat com validação antes de aplicar mudanças.

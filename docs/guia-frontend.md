# LEX — Guia de colaboração frontend

## Objetivo e ponto de partida

Construir uma interface educacional que exponha os fluxos reais do LEX, reutilizando as regras e os cálculos do backend. Consulte o [README](../README.md), [integração web](integracao-web.md), [identidade visual](identidade-visual.md) e [andamento](andamento.md).

O plano original previa duas iniciativas de interface. Sem desenvolvimento verificável do Plano A, o desenvolvedor ativou o Plano B. O backend do checkpoint `94175c2cd8699450f67e037410c014900d2d9511` oferece 64 endpoints HTTP. O 13A publicado em `b010005` integra 17 endpoints de autenticação, empresas e calendário. O 13B publicado em `ab1768f` adiciona 23 contratos de plano, abertura, escrituração, relatórios e PDFs. O 13C adiciona 22 contratos operacionais e de auditoria, totalizando 62. [Inventário e evidências](../frontend/README.md)

| Plano | Responsável | Branch |
|---|---|---|
| A | Colaborador frontend | `feat/frontend-colaborador` |
| B (ativo) | Desenvolvedor principal, com Codex | `feat/frontend-contingencia` |

O Plano B usa React 19.3.1, TypeScript 6.0.3, Vite 8.4.0, React Router 8.5.3, TanStack Query 5.108.4 e Lucide React 1.84.0. A interface reutiliza a API Spring, os serviços contábeis e a sessão no servidor. O Vite encaminha `/api` localmente na mesma origem. A distribuição prevista serve o build estático em uma origem HTTPS com o backend. [Instalação e versões](../frontend/README.md)

A `main` conserva o checkpoint estável do backend durante o trabalho na branch do Plano B. A integração definitiva deve considerar cobertura dos requisitos obrigatórios, fluxos com dados persistidos, acessibilidade, estabilidade e prontidão para implantação.

## Identidade visual obrigatória

Seguir a identidade aprovada, com azul-marinho na navegação, creme como fundo principal, dourado como acento e Inter na interface. A variante positiva transparente segue a assinatura principal para superfícies claras. Na sidebar e no painel mobile, a versão monocromática negativa em creme prevista na página 8 usa fundo transparente e suavização de bordas. A largura visível da assinatura respeita o mínimo digital de 180 px. A matriz vetorial e o favicon simplificado ainda precisam de preparação e validação. [Manual aprovado, versão acadêmica 1.0](Manual_Identidade_Visual_LEX.pdf) · [Origem e regras de aplicação](identidade-visual.md#variantes-transparentes-de-interface)

## Divisão de responsabilidades proposta

| Frontend | Backend / integração compartilhada |
|---|---|
| Layout, navegação, fragmentos e estilos | Autenticação e autorização por empresa |
| Formulários, tabelas, filtros e feedback | Controllers, DTOs e contratos HTTP |
| Estados de interface e acessibilidade | Cálculos, persistência, numeração e transações |
| Protótipos com fixtures fictícias | Testes de regras e isolamento |
| Testes de navegação e responsividade | Revisão de contratos e testes ponta a ponta em conjunto |

## Ordem de implementação

| Prioridade | Tela / fluxo | Critério de entrega |
|---|---|---|
| P0 | Layout base, login e seleção de empresa | Contexto visível, navegação por teclado, acesso real quando segurança estiver pronta |
| P0 | Plano de contas, exercícios e períodos | Seleção válida, identificação do período aberto/encerrado |
| P0 | Lançamento, partidas, confirmação e estorno | Rascunho persistido, totais, confirmação real e retorno do número; estorno referenciado |
| P0 | Saldos iniciais | Entrada por conta, natureza, valor e validação do equilíbrio |
| P0 | Diário, Razão, Balancete, BP e DRE | Filtros, totais, estados vazios, dados reais e exportação quando disponível |
| P1 | Fechamento | Exibir pendências, confirmar ação e apresentar referências do encerramento |
| P1 | Estoque, ativos e depreciação | Integrar contratos quando os módulos estiverem disponíveis |
| P1 | Histórico e PDFs | Referências, filtros, acesso autorizado e documentos completos |

P0/P1 definem ordem de trabalho, não dispensam requisitos acadêmicos. Começar pelo layout e componentes compartilhados, sem aguardar todos os serviços operacionais.

## Estrutura do frontend

```text
frontend/
├── src/
│   ├── app/            # rotas e configuração de consultas
│   ├── features/       # sessão, empresas e calendário
│   ├── layouts/        # sidebar e navegação responsiva
│   ├── components/     # controles e feedback compartilhados
│   ├── styles/         # tokens e estilos responsivos
│   └── lib/            # cliente HTTP e formatação
└── e2e/                # cenários Playwright reais e simulados
```

O menu em telas compactas usa diálogo nativo. O contexto começa recolhido e resume empresa, exercício, competência e seus estados. A seleção é a mesma usada pelos controles expandidos e desktop. Os componentes compartilhados devem sustentar as próximas telas.

## Integração e segurança

- O servidor obtém a identidade pelo principal autenticado; `usuarioId` do navegador não comprova identidade. Toda consulta e alteração depende de autorização efetiva por empresa e recurso.
- A interface usa a sessão do servidor e CSRF. O cliente HTTP obtém o cabeçalho de CSRF informado pela API e renova o token após transições da sessão. O cache privado em memória é descartado no logout e na troca de usuário.
- Dados monetários devem preservar exatidão; alinhar serialização decimal com os DTOs efetivos. Não converter valores para ponto flutuante e usá-los como cálculo autoritativo. O servidor revalida toda entrada.
- Mostrar erros de validação úteis e tratar sessão expirada, acesso negado, recurso ausente e conflitos de estado. Não expor SQL, stack traces ou dados de outras empresas.
- Mostrar estados de carregamento e impedir envios duplicados enquanto a solicitação estiver pendente, sem substituir garantias transacionais do backend.
- Não gravar senhas, tokens ou informações contábeis reais em fixtures, localStorage ou arquivos versionados.

## Fluxo de Git

Partir da `main` atualizada quando o trabalho de interface for iniciado. Coordenar alterações em `pom.xml`, configuração de segurança, DTOs e controllers. Manter commits focados e revisar a integração com o responsável. Não executar comandos destrutivos, reescrever a main nem aplicar migrations em bancos compartilhados.

## Definição de pronto para cada tela

- Layout responsivo, coerente com a identidade oficial e com as extensões técnicas validadas para a interface.
- Operação por teclado, foco e labels adequados; mensagens de erro e estados vazios.
- Dados de teste fictícios identificados enquanto não houver API.
- Contrato real integrado e testado para que a tela seja considerada funcional.
- Autorização validada no servidor; nenhum dado de outra empresa exposto.
- Operações que alteram dados respeitam estados contábeis, períodos, abertura e estorno.
- Revisão do diff e testes relevantes concluídos; pendências documentadas.

## Revisão do 13A

Typecheck, lint e build passaram. O Vitest aprovou 21 testes e o Playwright aprovou três cenários, um com a API real e dois simulados. O npm audit reportou zero vulnerabilidades nessa execução. A cobertura dirigida inclui reflow, teclado, foco no painel mobile, troca de contexto, estados empresariais e fluxos de sessão. [Comandos e limitações](../frontend/README.md)

## Revisão do 13B

A revisão de 29/11/2026 aprovou typecheck, lint, build, 26 testes Vitest e seis testes Playwright. Os cenários reais usaram PostgreSQL isolado e conferiram cinco relatórios e sete downloads nos seis endpoints PDF. A leitura de números contábeis preserva o token JSON exato e usa UUID para referências. [Contratos e evidências](../frontend/README.md)

## Decisões ainda abertas

## Revisão final de IHC e acessibilidade

O 13D organizou os formulários de estoque e suas confirmações, destacou valores oficiais na ficha de patrimônio e separou o resumo dos diagnósticos da tabela de conciliação. Os filtros de auditoria usam descrições associadas a códigos reais. A hierarquia das tabelas foi preservada e a rolagem horizontal é operável pelo teclado quando o conteúdo excede a largura.

A avaliação dirigida verificou reflow, contraste automatizado, rótulos, seleção, foco, feedback, navegação mobile e interação com diálogos em telas representativas. A referência foi WCAG 2.2 AA. Testes com tecnologias assistivas, avaliação manual de todos os critérios e estudo com usuários ainda são necessários para uma conclusão de conformidade. Indicadores na visão geral continuam opcionais. [Cobertura e resultados](../frontend/README.md#13d--validação-final)

A hospedagem local em mesma origem HTTPS foi definida para o teste acadêmico. O 14A incorpora os estáticos do Vite ao JAR e restringe o fallback às rotas de navegação. A implantação efetiva, o preparo da demonstração e a avaliação acadêmica integral permanecem pendentes. [Empacotamento e produção](producao.md)

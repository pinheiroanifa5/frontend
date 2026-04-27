# Portal Perito - Code Review Tecnico

> Documento de revisao tecnica completo para aprendizagem e referencia.
> Escrito como se fosse entregue a um programador junior que vai manter este sistema.

---

## 1. ARQUITETURA GERAL

```
Browser (Cliente)
    |
    v
[ Next.js 16 - App Router ]
    |
    +-- /                       -> Login (page.tsx)
    +-- /dashboard              -> Dashboard Home (page.tsx)
    +-- /dashboard/novo-processo -> Wizard 6 passos (WizardShell)
    +-- /dashboard/processos    -> Lista de processos (page.tsx)
    +-- /dashboard/processo/[id] -> Detalhe de processo (page.tsx)
    |
    v
[ localStorage ]  <-- Persiste: user, processes[], wizard_draft
```

### Porque Next.js com App Router?

O **App Router** (pasta `app/`) e o sistema de routing moderno do Next.js. Cada pasta dentro de `app/` cria automaticamente uma rota:

```
src/app/page.tsx                -> http://localhost:3000/
src/app/dashboard/page.tsx      -> http://localhost:3000/dashboard
src/app/dashboard/processos/    -> http://localhost:3000/dashboard/processos
src/app/dashboard/processo/[id] -> http://localhost:3000/dashboard/processo/123
```

O `[id]` e uma **rota dinamica** -- o Next.js cria uma pagina para cada valor de `id`.

### O que significa "use client"?

No Next.js, por defeito, os componentes sao **Server Components** (correm no servidor). Quando precisamos de interatividade no browser (estados, cliques, localStorage), colocamos `"use client"` no topo do ficheiro. **Todos os nossos ficheiros usam "use client"** porque o sistema e interativo.

---

## 2. DESIGN SYSTEM E STACK TECNOLOGICA

### Tecnologias usadas

| Tecnologia | Funcao | Porque foi escolhida |
|------------|--------|----------------------|
| **Next.js 16** | Framework React com SSR/SSG | Routing automatico, optimizacao de performance |
| **TypeScript** | Tipagem estatica | Previne erros, autocomplete no IDE |
| **Tailwind CSS** | Estilos utility-first | Desenvolvimento rapido, sem CSS custom |
| **shadcn/ui** | Componentes UI | Componentes profissionais, customizaveis |
| **Lucide React** | Icones | Icones leves, consistentes, tree-shakable |
| **Framer Motion** | Animacoes | Animacoes declarativas no React |
| **Sonner** | Notificacoes toast | Feedback visual elegante ao utilizador |
| **html2pdf.js** | Geracao de PDF | Converte HTML em ficheiro PDF real |

### Design Tokens (Cores IMPAR)

```
Primaria:  #D32F2F  (vermelho IMPAR - botoes, destaques)
Hover:     #B71C1C  (vermelho escuro - hover dos botoes)
Active:    #9A1717  (vermelho muito escuro - estado pressed)
Light:     #EF5350  (vermelho claro - backgrounds suaves)
Neutro:    slate/gray  (textos, bordas, backgrounds)

REGRA: Nao usar azul no sistema (decisao do cliente)
```

---

## 3. CONCEITOS FUNDAMENTAIS DE PROGRAMACAO

### 3.1 Componentes React e Props

Um componente React e uma **funcao que devolve JSX** (HTML com superpoderes):

```tsx
// Isto e um componente. Recebe "props" (dados de entrada).
interface StepProps {
  data: WizardData;                              // Dados actuais
  updateData: (updates: Partial<WizardData>) => void;  // Funcao para actualizar
}

export default function StepAudicoes({ data, updateData }: StepProps) {
  // O componente devolve JSX (HTML)
  return <div>...</div>;
}
```

**Regra fundamental**: Dados fluem de PAI para FILHO (top-down). O pai (WizardShell) tem o estado, e passa-o aos filhos (Steps) via props.

### 3.2 Estado (useState)

O `useState` cria uma variavel que, quando muda, **re-renderiza o componente**:

```tsx
const [currentStep, setCurrentStep] = useState(0);
//      ^ valor       ^ funcao para mudar    ^ valor inicial

// Quando chamamos setCurrentStep(1), o React:
// 1. Actualiza o valor para 1
// 2. Re-renderiza o componente com o novo valor
// 3. O DOM (HTML) actualiza-se automaticamente
```

### 3.3 Efeitos (useEffect)

O `useEffect` executa codigo **depois do render** -- perfeito para localStorage, APIs, etc:

```tsx
// Este efeito corre UMA VEZ quando o componente monta ([] vazio)
useEffect(() => {
  const draft = localStorage.getItem("wizard_draft");
  if (draft) {
    setData(JSON.parse(draft));  // Restaura rascunho guardado
  }
}, []);  // <-- Array de dependencias vazio = corre so 1 vez

// Este efeito corre SEMPRE que `data` muda
useEffect(() => {
  const timer = setTimeout(() => {
    localStorage.setItem("wizard_draft", JSON.stringify(data));
  }, 500);                                   // Debounce de 500ms
  return () => clearTimeout(timer);          // Cleanup
}, [data]);  // <-- Corre quando `data` muda
```

**O debounce** (500ms) evita guardar no localStorage a cada tecla pressionada. Espera 500ms de "silencio" antes de guardar.

### 3.4 useCallback (Memoizacao de funcoes)

O `useCallback` memoriza uma funcao para que nao seja recriada em cada render:

```tsx
// SEM useCallback: updateData e recriada em CADA render
const updateData = (updates) => { setData(prev => ({...prev, ...updates})) };

// COM useCallback: updateData e criada UMA VEZ e reutilizada
const updateData = useCallback((updates: Partial<WizardData>) => {
  setData((prev) => ({ ...prev, ...updates }));
}, []);  // [] = nunca muda
```

**Porque importa?** Porque os componentes filhos (Steps) recebem `updateData` como prop. Se a funcao mudasse em cada render, os filhos re-renderizavam desnecessariamente.

### 3.5 Spread Operator e Imutabilidade

Em React, **nunca** se muda o estado directamente. Cria-se sempre uma copia nova:

```tsx
// ERRADO (mutacao directa):
data.condutores.push(novoCondutor);  // Nao funciona em React!

// CORRECTO (imutavel -- cria array novo):
updateData({
  condutores: [...data.condutores, novoCondutor],
  //           ^^^ copia todos os existentes, adiciona o novo
});

// Para actualizar um item especifico:
condutores: data.condutores.map((c) =>
  c.id === id ? { ...c, [field]: value } : c
  //            ^^^ cria copia do objecto com o campo alterado
)
```

### 3.6 Partial<T> (TypeScript)

`Partial<WizardData>` torna TODOS os campos opcionais. Assim podemos actualizar so 1 campo:

```tsx
// WizardData tem 30+ campos obrigatorios
// Partial<WizardData> permite enviar so o que mudou:
updateData({ numeroProcesso: "PRO-001" });
// Em vez de enviar os 30+ campos todos
```

### 3.7 Computed Properties (Dynamic Keys)

O `[field]: value` permite usar uma variavel como nome de campo:

```tsx
const updateCondutor = (id: string, field: keyof Condutor, value: string) => {
  // field pode ser "nome", "idade", "morada", etc.
  // { [field]: value } cria { nome: "Joao" } ou { idade: "35" }
  condutores.map(c => c.id === id ? { ...c, [field]: value } : c)
};
```

---

## 4. FLUXO DE DADOS (DATA FLOW)

### 4.1 Fluxo completo do Login ao Processo guardado

```
1. LOGIN
   page.tsx -> handleLogin()
   -> Valida email @impar.cv
   -> setUser({ email, role, nome }) -> localStorage["portal_perito_user"]
   -> router.push("/dashboard")

2. DASHBOARD LAYOUT (guard)
   layout.tsx -> useEffect
   -> getUser() le de localStorage
   -> Se null: redireciona para login
   -> Se ok: renderiza header + sidebar + children

3. WIZARD (novo processo)
   wizard-shell.tsx -> Orquestra 6 Steps
   -> Estado central: data (WizardData)
   -> Cada Step recebe: { data, updateData }
   -> Auto-save: useEffect salva rascunho a cada 500ms
   -> Navegacao: currentStep (0-5)

4. GUARDAR PROCESSO
   handleSave()
   -> Cria objecto Process com todos os dados
   -> Le processes[] de localStorage
   -> Faz push do novo processo
   -> Guarda de volta em localStorage
   -> Remove wizard_draft
   -> Redireciona para /dashboard/processos

5. VISUALIZAR PROCESSO
   processo/[id]/page.tsx
   -> Le processes[] de localStorage
   -> Encontra por id: processes.find(p => p.id === Number(params.id))
   -> Renderiza dados em modo leitura
```

### 4.2 Fluxo de dados dentro de um Step

```
WizardShell (pai)
    |
    | data={data}              <- Todo o WizardData
    | updateData={updateData}  <- Funcao para actualizar
    |
    v
StepDadosPreliminares (filho)
    |
    | O utilizador escreve no Input de matricula
    | onChange -> updateVeiculo(idx, "matricula", "AB-12-CD")
    |         -> updateData({ veiculos: [...novos veiculos] })
    |
    v
WizardShell.setData(prev => ({...prev, ...updates}))
    |
    | React detecta que `data` mudou
    | Re-renderiza WizardShell e todos os filhos
    | O Input mostra "AB-12-CD"
    |
    v
useEffect detecta que `data` mudou
    -> setTimeout 500ms
    -> localStorage.setItem("wizard_draft", JSON.stringify(data))
```

---

## 5. FICHEIRO A FICHEIRO (Code Review)

### 5.1 `src/lib/auth.ts` -- Modulo de Autenticacao

```tsx
const USER_KEY = "portal_perito_user";

export function getUser(): User | null {
  if (typeof window === "undefined") return null;  // SSR safety
  const str = localStorage.getItem(USER_KEY);
  if (!str) return null;
  try {
    return JSON.parse(str) as User;
  } catch {
    return null;  // JSON invalido = sem user
  }
}
```

**Conceitos-chave:**
- `typeof window === "undefined"`: Protege contra SSR (Server-Side Rendering). No servidor, `window` nao existe.
- `try/catch`: Se o JSON estiver corrompido, nao rebenta a app.
- `as User`: Type assertion do TypeScript -- diz "confia, isto e um User".

**Na producao com Odoo:** Este modulo seria substituido por chamadas a API do Odoo (`/web/session/authenticate`). O token de sessao seria guardado em cookies httpOnly (mais seguro que localStorage).

### 5.2 `src/lib/utils.ts` -- Utilidades

```tsx
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`cn()` e a funcao mais usada no projecto. Combina:
- **clsx**: Junta classes condicionalmente (`clsx("text-sm", isActive && "text-red"`)
- **tailwind-merge**: Resolve conflitos entre classes Tailwind (`twMerge("p-2 p-4")` -> `"p-4"`)

### 5.3 `src/types/index.ts` -- Contratos de Dados

```tsx
export interface WizardData {
  numeroProcesso: string;
  condutores: Condutor[];
  veiculos: Veiculo[];
  audicoes: AudicaoCondutor[];
  // ... 30+ campos
}
```

**Porque interfaces e nao `any`?**
- O TypeScript **impede erros** antes de correr o codigo
- Se escrevermos `data.nmeroProcesso` (typo), o IDE marca vermelho
- Autocomplete mostra todos os campos disponiveis

**Relacao entre entidades:**

```
WizardData
    |-- condutores[]: Condutor[]    \
    |-- veiculos[]: Veiculo[]       |-- Ligados por INDICE (idx 0 = Interveniente A)
    |-- audicoes[]: AudicaoCondutor[] -- Ligados por idCondutor
```

**Decisao de design**: Condutores e veiculos estao ligados por **indice do array** (posicao 0 = Interveniente A). As audicoes usam `idCondutor` para ligar ao condutor correcto. Esta e uma decisao pragmatica para o frontend; com Odoo, usariamos foreign keys.

### 5.4 `src/components/wizard/wizard-shell.tsx` -- O Orquestrador

Este e o **componente mais importante** do sistema. Gere:

1. **Estado central** -- Um unico `WizardData` partilhado por todos os steps
2. **Navegacao** -- Qual passo esta activo, quais estao completos
3. **Persistencia** -- Auto-save de rascunho, restauro ao abrir
4. **Submissao** -- Guardar processo final

**Padrao arquitectural: Lifting State Up**

```
     WizardShell (tem o estado CENTRAL)
     /    |    \
  Step0  Step1  Step2 ...
```

Em vez de cada step ter o seu proprio estado, o estado vive no PAI. Os filhos apenas leem e pedem alteracoes. Isto garante:
- Dados consistentes entre passos
- Facil de serializar (tudo num so objecto)
- Facil de persistir (um so JSON no localStorage)

**Auto-save com debounce:**

```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    localStorage.setItem("wizard_draft", JSON.stringify(data));
  }, 500);
  return () => clearTimeout(timer);
}, [data]);
```

O `return () => clearTimeout(timer)` e um **cleanup function**. Se `data` mudar antes dos 500ms, o timer anterior e cancelado e um novo comeca. Isto evita escritas excessivas no localStorage.

### 5.5 `src/components/wizard/step-dados-preliminares.tsx` -- Intervenientes

**Conceito-chave: Interveniente = Veiculo + Segurado + Condutor**

```tsx
const addInterveniente = () => {
  const ts = Date.now().toString();  // ID unico baseado no timestamp
  const novoCondutor: Condutor = { id: ts, ... };
  const novoVeiculo: Veiculo = { id: (Number(ts) + 1).toString(), ... };
  updateData({
    condutores: [...data.condutores, novoCondutor],
    veiculos: [...data.veiculos, novoVeiculo],
  });
};
```

**Porque `Date.now()` como ID?** E unico o suficiente para dados locais. Em cada milissegundo, gera um numero diferente. Para o Odoo, os IDs serao sequenciais do banco de dados.

**Porque adicionar os dois juntos?** Garante que `condutores[0]` corresponde sempre a `veiculos[0]`. Se adicionassemos separadamente, o utilizador poderia criar 3 veiculos e 1 condutor, quebrando a logica.

### 5.6 `src/components/wizard/step-audicoes.tsx` -- Audicoes

**Padrao: Inicializacao automatica**

```tsx
useEffect(() => {
  const existingIds = new Set(data.audicoes.map(a => a.idCondutor));
  const missing = data.condutores.filter(c => !existingIds.has(c.id));
  if (missing.length > 0) {
    const novas = missing.map(c => ({
      idCondutor: c.id,
      relatorio: "",
      assinatura: "",
    }));
    updateData({ audicoes: [...data.audicoes, ...novas] });
  }
}, [data.condutores.length]);
```

**O que faz:** Quando o utilizador entra no passo de audicoes, para cada condutor que ainda nao tem audicao, cria uma automaticamente. Usa um `Set` para busca O(1) em vez de array.find() O(n).

**Navegacao entre condutores:**

```tsx
const [activeIdx, setActiveIdx] = useState(0);

// Setas Previous/Next no cabecalho
<button onClick={() => goToCondutor(idx - 1)} disabled={idx === 0}>
  <ChevronLeft />
</button>
<span>{idx + 1}/{data.condutores.length}</span>
<button onClick={() => goToCondutor(idx + 1)} disabled={idx === max}>
  <ChevronRight />
</button>
```

O sistema mostra UM condutor de cada vez (full card) porque cada um vem em dias diferentes. As "pills" no topo permitem saltar entre eles.

### 5.7 `src/components/signature-canvas.tsx` -- Captura de Assinatura

**API Canvas 2D:**

```tsx
const canvasRef = useRef<HTMLCanvasElement>(null);

// Setup do canvas
const ctx = canvas.getContext("2d");
ctx.strokeStyle = "#000";
ctx.lineWidth = 2;
ctx.lineCap = "round";     // Pontas arredondadas
ctx.lineJoin = "round";    // Juncoes arredondadas

// Desenho:
ctx.beginPath();            // Inicia um novo traço
ctx.moveTo(x, y);          // Move o "lapis" para (x,y)
ctx.lineTo(x, y);          // Desenha linha ate (x,y)
ctx.stroke();               // Renderiza no canvas
```

**Export como imagem:**

```tsx
canvas.toDataURL("image/png")
// Retorna: "data:image/png;base64,iVBORw0KGgoAAAA..."
// Esta string base64 e guardada no WizardData e usada directamente em <img src="...">
```

**Suporte touch + mouse:**

```tsx
onMouseDown={startDrawing}   // PC
onTouchStart={startDrawing}  // Tablet/Telemovel
```

A funcao `getPos()` detecta se e mouse ou touch e calcula as coordenadas relativas ao canvas:

```tsx
if ("touches" in e) {
  return { x: e.touches[0].clientX - rect.left, ... };
}
return { x: e.clientX - rect.left, ... };
```

### 5.8 `src/components/wizard/step-envio.tsx` -- Geracao de PDF

**html2pdf.js -- Como funciona:**

```
HTML String --> DOMParser --> Container no DOM --> html2canvas --> Canvas --> jsPDF --> .pdf file
```

1. Gera o HTML completo do relatorio (string)
2. Cria um `<div>` invisivel (`left: -9999px`) e coloca o HTML la
3. `html2canvas` fotografa esse div como se fosse uma captura de ecra
4. `jsPDF` converte a imagem em paginas PDF
5. O browser faz download automatico do ficheiro

```tsx
const downloadPDF = async (htmlFn, filename) => {
  const html = await htmlFn();

  // 1. Criar container escondido
  const container = document.createElement("div");
  container.style.position = "absolute";
  container.style.left = "-9999px";
  document.body.appendChild(container);

  // 2. Injectar HTML
  const doc = new DOMParser().parseFromString(html, "text/html");
  container.innerHTML = doc.body.innerHTML;

  // 3. Import dinamico (so carrega quando precisa)
  const html2pdf = (await import("html2pdf.js")).default;

  // 4. Gerar e descarregar
  await html2pdf()
    .set({
      margin: [8, 8, 8, 8],     // mm
      filename,                   // "Relatorio_PRO-001.pdf"
      html2canvas: { scale: 2 }, // 2x resolucao para qualidade
      jsPDF: { format: "a4" },
    })
    .from(container)
    .save();                      // Trigger download automatico

  // 5. Limpar
  document.body.removeChild(container);
};
```

**Import dinamico (`await import(...)`):** Em vez de carregar html2pdf.js para todos os utilizadores (even quem nao descarrega PDFs), o `import()` so carrega quando o utilizador clica "Descarregar". Isto chama-se **code splitting**.

### 5.9 `src/app/dashboard/layout.tsx` -- Auth Guard

**Padrao: Route Protection**

```tsx
useEffect(() => {
  const u = getUser();
  if (!u) {
    toast.error("Por favor, faca login primeiro");
    router.replace("/");  // replace (nao push) para nao ficar no historico
    return;
  }
  setUserState(u);
}, [router]);

if (!user) return null;  // Enquanto verifica, nao mostra nada
```

Este padrao verifica em CADA pagina do dashboard se o user esta logado. Se nao, redireciona.

**Sidebar colapsavel:**

```tsx
const [isOpen, setIsOpen] = useState(true);

<aside className={`transition-all duration-300 ${isOpen ? "w-64" : "w-20"}`}>
```

A transicao CSS (`transition-all duration-300`) anima a mudanca de largura. A variavel `isOpen` controla se mostra texto ou so icones.

---

## 6. PADROES DE DESIGN UTILIZADOS

### 6.1 Container/Presentational Pattern

```
WizardShell (Container)     -> Tem o estado, logica, side effects
    |
    v
StepDadosPreliminares       -> So apresenta UI, recebe dados via props
(Presentational)               Nao tem logica de negocio propria
```

### 6.2 Compound Components (shadcn/ui)

```tsx
<Card>
  <CardHeader>
    <CardTitle>Titulo</CardTitle>
  </CardHeader>
  <CardContent>Conteudo</CardContent>
</Card>

<Select>
  <SelectTrigger>
    <SelectValue placeholder="..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="x">Opcao</SelectItem>
  </SelectContent>
</Select>
```

Cada componente e composto por sub-componentes que trabalham juntos. Isto da flexibilidade total no layout.

### 6.3 Render Props / Conditional Rendering

```tsx
{data.condutores.map((c, idx) => {
  if (idx !== activeIdx) return null;  // So renderiza o activo
  return <div key={c.id}>...</div>;
})}
```

O `return null` faz o React ignorar esse item. So o condutor activo e renderizado.

### 6.4 Derived State (Estado derivado)

Em vez de guardar o total em estado separado, calcula-se a partir dos dados:

```tsx
// NAO guardamos totalDanos no estado
// Calculamos a partir dos dados existentes:
const totalDanos = data.danos.reduce(
  (sum, d) => sum + Number(d.observacao || 0),
  0
);
```

**Regra**: Se um valor pode ser calculado a partir de outro estado, NAO o guardes em estado separado. Calcula-o. Isto evita inconsistencias.

### 6.5 Early Return Pattern

```tsx
if (!process) {
  return <div>Processo nao encontrado.</div>;  // Sai cedo
}

// Daqui para baixo, `process` existe garantidamente
const d = process.dados;
```

Simplifica o codigo -- em vez de um `if/else` enorme, tratamos os casos de erro primeiro.

---

## 7. PRINT / RELATORIO -- COMO FUNCIONA

### Template HTML Inline

Os relatorios sao gerados como **strings HTML completas**:

```tsx
const generateRelatorioHTML = async () => {
  const logoBase64 = await fetchLogoBase64("/images/logo-red.png");
  //                       ^^^ Converte imagem para base64
  //                           Necessario para print window e PDF

  return `<!DOCTYPE html>
    <html>
    <head><style>${REPORT_STYLES}</style></head>
    <body>
      <div class="header">
        <img src="${logoBase64}" />  <!-- Imagem embedded -->
      </div>
      <h1>Relatorio de Peritagem</h1>
      <p>Processo: ${data.numeroProcesso}</p>
      ...
    </body>
    </html>`;
};
```

**Porque base64 para o logo?** Quando abrimos `window.open()`, a nova janela nao tem acesso ao servidor Next.js. Se usassemos `/images/logo-red.png`, a imagem nao carregava. O base64 embede a imagem directamente no HTML.

### Assinaturas nos relatorios

As assinaturas sao guardadas como imagens base64 (`data:image/png;base64,...`). No HTML do relatorio:

```html
<div class="sig-container">       <!-- Centrado -->
  <div class="sig-block">         <!-- Bloco individual -->
    <img src="data:image/png;base64,..." />  <!-- Assinatura -->
    <div class="sig-line"></div>   <!-- Linha horizontal -->
    <span>O PERITO</span>          <!-- Label -->
  </div>
</div>
```

CSS garante alinhamento consistente:

```css
.sig-block { min-width: 220px; text-align: center; }
.sig-block img { margin: 0 auto 10px; }  /* Centrado */
.sig-line { width: 220px; margin: 0 auto; }
```

---

## 8. COMO O ODOO 19 SE INTEGRA (Futuro)

### 8.1 Autenticacao

```
Actual:  localStorage -> getUser()
Futuro:  Odoo API -> POST /web/session/authenticate
         -> Retorna session_id (cookie)
         -> Todas as requests seguintes enviam o cookie
```

### 8.2 Dados

```
Actual:  localStorage["processes"] -> JSON
Futuro:  Odoo Models:
         - sinistro.processo (processo principal)
         - sinistro.veiculo (veiculo envolvido)
         - sinistro.condutor (condutor)
         - sinistro.audicao (audicao)
         - sinistro.dano (item de orcamento)
         - sinistro.honorario (item de honorario)

         API: POST /web/dataset/call_kw
         -> model: "sinistro.processo"
         -> method: "create" / "write" / "search_read"
```

### 8.3 PDF (Odoo nativo)

```
Actual:  html2pdf.js (client-side, qualidade media)
Futuro:  Odoo QWeb Reports (server-side, qualidade profissional)
         GET /report/pdf/sinistro.relatorio_peritagem/{id}
         -> Retorna PDF binario directo
         -> wkhtmltopdf no servidor gera PDF perfeito
```

### 8.4 Email (Odoo nativo)

```
Actual:  mailto: (abre cliente email, sem anexos)
Futuro:  Odoo mail.template
         -> Gera PDF automaticamente
         -> Anexa ao email
         -> Envia directamente pelo servidor SMTP
         -> Suporta multiplos destinatarios
         -> Historico de envios guardado no processo
```

### 8.5 Ficheiros que mudarao

| Ficheiro | Mudanca |
|----------|---------|
| `lib/auth.ts` | Substituir localStorage por Odoo session API |
| `wizard-shell.tsx` | `handleSave()` chama API em vez de localStorage |
| `step-envio.tsx` | Download PDF via URL Odoo, envio email via API |
| `processos/page.tsx` | `search_read()` em vez de localStorage |
| `processo/[id]/page.tsx` | `read()` de um unico processo |
| Novo: `lib/odoo.ts` | Cliente HTTP para comunicar com Odoo |

---

## 9. BOAS PRATICAS IDENTIFICADAS

1. **Imutabilidade** -- Nunca se muta estado directamente; sempre cria copias novas
2. **Tipagem forte** -- Interfaces TypeScript para todos os dados
3. **Componentes pequenos** -- Cada step e um ficheiro separado
4. **Debounce** -- Auto-save com timer de 500ms
5. **Early returns** -- Codigo limpo sem `if/else` profundos
6. **Code splitting** -- `import()` dinamico para html2pdf.js
7. **Responsive** -- Tailwind com breakpoints `md:` e `lg:`
8. **Feedback visual** -- Toast para cada accao do utilizador
9. **Graceful degradation** -- `try/catch` em JSON.parse, base64 fallback

---

## 10. MELHORIAS PARA PRODUCAO

### Seguranca
- [ ] Mover autenticacao para cookies httpOnly (nao localStorage)
- [ ] Validacao de dados no servidor (Odoo)
- [ ] Rate limiting no login
- [ ] CSRF tokens

### Performance
- [ ] Paginacao na lista de processos (para >100 processos)
- [ ] Lazy loading dos steps do wizard (so carregar quando necessario)
- [ ] Comprimir imagens de assinatura antes de guardar

### UX
- [ ] Validacao de campos obrigatorios por step (antes de avancar)
- [ ] Indicador de progresso por step (% preenchido)
- [ ] Modo offline com service workers
- [ ] Exportar lista de processos para Excel

### Testes
- [ ] Unit tests para calculos (totais, formatacao)
- [ ] Integration tests para o fluxo do wizard
- [ ] E2E tests com Playwright para fluxo completo

---

## 11. GLOSSARIO TECNICO

| Termo | Significado |
|-------|-------------|
| **SSR** | Server-Side Rendering -- HTML gerado no servidor |
| **CSR** | Client-Side Rendering -- HTML gerado no browser |
| **JSX** | Sintaxe que mistura JavaScript com HTML |
| **Props** | Dados passados de componente pai para filho |
| **State** | Dados internos de um componente que causam re-render |
| **Hook** | Funcao especial do React (useState, useEffect, etc.) |
| **Debounce** | Atrasar execucao ate parar de receber eventos |
| **Imutabilidade** | Nunca modificar dados existentes; criar copias |
| **Type assertion** | Dizer ao TypeScript qual e o tipo (`as User`) |
| **Tree shaking** | Remover codigo nao usado do bundle final |
| **Code splitting** | Carregar codigo so quando necessario |
| **Guard** | Verificacao que bloqueia acesso (ex: auth guard) |
| **Derived state** | Valor calculado a partir de outro estado |
| **Base64** | Codificacao que transforma binario em texto |

---

> **Nota final**: Este projecto esta na fase de prototipagem frontend com dados mock (localStorage). A arquitectura foi desenhada para facilitar a integracao com Odoo 19 -- basta substituir as chamadas a localStorage por chamadas HTTP a API do Odoo. A estrutura de dados (WizardData, Process) mapeia directamente para modelos Odoo.

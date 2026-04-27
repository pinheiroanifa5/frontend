export interface DanoItem {
  componente: string;
  tipo: string;
  observacao?: string;
  pecaOriginal?: "original" | "alternativa" | "sem_peca";
  fotos?: string[];
}

export interface HonorarioItem {
  descricao: string;
  valor: number;
}

export interface Condutor {
  id: string;
  nome: string;
  morada: string;
  numeroCarta: string;
  idade: string;
  validadeCarta: string;
}

export interface EnvolvidoPreliminar {
  id: string;
  tipo: "lesado" | "culpado";
  nome: string;
  telefone: string;
  endereco: string;
  numeroCarta?: string;
  nomeSeguradora?: string;
}

export interface Veiculo {
  id: string;
  segurado: string;
  seguradora: string;
  tipoVeiculo: string;
  matricula: string;
  nMotor: string;
  nChassi: string;
  marca: string;
  modelo: string;
  ano: string;
  km: string;
  cor: string;
  combustivel: string;
  nPortas: string;
}

export interface AudicaoCondutor {
  idCondutor: string;
  relatorio: string;
  assinatura: string;
}

export interface Testemunha {
  nome: string;
  contato: string;
  relatorio: string;
}

export interface WizardData {
  // Dados Preliminares
  numeroProcesso: string;
  dataOcorrencia: string;
  localSinistro: string;

  // Condutores
  condutores: Condutor[];

  // Veiculos
  veiculos: Veiculo[];

  // Envolvidos (legacy)
  envolvidos: EnvolvidoPreliminar[];
  tipoVeiculo: string;
  marcaVeiculo: string;
  modeloVeiculo: string;
  anoVeiculo: string;
  matriculaVeiculo: string;

  // Audicoes
  audicoes: AudicaoCondutor[];

  // Testemunhas
  testemunhas: Testemunha[];

  // Verificacoes no Local
  foiAoLocal: boolean;
  observacoesLocal?: string;
  fezSimulacao: boolean;
  observacoesSimulacao?: string;
  consultouCameras: boolean;
  observacoesCameras?: string;

  // Determinacao do Culpado
  culpadoId: string;
  parecerCulpado: string;
  assinaturaPerito: string;

  // Levantamento de Danos
  oficinaEscolhida: string;
  mecanicoResponsavel: string;
  dataLevantamento: string;
  danos: DanoItem[];
  fotosGerais: string[];
  observacoesDanos: string;
  parecerMecanico: string;
  valorOrcamento: string;
  statusOrcamento: "imediato" | "pendente";
  assinaturaMecanico: string;

  // Honorarios
  honorarios: HonorarioItem[];
  kmPercorridos: string;
  observacoesHonorarios: string;

  // Recibo de Honorarios
  reciboRecebiDe: string;
  reciboQuantia: string;
  reciboVeiculo: string;
  reciboSinistroNum: string;
  reciboData: string;

  // Relatorio Final
  caracteristicasAcidente: string;
  parecerPerito: string;
  legislacaoInfringida: string;
  conclusoes: string;

  // Envio
  destinoEnvio: "coordenador" | "regulacao";
  emailDestino: string;
  whatsappDestino: string;
  observacoesFinais: string;

  // Odoo
  odooId?: number;
}

export interface Process {
  id: number;
  numeroProcesso: string;
  matricula: string;
  nome: string;
  tipoSeguro: string;
  status: "Por Concluir" | "Entregue" | "Rascunho";
  dataCriacao: string;
  dataEdicao?: string;
  perito: string;
  dados?: WizardData;
  _draftStep?: number;
}

export interface User {
  email: string;
  role: "perito" | "gestor" | "mecanico";
  nome: string;
}

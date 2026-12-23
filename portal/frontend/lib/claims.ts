export const statusLabels = {
  Received: "Recebido",
  PendingDocumentation: "Documentação pendente",
  UnderAnalysis: "Em análise",
  HumanReview: "Revisão humana",
  Approved: "Aprovado",
  Rejected: "Rejeitado",
} as const;

export type ClaimStatus = keyof typeof statusLabels;

type MockClaim = [
  insured: string,
  vehicle: string,
  city: string,
  receivedDay: number,
  status: ClaimStatus,
  repairCents: number | null,
  analysisMinutes?: number,
];

const entries: MockClaim[] = [
  ["Marina Costa", "Hyundai HB20", "Salvador, BA", 18, "UnderAnalysis", 648000],
  ["Rafael Almeida", "Fiat Pulse", "Recife, PE", 18, "PendingDocumentation", null],
  ["Clara Mendes", "Toyota Corolla", "Belo Horizonte, MG", 18, "HumanReview", 1245000],
  ["André Ribeiro", "Honda City", "Curitiba, PR", 18, "Received", 375000],
  ["Lívia Santos", "Volkswagen Polo", "Salvador, BA", 18, "Approved", 528050, 122],
  ["Bruno Lopes", "Chevrolet Onix", "São Paulo, SP", 18, "UnderAnalysis", 742060],
  ["Camila Rocha", "Renault Kwid", "São Paulo, SP", 18, "Received", null],
  ["Felipe Martins", "Jeep Renegade", "Curitiba, PR", 17, "HumanReview", 852500],
  ["Paula Lima", "Nissan Kicks", "Fortaleza, CE", 17, "PendingDocumentation", 466000],
  ["Diego Pires", "Fiat Argo", "Belo Horizonte, MG", 17, "Received", null],
  ["Ana Neves", "Honda Fit", "Campinas, SP", 16, "Approved", 297900, 115],
  ["Tiago Ramos", "Hyundai Creta", "Recife, PE", 16, "UnderAnalysis", 915000],
  ["Alice Vieira", "Toyota Yaris", "Natal, RN", 16, "Received", 621000],
  ["João Freitas", "Ford Ka", "Salvador, BA", 16, "Rejected", 399000, 162],
  ["Júlia Campos", "Peugeot 208", "São Paulo, SP", 16, "Approved", 573000, 140],
  ["Lucas Teixeira", "Volkswagen T-Cross", "Fortaleza, CE", 15, "UnderAnalysis", 790000],
  ["Helena Barros", "Fiat Mobi", "Curitiba, PR", 15, "Received", 295000],
  ["Gabriel Dias", "Chevrolet Tracker", "Porto Alegre, RS", 14, "HumanReview", 1124000],
  ["Isabela Duarte", "Honda HR-V", "Salvador, BA", 14, "Approved", 846000, 170],
  ["Mateus Fernandes", "Ford Fiesta", "Campinas, SP", 14, "PendingDocumentation", null],
  ["Sofia Moreira", "Volkswagen Nivus", "Recife, PE", 14, "UnderAnalysis", 671000],
  ["Pedro Azevedo", "Nissan Versa", "Natal, RN", 13, "Approved", 331500, 138],
  ["Beatriz Nunes", "Toyota Etios", "Curitiba, PR", 13, "Rejected", 430000, 175],
  ["Eduardo Silva", "Chevrolet Spin", "Porto Alegre, RS", 12, "Received", 524000],
];

export const claims = entries.map(
  ([insured, vehicle, city, receivedDay, status, repairCents, analysisMinutes], index) => ({
    id: `SIN-2026-${String(entries.length - index).padStart(4, "0")}`,
    insured,
    vehicle,
    city,
    receivedAt: `2026-12-${receivedDay}`,
    status,
    repairCents,
    analysisMinutes,
  }),
);

export type Claim = (typeof claims)[number];

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const date = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

export function formatRepair(cents: number) {
  return currency.format(cents / 100);
}

export function formatReceivedAt(value: string) {
  return date.format(new Date(value));
}

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

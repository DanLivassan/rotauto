export const statusLabels = {
  Received: "Recebido",
  PendingDocumentation: "Documentação pendente",
  UnderAnalysis: "Em análise",
  HumanReview: "Revisão humana",
  Approved: "Aprovado",
  Rejected: "Rejeitado",
} as const;

export type ClaimStatus = keyof typeof statusLabels;

export type Claim = {
  id: string;
  insured: string;
  vehicle: string;
  city: string;
  receivedAt: string;
  status: ClaimStatus;
  repairCents: number | null;
  analysisMinutes: number | null;
};

export type ClaimPage = {
  items: Claim[];
  total: number;
  page: number;
  pageSize: number;
};

export type DashboardData = {
  total: number;
  awaitingAnalysis: number;
  pendingDocumentation: number;
  humanReview: number;
  repairTotalCents: number;
  averageAnalysisMinutes: number | null;
  dailyVolume: { date: string; count: number }[];
  recentClaims: Claim[];
};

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

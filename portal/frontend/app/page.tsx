import { ArrowRight, CalendarDays, ClipboardList, Clock3, FileClock, ScanEye, Wallet } from "lucide-react";
import Link from "next/link";
import { ClaimsTable } from "../components/claims-table";
import { claims, formatRepair } from "../lib/claims";

const count = (status: (typeof claims)[number]["status"]) =>
  claims.filter((claim) => claim.status === status).length;

const cards = [
  { label: "Total de sinistros", value: claims.length, icon: ClipboardList, tone: "teal", detail: "Todos os registros da carteira" },
  { label: "Aguardando análise", value: count("Received"), icon: Clock3, tone: "blue", detail: "Sinistros recebidos" },
  { label: "Com pendências", value: count("PendingDocumentation"), icon: FileClock, tone: "amber", detail: "Aguardam documentação" },
  { label: "Em revisão humana", value: count("HumanReview"), icon: ScanEye, tone: "violet", detail: "Encaminhados ao regulador" },
];

const dailyVolume = [12, 13, 14, 15, 16, 17, 18].map((day) => ({
  label: String(day),
  count: claims.filter((claim) => claim.receivedAt === `2026-12-${day}`).length,
}));
const ticks = [8, 6, 4, 2, 0];
const repairTotal = claims.reduce((sum, claim) => sum + (claim.repairCents ?? 0), 0);
const analysisTimes = claims.flatMap(({ analysisMinutes }) => analysisMinutes ?? []);
const averageMinutes = Math.round(
  analysisTimes.reduce((sum, minutes) => sum + minutes, 0) / analysisTimes.length,
);

export default function Dashboard() {
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Visão geral</h1>
          <p>Acompanhe a carteira de sinistros automotivos.</p>
        </div>
        <span className="date-label"><CalendarDays size={16} aria-hidden="true" />12 a 18 de dezembro de 2026</span>
      </div>

      <section className="metrics" aria-label="Indicadores de sinistros">
        {cards.map(({ label, value, icon: Icon, tone, detail }) => (
          <article className="panel metric" key={label}>
            <span className="metric-icon" data-tone={tone}><Icon size={19} aria-hidden="true" /></span>
            <h2>{label}</h2>
            <strong>{value}</strong>
            <p>{detail}</p>
          </article>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel volume">
          <div className="section-heading">
            <div><h2>Entradas por dia</h2><p>Sinistros recebidos entre 12 e 18 de dezembro</p></div>
            <span className="chart-legend"><i aria-hidden="true" />Recebidos</span>
          </div>
          <ul className="sr-only" aria-label="Sinistros recebidos por dia">
            {dailyVolume.map((day) => <li key={day.label}>{day.label} de dezembro: {day.count}</li>)}
          </ul>
          <div className="chart" aria-hidden="true">
            <div className="chart-grid">
              {ticks.map((tick) => <div className="grid-line" key={tick}><span>{tick}</span></div>)}
            </div>
            <div className="chart-bars">
              {dailyVolume.map((day) => (
                <div className="chart-column" key={day.label}>
                  <div className="chart-bar" style={{ height: `${(day.count / ticks[0]) * 100}%` }} title={`${day.label}/12: ${day.count} sinistros`} />
                  <span>{day.label} dez</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel operations">
          <div className="section-heading"><h2>Indicadores operacionais</h2></div>
          <div className="operational-stat">
            <span className="metric-icon" data-tone="teal"><Wallet size={19} aria-hidden="true" /></span>
            <div><h3>Reparos solicitados</h3><strong>{formatRepair(repairTotal)}</strong><p>Soma dos orçamentos informados</p></div>
          </div>
          <div className="operational-stat">
            <span className="metric-icon" data-tone="blue"><Clock3 size={19} aria-hidden="true" /></span>
            <div>
              <h3>Tempo médio de análise</h3>
              <strong>{Math.floor(averageMinutes / 60)} h {averageMinutes % 60} min</strong>
              <p>Entre análises concluídas</p>
            </div>
          </div>
        </section>
      </div>

      <section className="panel table-panel">
        <div className="section-heading">
          <div><h2>Sinistros recentes</h2><p>Últimos registros recebidos na carteira</p></div>
          <Link className="outline-button" href="/sinistros">Ver todos <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ClaimsTable rows={claims.slice(0, 5)} />
      </section>
    </div>
  );
}

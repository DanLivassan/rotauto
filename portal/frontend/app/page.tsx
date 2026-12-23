import { ArrowRight, CalendarDays, ClipboardList, Clock3, FileClock, ScanEye, Wallet } from "lucide-react";
import Link from "next/link";
import { ClaimsTable } from "../components/claims-table";
import { formatRepair, type DashboardData } from "../lib/claims";
import { readClaimsApi } from "../lib/claims-api";

export const dynamic = "force-dynamic";

const cards = [
  { label: "Total de sinistros", key: "total", icon: ClipboardList, tone: "teal", detail: "Todos os registros da carteira" },
  { label: "Aguardando análise", key: "awaitingAnalysis", icon: Clock3, tone: "blue", detail: "Sinistros recebidos" },
  { label: "Com pendências", key: "pendingDocumentation", icon: FileClock, tone: "amber", detail: "Aguardam documentação" },
  { label: "Em revisão humana", key: "humanReview", icon: ScanEye, tone: "violet", detail: "Encaminhados ao regulador" },
] as const;

const periodFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function Dashboard() {
  const data = await readClaimsApi<DashboardData>("dashboard");
  const days = data.dailyVolume.map(({ date, count }) => ({ date: new Date(date), count }));
  const period = periodFormat.formatRange(days[0].date, days[days.length - 1].date);
  const tickInterval = Math.max(1, Math.ceil(Math.max(...days.map(({ count }) => count)) / 4));
  const ticks = [4, 3, 2, 1, 0].map((step) => step * tickInterval);
  const average = data.averageAnalysisMinutes;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Visão geral</h1>
          <p>Acompanhe a carteira de sinistros automotivos.</p>
        </div>
        <span className="date-label"><CalendarDays size={16} aria-hidden="true" />{period}</span>
      </div>

      <section className="metrics" aria-label="Indicadores de sinistros">
        {cards.map(({ label, key, icon: Icon, tone, detail }) => (
          <article className="panel metric" key={label}>
            <span className="metric-icon" data-tone={tone}><Icon size={19} aria-hidden="true" /></span>
            <h2>{label}</h2>
            <strong>{data[key]}</strong>
            <p>{detail}</p>
          </article>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel volume">
          <div className="section-heading">
            <div><h2>Entradas por dia</h2><p>Volume de recebimentos nos sete dias exibidos</p></div>
            <span className="chart-legend"><i aria-hidden="true" />Recebidos</span>
          </div>
          <ul className="sr-only" aria-label="Sinistros recebidos por dia">
            {days.map(({ date, count }) => <li key={date.toISOString()}>{periodFormat.format(date)}: {count}</li>)}
          </ul>
          <div className="chart" aria-hidden="true">
            <div className="chart-grid">
              {ticks.map((tick) => <div className="grid-line" key={tick}><span>{tick}</span></div>)}
            </div>
            <div className="chart-bars">
              {days.map(({ date, count }) => (
                <div className="chart-column" key={date.toISOString()}>
                  <div className="chart-bar" style={{ height: `${(count / ticks[0]) * 100}%` }} title={`${periodFormat.format(date)}: ${count} sinistros`} />
                  <span>{dayFormat.format(date).replace(" de ", " ").replace(".", "")}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel operations">
          <div className="section-heading"><h2>Indicadores operacionais</h2></div>
          <div className="operational-stat">
            <span className="metric-icon" data-tone="teal"><Wallet size={19} aria-hidden="true" /></span>
            <div><h3>Reparos solicitados</h3><strong>{formatRepair(data.repairTotalCents)}</strong><p>Soma dos orçamentos informados</p></div>
          </div>
          <div className="operational-stat">
            <span className="metric-icon" data-tone="blue"><Clock3 size={19} aria-hidden="true" /></span>
            <div>
              <h3>Tempo médio de análise</h3>
              <strong>{average === null ? "Sem dados" : `${Math.floor(average / 60)} h ${average % 60} min`}</strong>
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
        <ClaimsTable rows={data.recentClaims} />
      </section>
    </div>
  );
}

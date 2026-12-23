"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { statusLabels, type ClaimPage } from "../lib/claims";
import { ClaimsTable } from "./claims-table";

type Filters = { query: string; status: string; page: number };
const initialFilters: Filters = { query: "", status: "", page: 1 };

export function ClaimList({ initialPage }: { initialPage: ClaimPage }) {
  const [request, setRequest] = useState<Filters | null>(null);
  const [result, setResult] = useState<{ request: Filters | null; data: ClaimPage | null }>({
    request: null,
    data: initialPage,
  });

  useEffect(() => {
    if (!request) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const params = new URLSearchParams({ q: request.query, page: String(request.page) });
      if (request.status) params.set("status", request.status);

      try {
        const response = await fetch(`/api/claims?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Claims query failed");
        const data: ClaimPage = await response.json();
        if (!controller.signal.aborted) setResult({ request, data });
      } catch {
        if (!controller.signal.aborted) setResult({ request, data: null });
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [request]);

  const filters = request ?? initialFilters;
  const loading = request !== result.request;
  const data = result.data;
  const start = data ? (data.page - 1) * data.pageSize : 0;
  const end = start + (data?.items.length ?? 0);
  const announcement = loading ? "Consultando sinistros…"
    : data?.items.length ? `Exibindo ${start + 1}–${end} de ${data.total}`
    : data ? "0 sinistros" : "";

  return (
    <section className="panel table-panel" aria-label="Listagem de sinistros">
      <div className="filters">
        <div className="search-field">
          <label htmlFor="search">Buscar sinistros</label>
          <div>
            <Search size={17} aria-hidden="true" />
            <input id="search" type="search" value={filters.query} maxLength={120} placeholder="Nº do sinistro, segurado, veículo ou cidade" onChange={(event) => {
              setRequest({ ...filters, query: event.target.value, page: 1 });
            }} />
          </div>
        </div>
        <div className="status-field">
          <label htmlFor="status-filter">Status</label>
          <select id="status-filter" value={filters.status} onChange={(event) => {
            setRequest({ ...filters, status: event.target.value, page: 1 });
          }}>
            <option value="">Todos os status</option>
            {Object.entries(statusLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </select>
        </div>
        {(filters.query || filters.status) && <button className="outline-button" type="button" onClick={() => {
          setRequest({ ...initialFilters });
        }}>Limpar filtros</button>}
      </div>
      <div aria-busy={loading}>
        {data && <ClaimsTable rows={data.items} />}
        {!loading && !data && (
          <div className="empty">
            <p role="alert">Não foi possível consultar a lista de sinistros.</p>
            <button className="outline-button mt-3" type="button" onClick={() => setRequest({ ...filters })}>
              Tentar novamente
            </button>
          </div>
        )}
      </div>
      <div className="pagination">
        <p role="status">{announcement}</p>
        <div className="page-controls" aria-label="Paginação">
          <button className="outline-button" type="button" disabled={loading || !data || data.page === 1} onClick={() => {
            setRequest({ ...filters, page: filters.page - 1 });
          }}><ChevronLeft size={16} aria-hidden="true" />Anterior</button>
          <button className="outline-button" type="button" disabled={loading || !data || end >= data.total} onClick={() => {
            setRequest({ ...filters, page: filters.page + 1 });
          }}>Próxima<ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}

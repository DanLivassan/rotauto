"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { claims, normalizeSearch, statusLabels } from "../lib/claims";
import { ClaimsTable } from "./claims-table";

const pageSize = 8;

export function ClaimList() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const search = normalizeSearch(query);
  const matches = claims.filter((claim) => {
    const fields = [claim.id, claim.insured, claim.vehicle, claim.city];
    return (!status || claim.status === status) &&
      fields.some((field) => normalizeSearch(field).includes(search));
  });

  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, matches.length);

  return (
    <section className="panel table-panel" aria-label="Listagem de sinistros">
      <div className="filters">
        <div className="search-field">
          <label htmlFor="search">Buscar sinistros</label>
          <div>
            <Search size={17} aria-hidden="true" />
            <input id="search" type="search" value={query} placeholder="Nº do sinistro, segurado, veículo ou cidade" onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }} />
          </div>
        </div>
        <div className="status-field">
          <label htmlFor="status-filter">Status</label>
          <select id="status-filter" value={status} onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}>
            <option value="">Todos os status</option>
            {Object.entries(statusLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </select>
        </div>
        {(query || status) && <button className="outline-button" type="button" onClick={() => {
          setQuery("");
          setStatus("");
          setPage(1);
        }}>Limpar filtros</button>}
      </div>
      <ClaimsTable rows={matches.slice(start, end)} />
      <div className="pagination">
        <p role="status">{matches.length ? `Exibindo ${start + 1}–${end} de ${matches.length}` : "0 sinistros"}</p>
        <div className="page-controls" aria-label="Paginação">
          <button className="outline-button" type="button" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} aria-hidden="true" />Anterior</button>
          <button className="outline-button" type="button" disabled={end >= matches.length} onClick={() => setPage(page + 1)}>Próxima<ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}

import { statusLabels, formatReceivedAt, formatRepair, type Claim } from "../lib/claims";

export function ClaimsTable({ rows }: { rows: Claim[] }) {
  if (rows.length === 0) {
    return <p className="empty">Nenhum sinistro encontrado. Ajuste os filtros para ampliar a busca.</p>;
  }

  return (
    <div className="table-scroll">
      <table>
        <caption className="sr-only">Sinistros automotivos</caption>
        <thead>
          <tr>
            <th scope="col">Sinistro</th>
            <th scope="col">Segurado</th>
            <th scope="col">Veículo</th>
            <th scope="col">Recebimento</th>
            <th scope="col">Status</th>
            <th scope="col" className="amount">Reparo solicitado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((claim) => (
            <tr key={claim.id}>
              <th scope="row">{claim.id}</th>
              <td>{claim.insured}</td>
              <td>{claim.vehicle}<span className="table-subtitle">{claim.city}</span></td>
              <td>{formatReceivedAt(claim.receivedAt)}</td>
              <td><span className="status" data-status={claim.status}><i aria-hidden="true" />{statusLabels[claim.status]}</span></td>
              <td className="amount">{claim.repairCents === null ? <span className="muted">Sem orçamento</span> : formatRepair(claim.repairCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

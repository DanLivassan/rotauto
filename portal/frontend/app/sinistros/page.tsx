import { Plus } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { ClaimList } from "../../components/claim-list";
import type { ClaimPage } from "../../lib/claims";
import { readClaimsApi } from "../../lib/claims-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Sinistros" };

export default async function ClaimsPage({
  searchParams,
}: { searchParams: Promise<{ registrado?: string | string[] }> }) {
  const { registrado } = await searchParams;
  const registeredId = typeof registrado === "string" && /^SIN-\d{4}-\d{4,}$/.test(registrado)
    ? registrado
    : null;
  const initialPage = await readClaimsApi<ClaimPage>("claims");
  return (
    <div className="page">
      <div className="page-heading">
        <div><h1>Sinistros</h1><p>Consulte os registros da carteira de colisões.</p></div>
        <Link className="primary-button" href="/sinistros/novo"><Plus size={16} aria-hidden="true" />Novo sinistro</Link>
      </div>
      {registeredId && <p className="registration-success" role="status">Sinistro {registeredId} registrado.</p>}
      <ClaimList initialPage={initialPage} />
    </div>
  );
}

import type { Metadata } from "next";
import { ClaimList } from "../../components/claim-list";

import type { ClaimPage } from "../../lib/claims";
import { readClaimsApi } from "../../lib/claims-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Sinistros" };

export default async function ClaimsPage() {
  const initialPage = await readClaimsApi<ClaimPage>("claims");
  return (
    <div className="page">
      <div className="page-heading">
        <div><h1>Sinistros</h1><p>Consulte os registros da carteira de colisões.</p></div>
      </div>
      <ClaimList initialPage={initialPage} />
    </div>
  );
}

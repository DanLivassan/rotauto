import type { Metadata } from "next";
import { ClaimList } from "../../components/claim-list";

export const metadata: Metadata = { title: "Sinistros" };

export default function ClaimsPage() {
  return (
    <div className="page">
      <div className="page-heading">
        <div><h1>Sinistros</h1><p>Consulte os registros da carteira de colisões.</p></div>
      </div>
      <ClaimList />
    </div>
  );
}

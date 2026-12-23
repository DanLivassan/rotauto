import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { ClaimRegistrationForm } from "../../../components/claim-registration-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Novo sinistro" };

export default function NewClaimPage() {
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Novo sinistro</h1>
          <p>Registre uma colisão sem vítimas com danos ao veículo segurado.</p>
        </div>
      </div>
      <ClaimRegistrationForm requestId={randomUUID()} />
    </div>
  );
}

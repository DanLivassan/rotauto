"use client";

export default function PortalError({ retry }: { retry: () => void }) {
  return (
    <div className="page">
      <div className="page-heading">
        <div role="alert">
          <h1>Consulta indisponível</h1>
          <p>Não foi possível consultar os sinistros agora.</p>
        </div>
        <button className="outline-button" type="button" onClick={retry}>Tentar novamente</button>
      </div>
    </div>
  );
}

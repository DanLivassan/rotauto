"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Claim } from "../lib/claims";

type Field = {
  name: string;
  label: string;
  type?: "date";
  hint?: string;
  maxLength?: number;
};

const sections: { legend: string; fields: Field[] }[] = [
  {
    legend: "Apólice e condutor",
    fields: [
      { name: "policyNumber", label: "Número da apólice" },
      { name: "insured", label: "Nome do segurado" },
      { name: "driver", label: "Nome do condutor" },
    ],
  },
  {
    legend: "Veículo segurado",
    fields: [
      { name: "vehicle", label: "Marca e modelo" },
      { name: "plate", label: "Placa", maxLength: 8, hint: "Ex.: ABC1234 ou ABC1D23" },
    ],
  },
  {
    legend: "Ocorrência",
    fields: [
      { name: "accidentDate", label: "Data do acidente", type: "date" },
      { name: "city", label: "Cidade e UF" },
      { name: "accidentLocation", label: "Local do acidente" },
    ],
  },
];

const labels = Object.fromEntries(
  sections.flatMap(({ fields }) => fields.map(({ name, label }) => [name, label])),
);
labels.description = "Relato da ocorrência";

type Issue = { loc: (string | number)[] };
type Result = { message: string; invalidFields?: Set<string> };

export function ClaimRegistrationForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<Result | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setError(null);
    setSaving(true);
    let submitted = false;

    try {
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": requestId },
        body: JSON.stringify(payload),
      });
      if (response.status === 422) {
        const { detail } = (await response.json()) as { detail: Issue[] };
        const invalidFields = new Set(detail.flatMap(({ loc: [source, field] }) => {
          if (source !== "body" || typeof field !== "string" || !Object.hasOwn(labels, field)) return [];
          return [field];
        }));
        const fields = Array.from(invalidFields, (name) => labels[name]).join(", ");
        setError({
          message: fields ? `Confira os campos destacados: ${fields}.` : "Confira os dados do cadastro e tente novamente.",
          invalidFields,
        });
        return;
      }
      if (response.status === 409) {
        setError({ message: "Este envio já registrou uma ocorrência. Volte à listagem para conferir o registro." });
        return;
      }
      if (!response.ok) throw new Error("Registration failed");

      const claim: Claim = await response.json();
      submitted = true;
      router.replace(`/sinistros?registrado=${encodeURIComponent(claim.id)}`);
    } catch {
      setError({ message: "Não foi possível confirmar o cadastro. Tente novamente neste formulário." });
    } finally {
      if (!submitted) setSaving(false);
    }
  }

  return (
    <form className="registration-form" onSubmit={submit}>
      {sections.map(({ legend, fields }) => (
        <fieldset className="panel registration-section" key={legend} disabled={saving}>
          <legend>{legend}</legend>
          <div className="registration-grid">
            {fields.map(({ name, label, type, hint, maxLength }) => (
              <div className="registration-field" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  name={name}
                  type={type ?? "text"}
                  maxLength={maxLength ?? 120}
                  required
                  aria-invalid={error?.invalidFields?.has(name) || undefined}
                  aria-describedby={hint ? `${name}-hint` : undefined}
                />
                {hint && <small id={`${name}-hint`}>{hint}</small>}
              </div>
            ))}
            {legend === "Ocorrência" && (
              <div className="registration-field col-span-full">
                <label htmlFor="description">Relato da ocorrência</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={4000}
                  required
                  aria-invalid={error?.invalidFields?.has("description") || undefined}
                />
              </div>
            )}
          </div>
        </fieldset>
      ))}
      {error && <p className="registration-feedback" role="alert">{error.message}</p>}
      <div className="registration-actions">
        <Link className="outline-button" href="/sinistros">Cancelar</Link>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? "Registrando…" : "Registrar sinistro"}
        </button>
      </div>
    </form>
  );
}

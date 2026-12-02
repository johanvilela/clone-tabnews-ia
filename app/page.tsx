import { Suspense } from "react";
import ConfettiBurst from "./confetti-burst";

const TABNEWS_URL = "https://www.tabnews.com.br";
const TABNEWS_CONTENTS_API =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1";

// Garante que o total seja consultado na API pública a cada acesso.
export const dynamic = "force-dynamic";

// Uma API de terceiros lenta não pode segurar a resposta indefinidamente.
const FETCH_TIMEOUT_MS = 4000;

// Criado uma única vez por processo: formatar não é custoso, construir o
// formatter sim (e ele é caro o bastante para aparecer em cada render).
const totalFormatter = new Intl.NumberFormat("pt-BR");

async function getTotalContents(): Promise<number | null> {
  try {
    const response = await fetch(TABNEWS_CONTENTS_API, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) return null;

    const rawTotal = response.headers.get("x-pagination-total-rows");

    // `Number(null)` viraria 0 e exibiríamos um total falso.
    if (rawTotal === null) return null;

    const total = Number(rawTotal);

    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function TotalContentsValue() {
  const total = await getTotalContents();

  if (total === null) {
    return (
      <span className="counter-value unavailable">
        Não foi possível consultar agora
      </span>
    );
  }

  return (
    <strong className="counter-value">{totalFormatter.format(total)}</strong>
  );
}

export default function Home() {
  return (
    <main className="construction">
      <ConfettiBurst />

      <section className="card">
        <span className="badge">🚧 Obras em andamento</span>

        <h1>Em Construção</h1>

        <p className="lead">
          Estamos reconstruindo o TabNews, um lugar na internet para quem
          trabalha com tecnologia e precisa consumir conteúdos com valor
          concreto.
        </p>

        <div className="counter">
          <span className="counter-label">
            Conteúdos publicados no TabNews
          </span>

          {/*
            O conteúdo da página é estático: ele sai na hora e o número chega
            por streaming, em vez de segurar o HTML inteiro esperando a API.
          */}
          <Suspense
            fallback={
              <span
                className="counter-value counter-loading"
                aria-hidden="true"
              >
                —
              </span>
            }
          >
            <TotalContentsValue />
          </Suspense>

          <span className="counter-note">Total atualizado a cada visita</span>
        </div>

        <a
          className="official-link"
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visitar o site oficial do TabNews
          <span aria-hidden="true">→</span>
        </a>
      </section>

      <footer className="footer">
        Feito com dedicação para a comunidade de tecnologia 💚
      </footer>
    </main>
  );
}

import { Brand } from "./brand";

export function Frame({ children }: { children: React.ReactNode }) {
  return <main className="auth-layout"><div className="auth-grid" aria-hidden="true" />
    <div className="auth-wrap"><Brand /><section className="auth-card">{children}</section>
      <footer>Riskit Royale development workspace</footer></div>
  </main>;
}

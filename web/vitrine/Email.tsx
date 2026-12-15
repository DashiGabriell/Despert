/**
 * E-mail diário do robô, recriado a partir do nó "Montar E-mails" de
 * n8n/monitor-prazos-djen-supabase.n8n.json (mesmo HTML, cores e textos). Se o template
 * do n8n mudar, atualize este arquivo junto.
 */
import type { Prazo } from '../src/lib/database.types'
import { diasAte } from '../src/domain/urgencia'
import { EMAIL, HOJE, TABELAS } from './dados'

const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const br = (iso: string | null) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '-')
const TH = 'style="text-align:left;padding:6px;border-bottom:2px solid #333;background:#f2f2f2"'
const TD = 'style="padding:6px;border-bottom:1px solid #ddd;vertical-align:top"'
const tabela = (cab: string[], linhas: string[][]) =>
  '<table style="border-collapse:collapse;width:100%"><tr>' + cab.map((h) => `<th ${TH}>${h}</th>`).join('') + '</tr>' +
  linhas.map((cols) => '<tr>' + cols.map((c) => `<td ${TD}>${c}</td>`).join('') + '</tr>').join('') + '</table>'
function situacao(d: number) {
  if (d < 0) return `<b style="color:#b00020">VENCIDO há ${-d} dia(s)</b>`
  if (d === 0) return '<b style="color:#b00020">VENCE HOJE</b>'
  if (d === 1) return '<b style="color:#d35400">Vence amanhã</b>'
  return `Em ${d} dias`
}
const link = (p: Prazo) => (p.link ? `<a href="${esc(p.link)}">abrir</a>` : '')
const RESPONSAVEL = 'helena.prado'
const JANELA = 7

const prazos = (TABELAS.prazos as Prazo[]).filter((p) => p.status !== 'cumprido')
const alertas = prazos
  .map((p) => ({ p, d: diasAte(p.vencimento, HOJE) ?? 0 }))
  .filter((x) => x.d <= JANELA)
  .sort((a, b) => a.d - b.d)
const novas = [...prazos].sort((a, b) => (b.data_publicacao ?? '').localeCompare(a.data_publicacao ?? '')).slice(0, 2)

const corpo =
  '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">' +
  `<h2>Despert - Prado Advocacia - ${br(HOJE)}</h2>` +
  `<h3>Prazos seus em alerta (próximos ${JANELA} dias e vencidos não cumpridos)</h3>` +
  tabela(['Situação', 'Vencimento', 'Processo', 'Tribunal', 'Tipo', 'Responsável', 'Link'],
    alertas.map(({ p, d }) => [situacao(d), br(p.vencimento), esc(p.processo), esc(p.tribunal), esc(p.tipo), RESPONSAVEL, link(p)])) +
  `<h3>Novas publicações no DJEN (${novas.length})</h3>` +
  tabela(['Vencimento', 'Prazo', 'Processo', 'Tribunal / Órgão', 'Tipo', 'Responsável', 'Trecho', 'Link'],
    novas.map((p) => [
      `<b>${br(p.vencimento)}</b>`,
      `${esc(p.prazo_dias)} dias<br><small>${esc(p.origem_prazo)}</small>`,
      esc(p.processo),
      `${esc(p.tribunal)}<br><small>${esc(p.orgao)}</small>`,
      esc(p.tipo),
      RESPONSAVEL,
      `<small>${esc(String(p.teor ?? '').slice(0, 90))}...</small>`,
      link(p),
    ])) +
  '<p style="color:#777;font-size:12px;margin-top:24px">Vencimentos estimados automaticamente em dias úteis (CPC arts. 219, 220 e 224; Lei 11.419/2006, art. 4º). ' +
  'A conferência no processo e o cumprimento do prazo são de responsabilidade do advogado. Marque o prazo como cumprido no painel para tirá-lo dos alertas. ' +
  'Você recebe só os seus prazos; mude em Configurações.</p></div>'

const assunto = `[Prazos] ${novas.length} nova(s) publicação(ões) | ${alertas.length} prazo(s) em alerta`

/** Leitor de e-mail neutro (sem marca de provedor) só para emoldurar a mensagem. */
export default function Email() {
  const estreito = window.innerWidth < 800
  return (
    <div style={{ minHeight: '100vh', background: '#eef0f3', padding: estreito ? 0 : '32px 0', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ maxWidth: 1040, margin: '0 auto', background: '#fff', borderRadius: estreito ? 0 : 12, boxShadow: estreito ? 'none' : '0 6px 24px rgba(20,33,61,.08)', overflow: 'hidden' }}>
        <div style={{ padding: estreito ? '16px 16px 12px' : '24px 32px 16px', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: estreito ? 18 : 22, color: '#111', marginBottom: 14 }}>{assunto}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/logo-despert-256.png" alt="" width={40} height={40} style={{ borderRadius: '50%' }} />
            <div style={{ flex: 1, minWidth: 0, fontSize: 13, color: '#444', lineHeight: 1.4 }}>
              <div><b style={{ color: '#111' }}>Despert</b> · Prazos</div>
              <div>para {EMAIL}</div>
            </div>
            <div style={{ fontSize: 12, color: '#666', whiteSpace: 'nowrap' }}>16/11/2026, 07:03</div>
          </div>
        </div>
        {/* Devolve aos títulos o estilo padrão de um leitor de e-mail (o CSS do app os zera). */}
        <style>{`.corpo-email h2,.corpo-email h3{font-family:Arial,sans-serif;font-weight:bold;color:#222;letter-spacing:0}
.corpo-email h2{font-size:1.5em;margin:.83em 0}.corpo-email h3{font-size:1.17em;margin:1em 0}
.corpo-email a{color:#1a0dab;text-decoration:underline}`}</style>
        <div className="corpo-email" style={{ padding: estreito ? 16 : '8px 32px 32px', overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: corpo }} />
      </div>
    </div>
  )
}

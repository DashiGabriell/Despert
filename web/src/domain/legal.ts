/** Textos legais públicos e o aviso de responsabilidade do produto. */

export const AVISO_RESPONSABILIDADE =
  'O Despert calcula vencimentos a partir do DJEN e das regras cadastradas. A conferência no processo e o cumprimento do prazo são de responsabilidade do advogado.'

export const AVISO_RESPONSABILIDADE_CURTO =
  'Vencimentos estimados automaticamente. Confira sempre no processo antes de cumprir o prazo.'

export type DocumentoLegalId = 'termos' | 'privacidade'

export type SecaoLegal = {
  titulo: string
  paragrafos: readonly string[]
}

export type DocumentoLegal = {
  id: DocumentoLegalId
  titulo: string
  atualizadoEm: string
  secoes: readonly SecaoLegal[]
}

export const DOCUMENTOS: Record<DocumentoLegalId, DocumentoLegal> = {
  termos: {
    id: 'termos',
    titulo: 'Termos de uso',
    atualizadoEm: '2026-12-02',
    secoes: [
      {
        titulo: '1. O serviço',
        paragrafos: [
          'O Despert é um monitor de prazos processuais: consulta o Diário de Justiça Eletrônico Nacional (DJEN), identifica publicações das OABs e processos monitorados, estima o vencimento em dias úteis e apresenta prazos, agenda e resumo por e-mail.',
          'O serviço auxilia a organização do trabalho jurídico. Não substitui a análise do advogado, a consulta aos autos nem o cumprimento de atos processuais.',
        ],
      },
      {
        titulo: '2. Conta e organização',
        paragrafos: [
          'Ao criar uma conta, você declara que as informações fornecidas são verdadeiras e que tem capacidade para contratar. Cada conta pertence a uma organização, com papéis e limites conforme o plano contratado.',
          'Você é responsável por manter a confidencialidade da senha e por toda atividade feita com a sua conta. Avise o suporte se suspeitar de uso indevido.',
        ],
      },
      {
        titulo: '3. Cálculo de prazos',
        paragrafos: [
          'Os vencimentos são estimados com base no texto da publicação, em feriados nacionais, em feriados e suspensões que você cadastrar para cada tribunal (ou para todos) e, se ativado, no recesso forense. Quando o texto não der segurança, o prazo fica marcado “Para conferir”.',
          'Publicações identificadas como de processo penal ou de infância e juventude, pela classe e pelo órgão informados no DJEN, são contadas em dias corridos e ficam marcadas “Para conferir”. Prazos que podem ser em dobro (Fazenda Pública, Ministério Público, Defensoria) também ficam para conferir e não são dobrados automaticamente.',
          'Erros de digitação no DJEN, omissões do tribunal, feriados locais não cadastrados ou cadastrados para o tribunal errado, classificação incorreta do tipo de processo ou interpretação divergente do texto podem gerar data diferente da que vale no processo. Sempre confira o vencimento nos autos antes de agir.',
        ],
      },
      {
        titulo: '4. Limitação de responsabilidade',
        paragrafos: [
          'Na medida permitida pela lei, o Despert não responde por perda de prazo, preclusão, prejuízo processual ou dano decorrente de confiança exclusiva no cálculo automático, de falha temporária do DJEN, da internet, do provedor de e-mail ou da infraestrutura hospedada.',
          'O uso do serviço não cria vínculo de advocacia entre o Despert e o usuário, nem obrigação de resultado quanto a prazos.',
        ],
      },
      {
        titulo: '5. Planos, pagamento e teste',
        paragrafos: [
          'O cadastro inicia com um período de teste nos limites do plano Solo. Depois, a mensalidade é cobrada conforme o plano escolhido, pelo meio de pagamento indicado no checkout.',
          'O atraso no pagamento segue a carência descrita no produto: aviso, somente leitura e, ao fim, suspensão das buscas, sem apagar os dados da organização.',
        ],
      },
      {
        titulo: '6. Conduta proibida',
        paragrafos: [
          'É vedado tentar acessar dados de outra organização, explorar falhas de segurança, sobrecarregar o serviço de forma abusiva ou usar o Despert para fins ilícitos.',
        ],
      },
      {
        titulo: '7. Alterações e contato',
        paragrafos: [
          'Podemos atualizar estes Termos. A versão vigente fica nesta página, com a data de atualização. O uso continuado após a publicação indica ciência das mudanças relevantes.',
          'Dúvidas sobre estes Termos: use o canal de suporte indicado no aplicativo ou na página inicial.',
        ],
      },
    ],
  },
  privacidade: {
    id: 'privacidade',
    titulo: 'Política de privacidade',
    atualizadoEm: '2026-12-15',
    secoes: [
      {
        titulo: '1. Quem controla os dados',
        paragrafos: [
          'O Despert trata dados pessoais para prestar o monitor de prazos. O controlador é o operador do serviço com o qual você contrata. Pedidos de acesso, correção ou exclusão podem ser feitos pelo suporte do aplicativo.',
        ],
      },
      {
        titulo: '2. Dados que tratamos',
        paragrafos: [
          'Conta: e-mail, senha (armazenada de forma criptografada pelo provedor de autenticação) e papel na organização.',
          'Uso do produto: nome da organização, OABs e UFs monitoradas, números de processo, prazos derivados do DJEN (incluindo teor da publicação quando disponível), feriados locais, preferências de alerta e registros de execução do robô.',
          'Pagamento: o Despert não armazena dados de cartão. A cobrança ocorre no provedor de pagamento (Asaas); recebemos confirmação de pagamento e referências necessárias para liberar o plano.',
          'Registros técnicos: logs de acesso e auditoria de ações relevantes, para segurança e suporte.',
          'Anúncios: nas páginas públicas (início, entrada e cadastro, Termos e esta Política) usamos, somente se você aceitar no aviso de cookies, o Pixel da Meta, que grava cookies e informa à Meta a visita, a criação de uma conta e, na volta do pagamento, que um pagamento foi enviado (sem valor nem plano), com dados técnicos como endereço IP, navegador e endereço da página. Guardamos com a conta a campanha pela qual você chegou. Não enviamos à Meta OAB, números de processo nem prazos.',
        ],
      },
      {
        titulo: '3. Para que usamos',
        paragrafos: [
          'Prestar o serviço (captura de publicações, cálculo de vencimento, agenda, e-mails de resumo e gestão da equipe).',
          'Cobrar e gerir o plano contratado, incluindo avisos de vencimento do acesso.',
          'Cumprir obrigações legais e defender direitos em eventual disputa.',
          'Melhorar estabilidade e segurança do sistema.',
          'Medir o resultado dos nossos anúncios e decidir a quem mostrá-los. Não vendemos seus dados.',
        ],
      },
      {
        titulo: '4. Bases legais (LGPD)',
        paragrafos: [
          'Execução de contrato e procedimentos preliminares (cadastro, teste e prestação do serviço).',
          'Consentimento, para os cookies de anúncios. Você pode retirá-lo a qualquer momento.',
          'Legítimo interesse, quando cabível, para segurança, prevenção a fraude e melhoria operacional, sem prejudicar direitos do titular.',
          'Cumprimento de obrigação legal ou regulatória, quando aplicável.',
        ],
      },
      {
        titulo: '5. Compartilhamento',
        paragrafos: [
          'Usamos prestadores essenciais: hospedagem da aplicação, banco de dados e autenticação (Supabase), envio de e-mail, orquestração do robô (n8n) e pagamento (Asaas). Eles tratam dados só na medida necessária ao contrato.',
          'A Meta (Facebook e Instagram) recebe os dados de navegação descritos na seção 2 e os trata também segundo a política dela. Você pode mudar sua escolha no fim desta página, bloquear esses cookies no navegador ou ajustar as preferências de anúncios na sua conta da Meta.',
          'O DJEN é consultado para obter publicações públicas; não enviamos ao DJEN dados da sua conta além do necessário à consulta (por exemplo, OAB ou número de processo monitorado).',
        ],
      },
      {
        titulo: '6. Retenção e exclusão',
        paragrafos: [
          'Mantemos os dados enquanto a conta existir e pelo tempo necessário às finalidades acima. Inadimplência ou fim do teste não apagam prazos nem histórico; a exclusão ocorre a pedido do cliente ou quando a conta for encerrada.',
          'Para excluir a organização e os dados associados, solicite pelo suporte. Podemos reter o mínimo exigido por lei ou para comprovação de transações.',
        ],
      },
      {
        titulo: '7. Seus direitos',
        paragrafos: [
          'Você pode solicitar confirmação de tratamento, acesso, correção, anonimização, portabilidade quando aplicável, eliminação dos dados desnecessários e informação sobre compartilhamentos, nos termos da LGPD.',
          'Também pode opor-se a tratamentos baseados em legítimo interesse e peticionar à Autoridade Nacional de Proteção de Dados (ANPD).',
        ],
      },
      {
        titulo: '8. Segurança e alterações',
        paragrafos: [
          'Aplicamos medidas técnicas e organizacionais razoáveis (controle de acesso, segregação por organização e canais criptografados). Nenhum sistema é isento de risco; avise-nos sobre incidentes que afetem sua conta.',
          'Esta política pode ser atualizada. A versão vigente permanece nesta página, com a data de atualização.',
        ],
      },
    ],
  },
}

export function documentoLegal(id: string): DocumentoLegal | null {
  if (id === 'termos' || id === 'privacidade') return DOCUMENTOS[id]
  return null
}

export function formatarDataDocumento(iso: string): string {
  const [ano, mes, dia] = iso.split('-').map(Number)
  if (!ano || !mes || !dia) return iso
  return new Date(Date.UTC(ano, mes - 1, dia)).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

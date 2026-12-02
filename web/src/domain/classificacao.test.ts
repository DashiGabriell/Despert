import { describe, expect, it } from 'vitest'
import {
  classificarPublicacao,
  MOTIVO_DOBRO_ENTE,
  MOTIVO_DOBRO_TEXTO,
  MOTIVO_INFANCIA,
  MOTIVO_PENAL,
} from './classificacao'

describe('classificarPublicacao (ADR-0011)', () => {
  it.each([
    ['AÇÃO PENAL - PROCEDIMENTO ORDINÁRIO', '1ª Vara'],
    ['HABEAS CORPUS CRIMINAL', 'Câmara'],
    ['EXECUÇÃO DA PENA', 'Vara'],
    ['INQUÉRITO POLICIAL', 'Central de Inquéritos'],
    ['Procedimento Comum', '2ª Vara Criminal de Santos'],
    ['APELAÇÃO', '5ª Câmara de Direito Criminal'],
    ['Procedimento Especial', 'Vara do Júri'],
    ['Termo Circunstanciado', 'Juizado Especial'],
  ])('processo penal (%s / %s) conta em dias corridos', (classe, orgao) => {
    expect(classificarPublicacao({ classe, orgao })).toEqual({
      contagem: 'corridos',
      motivoCorridos: MOTIVO_PENAL,
      motivoDobro: null,
    })
  })

  it.each([
    ['APURAÇÃO DE ATO INFRACIONAL', 'Vara'],
    ['ADOÇÃO', 'Vara de Família'],
    ['Procedimento Comum', 'Vara da Infância e da Juventude'],
  ])('infância e juventude (%s / %s) conta em dias corridos', (classe, orgao) => {
    expect(classificarPublicacao({ classe, orgao }).motivoCorridos).toBe(MOTIVO_INFANCIA)
  })

  it.each([
    ['PROCEDIMENTO COMUM CÍVEL', '1ª Vara Cível'],
    ['RECLAMAÇÃO TRABALHISTA', '2ª Vara do Trabalho'],
    ['EXECUÇÃO FISCAL', 'Vara de Execuções Fiscais'],
    ['PROCEDIMENTO DO JUIZADO ESPECIAL CÍVEL', 'Juizado Especial Cível'],
    ['Procedimento Comum', 'Seção Jurídica'],
  ])('cível, trabalhista e fiscal (%s / %s) seguem em dias úteis', (classe, orgao) => {
    expect(classificarPublicacao({ classe, orgao }).contagem).toBe('uteis')
  })

  it('sem classe nem órgão segue em dias úteis', () => {
    expect(classificarPublicacao({ classe: null, orgao: null })).toEqual({
      contagem: 'uteis',
      motivoCorridos: null,
      motivoDobro: null,
    })
  })

  it('sinaliza prazo em dobro quando o texto fala nisso', () => {
    expect(classificarPublicacao({ teor: 'Intime-se a Fazenda para manifestação, com prazo em dobro.' }).motivoDobro).toBe(
      MOTIVO_DOBRO_TEXTO,
    )
  })

  it('sinaliza prazo em dobro quando todos os destinatários são entes públicos, MP ou Defensoria', () => {
    expect(classificarPublicacao({ destinatarios: ['INSTITUTO NACIONAL DO SEGURO SOCIAL - INSS'] }).motivoDobro).toBe(
      MOTIVO_DOBRO_ENTE,
    )
    expect(classificarPublicacao({ destinatarios: ['Município de Campinas', 'Ministério Público do Estado de SP'] }).motivoDobro).toBe(
      MOTIVO_DOBRO_ENTE,
    )
  })

  it('não sinaliza dobro quando um particular também é destinatário, nem sem destinatários', () => {
    expect(classificarPublicacao({ destinatarios: ['JOÃO DA SILVA', 'INSS'] }).motivoDobro).toBeNull()
    expect(classificarPublicacao({ destinatarios: [] }).motivoDobro).toBeNull()
  })
})

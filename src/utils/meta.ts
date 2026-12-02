import { formatarNumero } from '@/utils/formatters'

/** Meta como faixa: mínimo, máximo ou os dois (como a Meta do núcleo no back). */
export interface FaixaMeta {
  minimo: number | null
  maximo: number | null
}

export function temMeta(meta: FaixaMeta): boolean {
  return meta.minimo !== null || meta.maximo !== null
}

/** Ex.: "0,45 a 0,85 kg/dia", "mín. 0,6 kg/dia", "máx. 0,1 kg/dia"; sem limites, "-". */
export function formatarMeta(meta: FaixaMeta, unidade: string): string {
  if (meta.minimo !== null && meta.maximo !== null) {
    return `${formatarNumero(meta.minimo, 3)} a ${formatarNumero(meta.maximo, 3)} ${unidade}`
  }

  if (meta.minimo !== null) {
    return `mín. ${formatarNumero(meta.minimo, 3)} ${unidade}`
  }

  if (meta.maximo !== null) {
    return `máx. ${formatarNumero(meta.maximo, 3)} ${unidade}`
  }

  return '-'
}
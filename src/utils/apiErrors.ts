import { HttpError } from '@/services/http'

function extractMensagem(body: unknown): string | null {
  if (!body || typeof body !== 'object') {
    return null
  }

  const dados = body as Record<string, unknown>
  const mensagem = typeof dados.mensagem === 'string' ? dados.mensagem.trim() : ''
  const campos = extractCampos(dados.campos)

  if (campos.length > 0) {
    const detalhes = campos.join(' ')
    return mensagem ? `${mensagem} ${detalhes}` : detalhes
  }

  return mensagem || null
}

function extractCampos(campos: unknown): string[] {
  if (!Array.isArray(campos)) {
    return []
  }

  return campos
    .map((campo) => (campo && typeof campo === 'object' ? (campo as Record<string, unknown>).mensagem : null))
    .filter((texto): texto is string => typeof texto === 'string' && texto.trim() !== '')
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof HttpError)) {
    return fallback
  }

  const mensagem = extractMensagem(err.body)

  if (mensagem) {
    return mensagem
  }

  if (err.status === 403) {
    return 'Você não tem permissão para realizar esta ação.'
  }

  return fallback
}

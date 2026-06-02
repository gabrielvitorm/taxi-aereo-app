import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatarData(iso: string): string {
  if (!iso) return '-';
  try { return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR }); }
  catch { return iso; }
}

export function formatarHora(hhmm: string): string {
  return hhmm || '-';
}

export function formatarDataHora(iso: string, hora: string): string {
  return `${formatarData(iso)} às ${formatarHora(hora)}`;
}

export function dataParaISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function horaParaString(date: Date): string {
  return format(date, 'HH:mm');
}

export type StatusAlocacao = 'agendado' | 'concluido' | 'cancelado';

export function statusLabel(status: StatusAlocacao | string): string {
  switch (status) {
    case 'agendado': return 'Agendado';
    case 'concluido': return 'Concluído';
    case 'cancelado': return 'Cancelado';
    default: return status || '-';
  }
}

export function statusVariant(status: StatusAlocacao | string): 'warning' | 'success' | 'danger' | 'neutral' {
  switch (status) {
    case 'agendado': return 'warning';
    case 'concluido': return 'success';
    case 'cancelado': return 'danger';
    default: return 'neutral';
  }
}

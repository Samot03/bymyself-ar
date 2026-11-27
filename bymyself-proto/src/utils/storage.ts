import { ContractReport } from '../types';

const STORAGE_KEY = 'bymyself_reports_v1';

export function getSavedReports(): ContractReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Garantir unicidade estrita por identificador
      const seen = new Set<string>();
      const deduped: ContractReport[] = [];
      for (const item of parsed) {
        if (item && item.id && !seen.has(item.id)) {
          seen.add(item.id);
          deduped.push(item);
        }
      }
      return deduped;
    }
    return [];
  } catch (err) {
    console.error('Erro ao aceder ao localStorage:', err);
    return [];
  }
}

export function saveReport(report: ContractReport): boolean {
  try {
    const reports = getSavedReports();
    // Verifica se já existe um relatório com esse identificador
    const existingIndex = reports.findIndex((r) => r.id === report.id);
    if (existingIndex >= 0) {
      // Se existir, substitui-o
      reports[existingIndex] = { ...report };
    } else {
      // Se não existir, adiciona-o uma só vez
      reports.unshift({ ...report });
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return true;
  } catch (err) {
    console.error('Erro ao guardar relatório:', err);
    return false;
  }
}

export function getReportById(id: string): ContractReport | null {
  const reports = getSavedReports();
  return reports.find((r) => r.id === id) || null;
}

export function deleteReport(id: string): boolean {
  try {
    const reports = getSavedReports();
    const updated = reports.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.error('Erro ao eliminar relatório:', err);
    return false;
  }
}

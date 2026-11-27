import React from 'react';
import { CircleDot, ClipboardList, X } from 'lucide-react';

interface TestCriteriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFillDemoLease: () => void;
  onTestMasking: () => void;
  onTestFailure: () => void;
}

export const TestCriteriaModal: React.FC<TestCriteriaModalProps> = ({
  isOpen,
  onClose,
  onFillDemoLease,
  onTestMasking,
  onTestFailure,
}) => {
  if (!isOpen) return null;

  const criteria = [
    {
      title: 'Fluxo Completo de Arrendamento',
      desc: 'Escolher arrendamento → responder às 5 perguntas → ver relatório semáforo → gerar e copiar minuta → consultar em "Os meus relatórios".',
      action: {
        label: 'Preencher fluxo do Tiago',
        onClick: () => {
          onFillDemoLease();
          onClose();
        },
      },
    },
    {
      title: 'Composição Completa das Cláusulas',
      desc: 'Todas as cláusulas mostram cor + ícone + texto de nível, explicação simples, referência legal da base de demonstração e citação "Com base no que disseste:".',
    },
    {
      title: 'Cláusula de Arrecadação Sem Fundamento Suficiente',
      desc: 'A cláusula do uso de arrecadação verbal deve aparecer como "Sem fundamento suficiente", a cinzento e sem cor de risco (não coberta pela base legal de demonstração).',
    },
    {
      title: 'Reavaliação de Cláusula',
      desc: 'No detalhe de qualquer cláusula, clicar em "Pedir reavaliação" e acrescentar novos factos (ex: redução da caução ou esclarecimento sobre obras) deve atualizar a avaliação.',
    },
    {
      title: 'Proteção de Privacidade & Mascaramento',
      desc: 'Digitar NIF (9 dígitos), IBAN ou email no chat faz a app mascarar os dados (***) e exigir confirmação prévia antes de enviar.',
      action: {
        label: 'Testar com NIF/IBAN de exemplo',
        onClick: () => {
          onTestMasking();
          onClose();
        },
      },
    },
    {
      title: 'Simulação de Falha com Recuperação',
      desc: 'O botão escondido de demonstração "Simular falha" simula erro de comunicação com botão "Tentar novamente", preservando todo o histórico de respostas.',
      action: {
        label: 'Ativar simulação de falha',
        onClick: () => {
          onTestFailure();
          onClose();
        },
      },
    },
    {
      title: 'Validação de Resposta Vazia',
      desc: 'Tentar avançar sem escrever ou selecionar uma resposta deve ser bloqueado com mensagem de aviso visível.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-teal-300" />
            <div>
              <h2 className="text-base font-bold">Guia de Testes dos Critérios</h2>
              <p className="text-xs text-teal-200">Roteiro para verificação prática das funcionalidades</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-teal-200 hover:text-white hover:bg-teal-700/50 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-4 overflow-y-auto space-y-3 divide-y divide-slate-100">
          {criteria.map((c, index) => (
            <div key={index} className="pt-3 first:pt-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5">
                  <CircleDot className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-800">{c.title}</span>
                </div>
                <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                  Guia de teste
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-5">{c.desc}</p>
              {c.action && (
                <div className="pl-5 mt-2">
                  <button
                    onClick={c.action.onClick}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    ⚡ {c.action.label}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Usa este guia e as ações rápidas para testar cada cenário na aplicação.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

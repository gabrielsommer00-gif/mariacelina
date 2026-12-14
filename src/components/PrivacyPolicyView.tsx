import { ArrowLeft, ShieldCheck } from 'lucide-react';
import React from 'react';
import type { StoreSettings } from '../types';
import { OrnamentalDivider } from './OrnamentalDivider';

interface PrivacyPolicyViewProps {
  settings: StoreSettings;
  onBack: () => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ settings, onBack }) => {
  return (
    <main className="py-10 sm:py-14 bg-[#F7F1E7] min-h-[70vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#493729] hover:text-[#B08A45] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#B08A45]" />
          <span>Voltar para a loja</span>
        </button>

        <div className="p-6 sm:p-10 rounded-xl bg-[#FCF9F4] border border-[#80613B]/35 space-y-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#80613B]">
            <ShieldCheck className="w-5 h-5 text-[#B08A45]" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Transparência e LGPD
            </span>
          </div>

          <h1 className="font-serif text-3xl font-semibold text-[#1C1712]">
            Política de Privacidade — {settings.storeName}
          </h1>

          <OrnamentalDivider className="mx-0 max-w-xs" />

          <div className="space-y-4 text-sm sm:text-base text-[#1C1712]/85 leading-relaxed">
            <p>
              O <strong>{settings.storeName}</strong> respeita a sua privacidade e trata apenas os
              dados estritamente necessários para atender às solicitações de consulta e reserva de
              peças, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 —
              LGPD).
            </p>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1C1712] mb-1.5">
                1. Quais dados coletamos
              </h2>
              <p>
                Para navegar pelo catálogo não exigimos cadastro nem login. Quando você envia uma
                solicitação pela Sacola de Interesse, coletamos apenas seu <strong>nome</strong>,{' '}
                <strong>número de WhatsApp</strong>, cidade/bairro e eventuais observações informadas
                voluntariamente por você, além dos códigos das peças selecionadas.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1C1712] mb-1.5">
                2. Finalidade do uso
              </h2>
              <p>
                Essas informações são utilizadas exclusivamente para identificar sua solicitação,
                verificar a disponibilidade física das peças únicas e retornar o contato via
                WhatsApp. Não vendemos, alugamos ou compartilhamos seus dados com terceiros para fins
                publicitários.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1C1712] mb-1.5">
                3. Armazenamento local e segurança
              </h2>
              <p>
                A lista de peças da sua sacola fica salva temporariamente no seu próprio navegador
                para facilitar sua navegação. Os registros de atendimento ficam protegidos em área
                administrativa autenticada.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1C1712] mb-1.5">
                4. Seus direitos
              </h2>
              <p>
                Você pode solicitar a confirmação, correção ou exclusão dos dados de suas
                solicitações a qualquer momento pelos canais de atendimento da loja física situada na{' '}
                {settings.address}, {settings.neighborhood}, {settings.cityState}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

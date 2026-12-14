import { Clock, ExternalLink, Instagram, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import React from 'react';
import type { StoreSettings } from '../types';
import { buildGoogleMapsUrl, buildWhatsAppUrl, sanitizeExternalHref } from '../utils/format';

interface ContactModalProps {
  isOpen: boolean;
  settings: StoreSettings;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, settings, onClose }) => {
  if (!isOpen) return null;

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.storeName}! Gostaria de falar com o atendimento da loja.`
  );
  const mapsUrl = buildGoogleMapsUrl(settings);
  const instagramHref = sanitizeExternalHref(settings.instagramUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#100D0A]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Atendimento da loja"
    >
      <div className="w-full max-w-md rounded-xl bg-[#F7F1E7] border border-[#B08A45]/50 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#100D0A] border-b border-[#B08A45]/40 flex items-center justify-between text-[#F7F1E7]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B879]">
              Atendimento
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#F7F1E7]">
              Falar com a {settings.storeName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de atendimento"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-sm text-[#D6B879] hover:bg-[#1C1712] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-[#1C1712]">
          {/* WhatsApp */}
          <div className="p-4 rounded-lg bg-[#FCF9F4] border border-[#80613B]/30 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-[#1C1712]">
              <MessageCircle className="w-4 h-4 text-[#B08A45]" />
              <span>WhatsApp da Loja</span>
            </div>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-primary w-full min-h-[42px] px-4 py-2 rounded-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <span>Iniciar conversa ({settings.whatsappNumber})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <p className="text-xs text-[#493729]/75">
                Número de WhatsApp ainda não configurado no Painel Administrativo. Você pode
                enviar solicitações pela sacola ou visitar nosso perfil no Instagram.
              </p>
            )}
          </div>

          {settings.phoneDisplay && (
            <div className="flex items-center gap-2.5 px-1 text-[#1C1712]/90">
              <Phone className="w-4 h-4 text-[#B08A45] shrink-0" />
              <span>{settings.phoneDisplay}</span>
            </div>
          )}

          {/* Hours */}
          <div className="flex items-start gap-2.5 px-1 text-[#1C1712]/90">
            <Clock className="w-4 h-4 text-[#B08A45] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#1C1712]">Horário</p>
              <p className="text-xs text-[#493729]/80">{settings.hours}</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-2.5 px-1 text-[#1C1712]/90">
            <MapPin className="w-4 h-4 text-[#B08A45] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#1C1712]">{settings.address}</p>
              <p className="text-xs text-[#493729]/80 mb-1.5">
                {settings.neighborhood} — {settings.cityState}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#80613B] underline hover:text-[#1C1712]"
              >
                <span>Ver no Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Instagram */}
          <a
            href={instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold-secondary-light w-full min-h-[42px] px-4 py-2 rounded-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Instagram className="w-4 h-4 text-[#B08A45]" />
            <span>Instagram {settings.instagramHandle}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

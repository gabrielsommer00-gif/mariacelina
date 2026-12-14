import { Home, MessageCircle, ShoppingBag, User, Users } from 'lucide-react';
import React from 'react';

interface MobileBottomNavProps {
  activeTab: string;
  bagCount: number;
  onHome: () => void;
  onFeminino: () => void;
  onMasculino: () => void;
  onBag: () => void;
  onContact: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  bagCount,
  onHome,
  onFeminino,
  onMasculino,
  onBag,
  onContact,
}) => {
  const items = [
    { id: 'inicio', label: 'Início', icon: Home, onClick: onHome },
    { id: 'feminino', label: 'Feminino', icon: User, onClick: onFeminino },
    { id: 'masculino', label: 'Masculino', icon: Users, onClick: onMasculino },
    {
      id: 'sacola',
      label: bagCount > 0 ? `Sacola (${bagCount})` : 'Sacola',
      icon: ShoppingBag,
      onClick: onBag,
    },
    { id: 'contato', label: 'Contato', icon: MessageCircle, onClick: onContact },
  ];

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#100D0A]/96 backdrop-blur-md border-t border-[#B08A45]/40"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] px-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#D6B879] font-semibold' : 'text-[#E8DCC5]/70 hover:text-[#D6B879]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
              <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

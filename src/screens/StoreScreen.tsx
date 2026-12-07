import React from 'react';
import { ShoppingBag } from 'lucide-react';
import type { UiStrings } from '../utils/i18n';

interface StoreScreenProps {
  strings: UiStrings;
}

export const StoreScreen: React.FC<StoreScreenProps> = ({ strings }) => {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 text-center">
      <div className="cosmic-ring-glow mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e6b873]/70 bg-[#151128] text-[#f6d89c]">
        <ShoppingBag className="h-7 w-7" />
      </div>
      <h2 className="font-cosmic gold-gradient-text text-4xl font-semibold tracking-wide">
        {strings.comingSoon}
      </h2>
    </div>
  );
};

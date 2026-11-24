import React from 'react';

interface BilingualTermProps {
  en: string;
  zh: string;
  showZh: boolean;
  underline?: boolean;
}

export const BilingualTerm: React.FC<BilingualTermProps> = ({
  en,
  zh,
  showZh,
  underline = false,
}) => {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span
        className={
          underline
            ? 'font-semibold text-[#0F172A] underline decoration-[#0284C7] decoration-2 underline-offset-4'
            : 'font-medium text-[#0F172A]'
        }
      >
        {en}
      </span>
      {showZh && (
        <span className="text-[0.82em] font-normal text-[#475569]">
          ({zh})
        </span>
      )}
    </span>
  );
};

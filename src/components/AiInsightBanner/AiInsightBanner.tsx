import { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, RefreshCw, ArrowLeft } from 'lucide-react';
import type { AIInsight } from '../../types/crm';
import { ElitButton } from '../ui/ElitPrimitives';

interface AiInsightBannerProps {
  insight: AIInsight | null;
  isGenerating: boolean;
  onGenerate: () => void;
  onExecuteNextAction: (action: AIInsight['nextAction']) => void;
}

export function AiInsightBanner({
  insight,
  isGenerating,
  onGenerate,
  onExecuteNextAction,
}: AiInsightBannerProps) {
  const [expanded, setExpanded] = useState(true);

  if (isGenerating) {
    return (
      <section
        role="status"
        aria-busy="true"
        className="rounded-[10px] border border-[#D5DFFF] bg-[#F8FAFF] p-4 space-y-2.5"
      >
        <div className="flex items-center gap-2 text-[14px] font-semibold text-[#2447D8]">
          <Sparkles className="w-4 h-4 animate-pulse shrink-0" />
          <span>در حال تولید تحلیل هوشمند مشتری…</span>
        </div>
        <div className="space-y-2 animate-pulse">
          <div className="h-3 bg-[#E4E8FF] rounded w-4/5" />
          <div className="h-3 bg-[#EEF2FF] rounded w-3/5" />
        </div>
      </section>
    );
  }

  /* Authentic Elit "Not Yet Generated" State: Clear message + "تولید تحلیل" button */
  if (!insight) {
    return (
      <section
        aria-label="تحلیل هوشمند مشتری"
        className="rounded-[10px] border border-dashed border-[#D5D9E5] bg-[#FAFBFD] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-9 h-9 rounded-[9px] bg-[#F0F3FF] text-[#2447D8] flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-[14.5px] font-semibold text-[#142033]">تحلیل هوشمند مشتری</h3>
            <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
              برای مرور آخرین اتفاق مهم، نیازها، تعهدات باز، ریسک‌ها و بهترین اقدام بعدی، تحلیل هوشمند را تولید کنید.
            </p>
          </div>
        </div>

        <ElitButton
          variant="outline"
          onClick={() => {
            setExpanded(true);
            onGenerate();
          }}
          className="text-[#2447D8] border-[#D5DFFF] hover:bg-[#F0F3FF] shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>تولید تحلیل</span>
        </ElitButton>
      </section>
    );
  }

  /* Generated AI Insight State */
  return (
    <section
      aria-label="تحلیل هوشمند مشتری"
      className="rounded-[10px] bg-[#F8FAFF] border border-[#D5DFFF] overflow-hidden"
    >
      <div className="px-5 py-3 flex items-center justify-between gap-3 bg-[#F0F3FF]/60 border-b border-[#E3EAFF]">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-[#2447D8] shrink-0" />
          <h3 className="text-[14px] font-semibold text-[#142033]">تحلیل هوشمند مشتری</h3>
          <span className="text-[12.5px] text-[#6E7480]">· {insight.generatedAt}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onGenerate}
            className="text-[12.5px] text-[#4B5563] hover:text-[#2447D8] inline-flex items-center gap-1 px-2 py-1 rounded-[6px] hover:bg-white/80 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>به‌روزرسانی</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="text-[12.5px] text-[#4B5563] hover:text-[#142033] inline-flex items-center gap-1 px-2 py-1 rounded-[6px] hover:bg-white/80 transition-colors"
          >
            <span>{expanded ? 'جمع کردن' : 'نمایش'}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-5 py-4 space-y-4 text-[14px]">
          <p className="text-[#142033] leading-7">{insight.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[8px] bg-white border border-[#E5E5E5] p-3.5 space-y-1.5">
              <p className="text-[12.5px] font-semibold text-[#142033]">تعهدات و نیازهای باز</p>
              <ul className="space-y-1.5 text-[#4B5563] text-[13.5px]">
                {insight.commitments.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2447D8] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[8px] bg-white border border-amber-200 p-3.5 space-y-1.5">
              <p className="text-[12.5px] font-semibold text-amber-800">ریسک‌ها و نکات حساس</p>
              <ul className="space-y-1.5 text-[#4B5563] text-[13.5px]">
                {insight.risks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E3EAFF]">
            <div className="text-[13.5px] text-[#4B5563]">
              <span className="font-semibold text-[#2447D8] me-1.5">بهترین اقدام بعدی:</span>
              <span>{insight.nextAction.detail}</span>
            </div>

            <ElitButton
              variant="primary"
              size="sm"
              onClick={() => onExecuteNextAction(insight.nextAction)}
            >
              <span>{insight.nextAction.label}</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </ElitButton>
          </div>
        </div>
      )}
    </section>
  );
}

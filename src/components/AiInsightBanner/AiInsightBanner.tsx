import { useState } from 'react';
import {
  ArrowLeft, ChevronDown, ChevronUp, ListChecks, LoaderCircle, RefreshCw, Sparkles, TriangleAlert,
} from 'lucide-react';
import type { AIInsight } from '../../types/crm';
import { ElitButton } from '../ui/ElitPrimitives';

const conversation = new URL('./conversation.svg', import.meta.url).href;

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
  const generate = () => {
    setExpanded(true);
    onGenerate();
  };

  return (
    <section
      aria-label="تحلیل هوشمند مشتری"
      aria-busy={isGenerating}
      className="@container overflow-hidden rounded-[14px] border border-[#D5DFFF] bg-white shadow-[0_3px_12px_#2447D80A]"
    >
      <div
        className="flex flex-col gap-3 p-4 @min-[520px]:flex-row @min-[520px]:items-center @min-[520px]:justify-between @min-[620px]:px-6"
        style={{
          background: 'radial-gradient(ellipse 180px 125% at 92% 70%, #DDE6FF, transparent), linear-gradient(105deg, #EEF1FF, #FAFBFF 53%, #F2F6FF)',
        }}
      >
        <div className="flex items-center gap-3 @min-[620px]:gap-4">
          <img
            alt=""
            src={conversation}
            className={`shrink-0 ${insight ? 'w-12' : 'w-16 @min-[620px]:w-[84px]'} ${isGenerating ? 'motion-safe:animate-pulse' : ''}`}
          />
          <div>
            <h2 className="text-[16px] font-bold leading-7 text-[#182D6C] @min-[620px]:text-[18px]">
              تحلیل هوشمند مشتری
            </h2>
            <p role="status" className="mt-1 text-[13px] leading-6 text-elit-ink-secondary">
              {isGenerating
                ? 'در حال بررسی تعاملات مشتری…'
                : insight
                  ? `آخرین به‌روزرسانی · ${insight.generatedAt}`
                  : 'خلاصهٔ تعاملات، ریسک‌ها و پیشنهاد پیگیری بعدی را ببینید.'}
            </p>
          </div>
        </div>

        {insight ? (
          <div className="flex shrink-0 items-center gap-1 self-end @min-[520px]:self-center">
            <ElitButton variant="ghost" size="sm" onClick={generate} disabled={isGenerating}>
              <RefreshCw className={`size-3.5 ${isGenerating ? 'motion-safe:animate-spin' : ''}`} />
              به‌روزرسانی
            </ElitButton>
            <ElitButton
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
            >
              {expanded ? 'جمع کردن' : 'نمایش'}
              {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </ElitButton>
          </div>
        ) : (
          <ElitButton
            variant="primary"
            onClick={generate}
            disabled={isGenerating}
            className="shrink-0 shadow-[0_4px_10px_#2447D826] disabled:cursor-wait"
          >
            {isGenerating ? <LoaderCircle className="size-4 motion-safe:animate-spin" /> : <Sparkles className="size-4" />}
            {isGenerating ? 'در حال تحلیل' : 'تولید تحلیل'}
          </ElitButton>
        )}
      </div>

      {insight && expanded && (
        <div className="border-t border-[#E3EAFF]">
          <div className="space-y-4 p-4 @min-[620px]:px-6">
            <p className="text-[14px] leading-7 text-elit-ink">{insight.summary}</p>
            <div className="grid gap-5 border-t border-[#ECEEF4] pt-4 @min-[580px]:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-elit-ink">
                  <ListChecks className="size-4 text-elit-primary" />
                  تعهدات و نیازهای باز
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 ps-4 text-[13px] leading-6 text-elit-ink-secondary marker:text-elit-primary">
                  {insight.commitments.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="@min-[580px]:border-s @min-[580px]:border-[#ECEEF4] @min-[580px]:ps-5">
                <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-elit-ink">
                  <TriangleAlert className="size-4 text-amber-600" />
                  ریسک‌ها و نکات حساس
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 ps-4 text-[13px] leading-6 text-elit-ink-secondary marker:text-amber-500">
                  {insight.risks.map((risk) => <li key={risk}>{risk}</li>)}
                </ul>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-[#E3EAFF] bg-[#F8FAFF] px-4 py-3 @min-[580px]:flex-row @min-[580px]:items-center @min-[620px]:px-6">
            <div className="flex-1 text-[13px] leading-6 text-elit-ink-secondary">
              <h3 className="font-semibold text-elit-primary">اقدام پیشنهادی</h3>
              <p>{insight.nextAction.detail}</p>
            </div>
            <ElitButton
              variant="primary"
              size="sm"
              onClick={() => onExecuteNextAction(insight.nextAction)}
            >
              {insight.nextAction.label}
              <ArrowLeft className="size-3.5" />
            </ElitButton>
          </div>
        </div>
      )}
    </section>
  );
}

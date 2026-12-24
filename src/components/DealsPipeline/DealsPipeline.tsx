import { Plus, Check, Trophy, XCircle, RotateCcw, Calendar, User } from 'lucide-react';
import type { Deal } from '../../types/crm';
import { PIPELINE_STAGES } from '../../data/mockCustomers';
import { ElitBadge, ElitButton, ElitCard } from '../ui/ElitPrimitives';
import { formatToman, toPersianDigits } from '../../utils/format';

interface DealsPipelineProps {
  deals: Deal[];
  onMoveStage: (dealId: string, stageId: string) => void;
  onChangeStatus: (dealId: string, status: Deal['status']) => void;
  onOpenCreateDeal: () => void;
}

export function DealsPipeline({
  deals,
  onMoveStage,
  onChangeStatus,
  onOpenCreateDeal,
}: DealsPipelineProps) {
  const openDeals = deals.filter((d) => d.status === 'open');
  const totalOpenAmount = openDeals.reduce((sum, d) => sum + d.amount, 0);

  return (
    <section aria-label="فرصت‌ها و مسیر فروش" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-semibold text-[#142033]">فرصت‌ها و مسیر فروش</h3>
          <p className="text-[13.5px] text-[#6E7480] mt-0.5 tabular-nums">
            {openDeals.length > 0
              ? `${toPersianDigits(openDeals.length)} فرصت باز · مجموع ${formatToman(totalOpenAmount)}`
              : 'فرصت فروش فعالی ثبت نشده است'}
          </p>
        </div>

        <ElitButton variant="primary" onClick={onOpenCreateDeal}>
          <Plus className="w-4 h-4" />
          <span>ایجاد فرصت فروش</span>
        </ElitButton>
      </div>

      {deals.length === 0 ? (
        <ElitCard className="py-14 border-dashed text-center space-y-3">
          <p className="text-[14px] font-medium text-[#4B5563]">این مشتری فرصت فروشی ندارد.</p>
          <ElitButton variant="soft" onClick={onOpenCreateDeal}>
            <Plus className="w-4 h-4" />
            <span>ایجاد فرصت فروش</span>
          </ElitButton>
        </ElitCard>
      ) : (
        <div className="space-y-4">
          {deals.map((deal) => {
            const stageIdx = PIPELINE_STAGES.findIndex((s) => s.id === deal.stageId);
            const currentStage = stageIdx >= 0 ? PIPELINE_STAGES[stageIdx] : PIPELINE_STAGES[0];
            const progress =
              deal.status === 'won' ? 100 : deal.status === 'lost' ? 0 : currentStage.probability;

            return (
              <ElitCard key={deal.id} className="p-5 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="text-[16px] font-semibold text-[#142033]">{deal.title}</h4>
                      <ElitBadge
                        tone={
                          deal.status === 'won'
                            ? 'emerald'
                            : deal.status === 'lost'
                              ? 'rose'
                              : 'primary'
                        }
                        dot
                        className="tabular-nums"
                      >
                        {deal.status === 'won'
                          ? 'موفق · ۱۰۰٪'
                          : deal.status === 'lost'
                            ? 'ناموفق'
                            : `${currentStage.shortLabel} · ${toPersianDigits(progress)}٪`}
                      </ElitBadge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#6E7480]">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {deal.owner}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-4 h-4" />
                        تخمین بسته شدن: {deal.expectedClose}
                      </span>
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="text-[18px] font-bold text-[#142033] tabular-nums">
                      {formatToman(deal.amount)}
                    </div>
                    <div className="text-[12.5px] text-[#6E7480]">آخرین تغییر: {deal.updatedAt}</div>
                  </div>
                </div>

                {/* Horizontal Pipeline Stepper using Elit exact surface/primary tokens */}
                <div
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2"
                  role="group"
                  aria-label="مراحل مسیر فروش"
                >
                  {PIPELINE_STAGES.map((stage, idx) => {
                    const isCompleted =
                      deal.status === 'won' || (deal.status === 'open' && idx < stageIdx);
                    const isCurrent = deal.status === 'open' && idx === stageIdx;

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => onMoveStage(deal.id, stage.id)}
                        className={`text-start p-3 rounded-[8px] border transition-colors ${
                          isCurrent
                            ? 'bg-[#F0F3FF] border-[#2447D8] text-[#2447D8]'
                            : isCompleted
                              ? 'bg-emerald-50/60 border-emerald-200 text-[#142033] hover:bg-emerald-50'
                              : 'bg-[#F5F6F9] border-transparent text-[#4B5563] hover:bg-[#F0F3FF]/60 hover:text-[#142033]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums ${
                              isCompleted
                                ? 'bg-emerald-600 text-white'
                                : isCurrent
                                  ? 'bg-[#2447D8] text-white'
                                  : 'bg-[#E5E5E5] text-[#4B5563]'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-3 h-3 stroke-[3]" />
                            ) : (
                              toPersianDigits(idx + 1)
                            )}
                          </span>
                          <span className="text-[12.5px] font-semibold tabular-nums">
                            {toPersianDigits(stage.probability)}٪
                          </span>
                        </div>
                        <div className="text-[13.5px] font-medium leading-snug">
                          {stage.shortLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[#F0F1F5] flex items-center justify-end gap-2">
                  {deal.status === 'open' ? (
                    <>
                      <ElitButton
                        variant="ghost"
                        size="sm"
                        onClick={() => onChangeStatus(deal.id, 'lost')}
                        className="text-[#6E7480] hover:text-rose-700 hover:bg-rose-50"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>ناموفق</span>
                      </ElitButton>
                      <ElitButton
                        variant="soft"
                        size="sm"
                        onClick={() => onChangeStatus(deal.id, 'won')}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                      >
                        <Trophy className="w-4 h-4" />
                        <span>بستن موفق</span>
                      </ElitButton>
                    </>
                  ) : (
                    <ElitButton
                      variant="soft"
                      size="sm"
                      onClick={() => onChangeStatus(deal.id, 'open')}
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>بازگشایی فرصت</span>
                    </ElitButton>
                  )}
                </div>
              </ElitCard>
            );
          })}
        </div>
      )}
    </section>
  );
}

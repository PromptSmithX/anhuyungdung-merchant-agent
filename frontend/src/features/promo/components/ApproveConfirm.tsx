import { formatNumber, formatPercent } from '@/lib/format';
import type { CampaignDraft, ToolOutput } from '@/contracts';
import { BottomSheet } from '@/patterns/BottomSheet';
import { StickyBottomAction } from '@/patterns/StickyBottomAction';
import { Button } from '@/ui/Button';
import { Money } from '@/ui/Money';
import { channelLabel, VERDICT_META } from '../meta';
import { useApproveCampaign } from '../hooks/useDraftCampaign';

export interface ApproveConfirmProps {
  storeId: string;
  draft: ToolOutput<'draft_campaign'>;
  /** % giảm sẽ gửi đi (mặc định draft.discountPct) */
  discountPct?: number;
  simulation?: ToolOutput<'simulate_promo'>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApproved?: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-body text-text-muted shrink-0">{label}</span>
      <span className="text-body font-semibold text-text text-right">{children}</span>
    </div>
  );
}

/** Bước xác nhận cuối trước khi Duyệt: không có gì tự chạy trước khi người dùng bấm "Xác nhận". */
export function ApproveConfirm({
  storeId,
  draft,
  discountPct,
  simulation,
  open,
  onOpenChange,
  onApproved,
}: ApproveConfirmProps) {
  const approve = useApproveCampaign(storeId);
  const pct = discountPct ?? draft.discountPct;
  const sim = simulation ?? draft.simulation;

  const confirm = () => {
    const payload: CampaignDraft = {
      id: draft.id,
      title: draft.title,
      targetSegment: draft.targetSegment,
      targetCount: draft.targetCount,
      discountPct: pct,
      validDays: draft.validDays,
      messageTemplate: draft.messageTemplate,
      channel: draft.channel,
      expectedRoiPct: draft.expectedRoiPct,
      status: 'draft',
      isSimulated: true,
    };
    approve.mutate(payload, {
      onSuccess: () => {
        onApproved?.();
        onOpenChange(false);
      },
    });
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        if (!approve.isPending) onOpenChange(next);
      }}
      title="Xác nhận duyệt chiến dịch"
      contentClassName="p-0"
    >
      <div className="flex flex-col">
        <div className="p-4 flex flex-col gap-3">
          <p className="text-body text-text">
            Bạn sắp gửi ưu đãi đến <strong>{formatNumber(draft.targetCount)} khách</strong>. Agent chỉ thực hiện sau khi
            bạn xác nhận.
          </p>

          <div className="bg-bg rounded-md px-4 divide-y divide-border/60">
            <Row label="Chiến dịch">{draft.title}</Row>
            <Row label="Ưu đãi">
              Giảm {formatPercent(pct)} · {formatNumber(draft.validDays)} ngày
            </Row>
            <Row label="Kênh gửi">{channelLabel(draft.channel)}</Row>
            {sim && (
              <Row label="Lợi nhuận ròng dự kiến">
                <Money
                  value={sim.netProfit}
                  sign={VERDICT_META[sim.verdict].sign}
                  size="body"
                  className={`font-bold ${VERDICT_META[sim.verdict].text}`}
                />
              </Row>
            )}
          </div>

          {approve.isError && (
            <p role="alert" className="text-body text-danger">
              Chưa duyệt được chiến dịch. Bạn thử lại nhé.
            </p>
          )}
        </div>

        <StickyBottomAction
          label={approve.isError ? 'Thử lại' : 'Xác nhận duyệt'}
          loading={approve.isPending}
          onClick={confirm}
          className="sticky"
          secondaryAction={
            <Button variant="ghost" size="md" disabled={approve.isPending} onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
          }
        />
      </div>
    </BottomSheet>
  );
}

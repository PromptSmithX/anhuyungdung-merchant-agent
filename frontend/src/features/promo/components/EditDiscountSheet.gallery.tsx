import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toolSchemas } from '@/contracts';
import draftRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/draft_campaign.json';
import { Button } from '@/ui/Button';
import { EditDiscountBody, EditDiscountSheet } from './EditDiscountSheet';
import { ApproveConfirm } from './ApproveConfirm';
import { RecommendationFlow } from './RecommendationFlow';

const draft = toolSchemas.draft_campaign.output.parse(draftRaw);
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

/** Khung giả lập sheet để chụp ảnh nội dung (sheet thật bấm nút bên dưới). */
function SheetFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface rounded-t-lg border border-border shadow-sheet overflow-hidden">
      <div className="px-4 py-3 border-b border-border/50 text-subheading font-bold">{title}</div>
      {children}
    </div>
  );
}

export function EditDiscountSheetGallery() {
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <QueryClientProvider client={client}>
      <div className="flex flex-col gap-6 p-4 bg-bg">
        <section className="flex flex-col gap-2">
          <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">Nội dung sheet "Sửa % giảm"</h4>
          <SheetFrame title="Sửa % giảm">
            <EditDiscountBody storeId="tiem-banh-an-nhien" value={15} onSave={() => undefined} />
          </SheetFrame>
        </section>
        <section className="flex flex-col gap-2">
          <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">Nội dung sheet xác nhận Duyệt</h4>
          <SheetFrame title="Xác nhận duyệt chiến dịch">
            <div className="p-4 text-body text-text-muted">Mở bằng nút bên dưới (sheet thật, có mutation).</div>
          </SheetFrame>
        </section>
        <div className="flex gap-2">
          <Button shape="pill" variant="outline-brand" onClick={() => setEdit(true)}>
            Mở sheet Sửa % giảm
          </Button>
          <Button shape="pill" onClick={() => setConfirm(true)}>
            Mở xác nhận Duyệt
          </Button>
        </div>
        <EditDiscountSheet open={edit} onOpenChange={setEdit} storeId="tiem-banh-an-nhien" value={15} onSave={() => undefined} />
        <ApproveConfirm open={confirm} onOpenChange={setConfirm} storeId="tiem-banh-an-nhien" draft={draft} />
        <section className="flex flex-col gap-2">
          <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide">Luồng đầy đủ (Duyệt / Sửa / Bỏ)</h4>
          <RecommendationFlow data={draft} showSimulation />
        </section>
      </div>
    </QueryClientProvider>
  );
}

export default EditDiscountSheetGallery;

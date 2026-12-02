import type { ReactNode } from 'react';
import { MONI_SUGGESTIONS } from '../constants';
import { Composer } from './Composer';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
        {title}
      </h4>
      <div className="bg-bg rounded-lg overflow-hidden border border-border/50">{children}</div>
    </section>
  );
}

export function ComposerGallery() {
  return (
    <div className="flex flex-col gap-5 p-4 bg-bg max-w-md mx-auto">
      <Block title="Trạng thái chờ (Ô nhập pill + Nút gửi hồng)">
        <Composer onSend={() => undefined} />
      </Block>

      <Block title="Trạng thái đang stream (Nút dừng vuông)">
        <Composer onSend={() => undefined} onStop={() => undefined} streaming={true} />
      </Block>

      <Block title="Placeholder tùy biến">
        <Composer
          placeholder="Hỏi về khuyến mãi hoặc doanh thu…"
          onSend={() => undefined}
        />
      </Block>

      <Block title="Moni variant (Nút mở gợi ý gửi ngay)">
        <Composer
          variant="moni"
          suggestions={MONI_SUGGESTIONS}
          onSend={() => undefined}
        />
      </Block>
    </div>
  );
}

export default ComposerGallery;

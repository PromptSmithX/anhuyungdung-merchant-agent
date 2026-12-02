import { useState } from 'react';
import type { CustomerAttention, GoldenHour } from '@/contracts';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import { MoniOnboardingSheet } from './MoniOnboardingSheet';

const fixtureGoldenHour = overviewFixture.data.goldenHour as GoldenHour;
const fixtureCustomers = overviewFixture.data.customers as CustomerAttention;

export function MoniOnboardingSheetGallery() {
  const [slide, setSlide] = useState(0);
  const [withNullData, setWithNullData] = useState(false);

  return (
    <div className="w-full max-w-mobile mx-auto p-4 flex flex-col gap-4 bg-bg">
      <div className="flex flex-wrap items-center gap-2">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSlide(idx)}
            className={`px-3 py-1 rounded-full text-caption font-semibold border cursor-pointer ${
              slide === idx
                ? 'bg-brand text-brand-fg border-brand'
                : 'bg-surface text-text border-border'
            }`}
          >
            Slide {idx + 1}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setWithNullData((prev) => !prev)}
          className="px-3 py-1 rounded-full text-caption font-semibold border bg-surface text-text border-border cursor-pointer"
        >
          {withNullData ? 'Dữ liệu fixture' : 'Dữ liệu null'}
        </button>
      </div>

      <div className="relative h-mobile-screen border border-border rounded-lg overflow-hidden bg-bg">
        <MoniOnboardingSheet
          key={`${slide}-${withNullData}`}
          open
          portal={false}
          initialSlide={slide}
          goldenHour={withNullData ? null : fixtureGoldenHour}
          customers={withNullData ? null : fixtureCustomers}
          onClose={() => {}}
        />
      </div>
    </div>
  );
}

export default MoniOnboardingSheetGallery;

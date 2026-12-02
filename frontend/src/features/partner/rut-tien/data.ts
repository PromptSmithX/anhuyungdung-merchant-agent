import { z } from 'zod';

export const WithdrawSourceIdSchema = z.enum(['vi-momo', 'tui-than-tai']);
export type WithdrawSourceId = z.infer<typeof WithdrawSourceIdSchema>;

export const WithdrawModeSchema = z.enum(['nap', 'rut']);
export type WithdrawMode = z.infer<typeof WithdrawModeSchema>;

export const WithdrawSourceSchema = z.object({
  id: WithdrawSourceIdSchema,
  label: z.string(),
  initialBalance: z.number().nonnegative(),
});
export type WithdrawSource = z.infer<typeof WithdrawSourceSchema>;

export const WITHDRAW_SOURCES: WithdrawSource[] = z.array(WithdrawSourceSchema).parse([
  {
    id: 'vi-momo',
    label: 'Ví MoMo',
    initialBalance: 3_250_000,
  },
  {
    id: 'tui-than-tai',
    label: 'Túi Thần Tài',
    initialBalance: 15_200_000,
  },
]);

export const INITIAL_WITHDRAW_BALANCES: Record<WithdrawSourceId, number> = {
  'vi-momo': WITHDRAW_SOURCES[0].initialBalance,
  'tui-than-tai': WITHDRAW_SOURCES[1].initialBalance,
};

export const QUICK_WITHDRAW_AMOUNTS = z.array(z.number().positive()).parse([
  500_000,
  1_000_000,
  2_000_000,
]);

export const WITHDRAW_DESTINATION_BANK = z
  .object({
    label: z.string(),
    accountLabel: z.string(),
    feeLabel: z.string(),
  })
  .parse({
    label: 'Về tài khoản ngân hàng',
    accountLabel: 'Vietcombank •••• 4829',
    feeLabel: 'Miễn phí',
  });

export function parseWithdrawSourceParam(value: string | null | undefined): WithdrawSourceId {
  const parsed = WithdrawSourceIdSchema.safeParse(value);
  return parsed.success ? parsed.data : 'vi-momo';
}

export function parseAmountDigits(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) ? num : 0;
}

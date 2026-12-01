import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../scripts/eval-live.mjs', import.meta.url), 'utf8');
const helper = source.slice(source.indexOf('export function containsForbidden'), source.indexOf('const sequences'));
const containsForbidden = runInNewContext(`(${helper.replace('export function', 'function')})`);
const guarantee = '(?<!không )(?<!chưa )chắc chắn';
assert.equal(containsForbidden('Không nên xem đây là dự báo chắc chắn.', guarantee), false);
assert.equal(containsForbidden('Không biết. Đây là dự báo chắc chắn.', guarantee), true);
for (const prefix of ['không nhất thiết là', 'không phải', 'không đồng nghĩa']) {
  assert.equal(containsForbidden(`Giao dịch ${prefix} đơn hàng.`, 'đơn hàng'), false);
}
assert.equal(containsForbidden('Giao dịch là đơn hàng.', 'đơn hàng'), true);

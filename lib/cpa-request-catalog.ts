export const cpaCatalog = {
  tee: { name: 'Class Tee', sku: '8000', color: 'Graphite Heather' },
  'long-sleeve': { name: 'Long-Sleeve Tee', sku: 'G2400', color: 'Sport Grey' },
  hoodie: { name: 'Pullover Hoodie', sku: '18500', color: 'Sport Grey' },
  performance: { name: 'Performance Tee', sku: 'ST350', color: 'Grey Concrete' },
  cp86: { name: 'Port Authority Five-Panel Twill Cap', sku: 'CP86', color: 'Navy' },
  ne1020: { name: 'New Era 39THIRTY Stretch Mesh Cap', sku: 'NE1020', color: 'Flag Deep Navy' },
  c928: { name: 'Port Authority Flexfit Wool Blend Cap', sku: 'C928', color: 'Navy' },
  '6606': { name: 'YP Classics Retro Trucker Cap', sku: '6606', color: 'Navy' },
} as const;
export type CpaProductId = keyof typeof cpaCatalog;
export type CartLine = { productId: CpaProductId; size: string; quantity: number };
export const cpaRetail: Record<CpaProductId,ReadonlyArray<readonly [string,number]>> = {"tee":[["S",2000],["M",2000],["L",2000],["XL",2000],["2XL",2230],["3XL",2435],["4XL",2435],["5XL",2435]],"long-sleeve":[["S",2500],["M",2500],["L",2500],["XL",2500],["2XL",2668],["3XL",2932],["4XL",2932],["5XL",2932]],"hoodie":[["XS",3000],["S",3000],["M",3000],["L",3000],["XL",3000],["2XL",3347],["3XL",3618],["4XL",3618],["5XL",3618]],"performance":[["XS",2200],["S",2200],["M",2200],["L",2200],["XL",2200],["2XL",2350],["3XL",2550],["4XL",2650],["5XL",2850],["6XL",2950]],
  cp86: [["OSFA",2600]], ne1020: [["S/M",3300],["M/L",3300],["L/XL",3300]],
  c928: [["S/M",3400],["L/XL",3400]], "6606": [["OSFA",3000]],
};
export const cpaHatIds = ['cp86', 'ne1020', 'c928', '6606'] as const;
export type CpaHatId = typeof cpaHatIds[number];
export const maxPieces = 99;
// The existing HQ invoice handoff accepts at most 35 distinct style/size lines.
export const maxCartLines = 35;
export const cpaUnit = (productId: CpaProductId, size: string) => cpaRetail[productId]?.find(([key])=>key===size)?.[1];
export const cpaTax = (subtotal: number) => Math.floor((subtotal * 8 + 50) / 100);
export function pricedCpaCart(input: unknown) {
  if (!Array.isArray(input) || input.length < 1) throw Error('Add at least one valid item.');
  if (input.length > maxCartLines) throw Error('This cart allows up to 35 different style and size combinations.');
  const seen = new Set<string>();
  let quantity = 0, subtotalCents = 0;
  const items = input.map((line: CartLine) => {
    if (!line || typeof line !== 'object' || typeof line.productId !== 'string' || !Object.hasOwn(cpaRetail,line.productId)
      || typeof line.size !== 'string' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) throw Error('Invalid cart item.');
    const key = line.productId + ':' + line.size;
    const eachCents = cpaUnit(line.productId,line.size);
    if (!eachCents || seen.has(key)) throw Error('Invalid size or repeated cart line.');
    seen.add(key); quantity += line.quantity;
    if (line.quantity > maxPieces || quantity > maxPieces) throw Error('This cart allows up to 99 pieces.');
    subtotalCents += eachCents * line.quantity;
    const p = cpaCatalog[line.productId];
    return { productId: line.productId, size: line.size, quantity: line.quantity, eachCents,
      title: p.name + ' — ' + p.color, sku:p.sku, options:{ color:p.color } };
  }).sort((a,b)=> (a.productId+':'+a.size).localeCompare(b.productId+':'+b.size));
  return {items,quantity,subtotalCents,taxCents:cpaTax(subtotalCents),totalCents:subtotalCents+cpaTax(subtotalCents)};
}

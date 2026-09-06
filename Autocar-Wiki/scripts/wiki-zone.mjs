/** @param {{ type?: string; product_kind?: string }} data */
export function isProductZone(data) {
  return data.product_kind === 'brand' || data.product_kind === 'model';
}

/** @param {{ type?: string; product_kind?: string }} data */
export function getPageZone(data) {
  if (data.type === 'product' && isProductZone(data)) return 'product';
  return 'tech';
}

export const ZONE_LABELS = {
  product: '产品',
  tech: '技术',
};

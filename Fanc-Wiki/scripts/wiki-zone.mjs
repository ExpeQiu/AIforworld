/** @param {{ type?: string }} data */
export function isAssetZone(data) {
  return data.type === 'asset';
}

/** @param {{ type?: string }} data */
export function getPageZone(data) {
  if (isAssetZone(data)) return 'asset';
  return 'research';
}

export const ZONE_LABELS = {
  asset: '资产',
  research: '研究',
};

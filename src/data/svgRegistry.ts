// External SVGs retain their own definition namespace, and are cacheable independently.
// An eagerly discovered URL doesn't fetch or parse the image until it is displayed.
const urls = import.meta.glob('../assets/svg/*.svg', {
  query: '?url&no-inline', import: 'default', eager: true,
}) as Record<string, string>
const plates = new Map(Object.entries(urls).map(([file, url])=>[file.split('/').pop()!.slice(0,-4).toLowerCase(), url]))

export const getSvgUrl = (assetId?:string) => plates.get(assetId?.toLowerCase() ?? '')
export const hasSvgAsset = (assetId?:string) => Boolean(getSvgUrl(assetId))
export const listDiscoveredSvgIds = () => Array.from(plates.keys()).sort()

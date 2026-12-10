// Shrinks a logo picture on this device before it is sent (max 256 px, kept small for phones).
const SIZE = 256
const MAX = 190_000 // the server accepts up to 200 000 characters

export async function shrinkLogo(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please pick a picture (PNG or JPG).')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = () => fail(new Error('That picture could not be opened. Try a PNG or JPG.'))
      i.src = url
    })
    const scale = Math.min(1, SIZE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    // PNG keeps a see-through background; if it is too big, WebP is much smaller
    let data = canvas.toDataURL('image/png')
    if (data.length > MAX) data = canvas.toDataURL('image/webp', 0.85)
    if (data.length > MAX || !data.startsWith('data:image/')) data = canvas.toDataURL('image/jpeg', 0.8)
    if (data.length > MAX) throw new Error('That logo is too detailed. Try a simpler picture.')
    return data
  } finally {
    URL.revokeObjectURL(url)
  }
}

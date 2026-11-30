/** True for an uploaded image or any other full path, false for a built-in photograph's name. */
export const isImageUrl = (name: string) => /^(https?:\/\/|\/)/i.test(name)

/** Built-in photographs (in /public/images) come in two widths; an uploaded image is a single file. */
export const imageSrc = (name: string, width: 800 | 1600 = 800) =>
  isImageUrl(name) ? name : `/images/${name}-${width}.webp`

export const imageSrcSet = (name: string) =>
  isImageUrl(name) ? undefined : `${imageSrc(name, 800)} 800w, ${imageSrc(name, 1600)} 1600w`

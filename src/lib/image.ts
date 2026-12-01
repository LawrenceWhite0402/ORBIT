const MAX_BYTES = 2_500_000

export function readImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('请选择图片文件'))
  }
  if (file.size > MAX_BYTES) {
    return Promise.reject(new Error('图片请小于 2.5 MB，它会保存在这台浏览器里'))
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(file)
  })
}

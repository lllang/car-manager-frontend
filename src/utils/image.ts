/**
 * 图片工具函数
 */

/**
 * 获取完整的图片访问 URL
 * @param imagePath 图片相对路径
 * @returns 完整的图片 URL
 */
export function getImageUrl(imagePath: string | undefined | null): string {
  if (!imagePath) {
    return '';
  }

  // 如果已经是完整 URL，直接返回
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // 拼接为完整 URL（需要加上 /api 前缀）
  return `http://localhost:8081/api/files/${imagePath}`;
}

/**
 * 获取图片缩略图 URL（暂时返回原图）
 * @param imagePath 图片相对路径
 * @returns 缩略图 URL
 */
export function getThumbnailUrl(imagePath: string | undefined | null): string {
  return getImageUrl(imagePath);
}


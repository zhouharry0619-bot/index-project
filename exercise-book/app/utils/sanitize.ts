/**
 * XSS 防护工具函数
 * 对用户输入进行转义，防止 XSS 攻击
 */

/**
 * 转义 HTML 特殊字符
 */
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * 验证用户名是否安全
 * 只允许字母、数字、下划线和连字符
 */
export function isValidUsername(username: string): boolean {
  const safeUsernameRegex = /^[a-zA-Z0-9_-]+$/;
  return safeUsernameRegex.test(username);
}

/**
 * 获取安全的用户名显示（已转义）
 */
export function getSafeUsername(username: string): string {
  if (!isValidUsername(username)) {
    return 'InvalidUsername';
  }
  return escapeHtml(username);
}

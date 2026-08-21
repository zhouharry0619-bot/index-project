'use client';

import { escapeHtml } from '../utils/sanitize';

/**
 * 安全地显示文本，防止 XSS 攻击
 * 自动转义 HTML 特殊字符
 */
export function SafeText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={className} dangerouslySetInnerHTML={{ __html: escapeHtml(text) }} />
  );
}

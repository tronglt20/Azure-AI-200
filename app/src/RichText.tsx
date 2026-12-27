/** Hiện chữ thường, phần trong dấu ` thành <code>. */
export function RichText({ text }: { text: string }) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

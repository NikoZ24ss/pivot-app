export function stripLeadingVs(text: string) {
  return text.replace(/^\s*vs\.?\s+/i, '');
}

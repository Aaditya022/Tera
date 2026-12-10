export const TERA_BRANDING = {
  productName: 'Tera',
  productDisplayName: 'TERA',
  repoUrl: 'https://github.com/Aaditya022/Tera',
  issuesUrl: 'https://github.com/Aaditya022/Tera/issues',
  discussionsUrl: 'https://github.com/Aaditya022/Tera/discussions',
  docsBaseUrl: 'https://github.com/Aaditya022/Tera/blob/main/docs',
} as const;

export function teraDocUrl(relativePath: string): string {
  return `${TERA_BRANDING.docsBaseUrl}/${relativePath.replace(/^\/+/, '')}`;
}

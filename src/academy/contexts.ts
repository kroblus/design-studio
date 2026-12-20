const files = import.meta.glob('./contexts/*.ts', { eager: true, import: 'default' })
export const contexts: Record<string, [string, string][]> = Object.assign({}, ...Object.values(files))

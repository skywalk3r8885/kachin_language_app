/**
 * Lets plain `node` follow the extensionless relative imports TypeScript uses
 * (`./level-1` -> `./level-1.ts`). Needed only by the scripts in this folder;
 * Next.js resolves these itself.
 */
export async function resolve(specifier, context, next) {
  if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) {
    try {
      return await next(`${specifier}.ts`, context);
    } catch {
      // Fall through to the default resolution below.
    }
  }
  return next(specifier, context);
}

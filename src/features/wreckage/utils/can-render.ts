/**
 * Everything here is decoration, so it only runs where it's cheap and welcome.
 * Returns false for reduced motion, data saver, no WebGPU, or a CPU-emulated GPU.
 */
export const canRender = async () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return false;

  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (connection?.saveData) return false;

  const adapter = await navigator.gpu
    ?.requestAdapter({ powerPreference: "low-power" })
    .catch(() => null);

  return Boolean(adapter && !adapter.info.isFallbackAdapter);
};

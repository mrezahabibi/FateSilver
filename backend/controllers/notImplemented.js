/**
 * Explicit "not built yet" response for routes that are wired for shape
 * (so the frontend and route table are complete) but whose real
 * controller logic lands in a later phase. Deliberately never returns
 * fabricated/mock data — per project rules, an unbuilt feature must say
 * so clearly rather than pretend to work.
 */
export function notImplemented(phaseLabel) {
  return (_req, res) => {
    res.status(501).json({
      error: {
        code: 'NOT_IMPLEMENTED_YET',
        message: `این بخش هنوز پیاده‌سازی نشده است (${phaseLabel}).`,
      },
    });
  };
}

type Status = "loading" | "empty" | "error" | "ready"

export function CatalogStatus({ status, onRetry }: { status: Status; onRetry: () => void }) {
  if (status === "ready") return null
  return (
    <div className="catalog-status" role={status === "error" ? "alert" : "status"}>
      {status === "loading" ? "Loading tracks…" : status === "empty" ? "No playable tracks are available right now." : "Couldn’t load tracks right now."}
      {status !== "loading" && <button type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

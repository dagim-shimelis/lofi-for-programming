import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"

import { CatalogStatus } from "./catalog-status"

test("makes catalog loading visible without claiming tracks are ready", () => {
  const html = renderToStaticMarkup(<CatalogStatus status="loading" onRetry={() => {}} />)
  expect(html).toContain("Loading tracks")
  expect(html).toContain('role="status"')
})

test("explains when no licensed playable tracks remain", () => {
  const html = renderToStaticMarkup(<CatalogStatus status="empty" onRetry={() => {}} />)
  expect(html).toContain("No playable tracks")
  expect(html).toContain("Try again")
})

test("catalog failure offers a retry without exposing server details", () => {
  const html = renderToStaticMarkup(<CatalogStatus status="error" onRetry={() => {}} />)
  expect(html).toContain("Couldn’t load tracks")
  expect(html).toContain("Try again")
  expect(html).not.toContain("client_id")
})

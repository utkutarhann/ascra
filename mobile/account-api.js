// Bundled instead of the web client. Session credentials never enter the WebView.
export async function api(path, data) {
  const result = await window.Capacitor.Plugins.AscraAccount.action({ ...data, path })
  if (result.error) throw result
  return result
}

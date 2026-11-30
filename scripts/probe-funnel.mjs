import { createServer } from 'node:http'

const marker = /(?:^|[=;\s"])192\.0\.2\.14(?:$|[;\s"])/

function summarize(value) {
  const items = typeof value === 'string' ? value.split(',').map(item => item.trim()) : []
  return {
    entries: items.length,
    markerPositions: items.flatMap((item, index) => {
      return marker.test(item) ? [index + 1] : []
    }),
  }
}

createServer((request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'GET' || request.url !== '/') {
    response.writeHead(404).end()
    return
  }
  const peer = request.socket.remoteAddress
  const proto = request.headers['x-forwarded-proto']
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify({
    tcpLoopback: peer === '127.0.0.1' || peer === '::ffff:127.0.0.1' || peer === '::1',
    forwarded: summarize(request.headers.forwarded),
    xForwardedFor: summarize(request.headers['x-forwarded-for']),
    xForwardedProto: proto === 'http' || proto === 'https' ? proto : summarize(proto),
    xForwardedHostPresent: 'x-forwarded-host' in request.headers,
    tailscaleIdentityPresent: 'tailscale-user-login' in request.headers,
  }))
}).listen(18081, '127.0.0.1', () => {
  console.log('Diagnostico local em 127.0.0.1:18081. Encerre com Ctrl+C.')
})

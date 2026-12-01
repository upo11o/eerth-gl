import { networkInterfaces } from "os"
import { watch } from "fs"
import * as Bun from "bun"
import * as Esbuild from "esbuild"

const root_dir = import.meta.dir
const public_dir = root_dir + "/public"


//////// RELOAD STREAM
///////

const clients = new Set<ReadableStreamDefaultController>

const new_reload_stream = (): ReadableStream => {
  let ctrl: ReadableStreamDefaultController
  return new ReadableStream({
    start(controller) {
      clients.add(ctrl = controller)
    },
    cancel() {
      clients.delete(ctrl)
    },
  })
}

const CMD_RELOAD = new Uint8Array(1)

const send_reload = () => {
  for (const client of clients) {
    try {
      client.enqueue(CMD_RELOAD)
      client.close()
    } catch {}
  }
  clients.clear()
}


//////// WATCH PUBLIC, RELOAD ON UPDATE
///////

let reload_timer: Timer

watch(public_dir, { recursive: true }, (_, filename) => {
  if (!filename) return
  clearTimeout(reload_timer)
  reload_timer = setTimeout(send_reload, 100)
})


//////// SOURCE WATCH & BUILD
///////

const build = await Esbuild.context({
  entryPoints: [ "./public/index.ts" ],
  outfile:     "./public/index.js",

  bundle:    true,
  format:    "esm",
  platform:  "browser",
  sourcemap: "linked",

  loader: { ".glsl": "text" },
  alias:  { "eerth-gl": "./lib" },
})

await build.watch()


//////// GET HTML & INJECT RELOAD SCRIPT
///////

const reload_script = `<script>(${() =>
  fetch("/hmr")
    .then(res => res.body!.getReader().read())
    .then(_ => location.reload())
    .catch(_ => {})
})()</script>`

const reload_injecter = new HTMLRewriter().on("body", {
  element: (el) => void el.append(reload_script, { html: true }),
})

const get_html = async () => new Blob([
  reload_injecter.transform(await Bun.file(public_dir + "/index.html").text()),
], { type: "text/html" })


//////// SERVER
///////

const res_options: ResponseInit = {
  headers: {
    // enable shared memory
    "Cross-Origin-Opener-Policy":   "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",

    // reload only revalidates the document, subresources may come from heuristic cache
    "Cache-Control": "no-store",
  },
}

const init_server = (port: number) => Bun.serve({
  development: true,
  idleTimeout: 0,

  port,
  hostname: "0.0.0.0",

  tls: {
    cert: Bun.file(root_dir + "/https/cert"),
    key:  Bun.file(root_dir + "/https/key"),
  },

  fetch: async req => {
    const url = new URL(req.url)
    const path = url.pathname

    if (req.method === "GET") {
      if (path === "/" || path === "/index.html") {
        return new Response(await get_html(), res_options)
      }

      if (path === "/hmr") {
        return new Response(new_reload_stream())
      }

      const file = Bun.file(public_dir + path)

      if (await file.exists()) {
        return new Response(file, res_options)
      }
    }

    return new Response(null, { status: 404 })
  },
})

const serve = (port: number) => {
  try {
    return init_server(port)
  }
  // if port is taken retry with next one
  catch (err: any) {
    if (err?.code !== "EADDRINUSE" || port >= 9191) throw err
    return serve(port + 1)
  }
}

const server = serve(9091)


//////// PRINT LOCAL IPs
///////

Object.values(networkInterfaces())
  .flatMap(nets => nets ?? [])
  .filter(net => net.family === "IPv4" && !net.internal && !net.address.startsWith("169.254."))
  .map(net => `\x1b[${36 - +net.internal}mhttps://${net.address}:${server.port}\x1b[0m`)
  .concat([ `\x1b[35mhttps://localhost:${server.port}\x1b[0m` ])
  .forEach(address => console.log(address))

import { noop } from "../helpers/noop"
import { h } from "./h"
import { new_ui_pool, ui_pool_get, ui_pool_put, type UI_Pool } from "./pool"


let printer: HTMLDivElement
let lines_pool: UI_Pool<"pre">

let last_line: HTMLPreElement | null = null
let clear_btn: HTMLPreElement | null = null
let hide_btn:  HTMLPreElement | null = null
let show_btn:  HTMLPreElement | null = null
let fps_meter: HTMLPreElement | null = null

let pre_style = ""
let pre_diplay = ""
let lines: HTMLPreElement[] = []
let hidden = false

/** clears printer */
export const printer_clear = () => {
  clear_content()
  clear_btn?.remove()
  show_btn?.remove()
  hide_btn?.remove()
}

/** reveals printer's content stack and hides 'show' button */
export const printer_show_content = () => {
  hidden = false
  for (const pre of lines) {
    pre.style.display = pre_diplay
  }
  show_btn?.remove()
}

/** hides printer's content stack and 'hide' button */
export const printer_hide_content = () => {
  hidden = true
  for (const pre of lines) {
    pre.style.display = "none"
  }
  hide_btn?.remove()
}

/**
creates `div` holder of `pre` elements for each printed line and appends it to the container.

default printer style:
```css
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
```
default line style:
```css
  width: fit-content;
  font: 16px/20px monospace;
  text-wrap: wrap;
```
*/
export const init_printer = (
  parent = document.body,
  printer_style = "",
  line_style = "",
  capacity = 10,
): HTMLDivElement => {
  if (printer) return printer
  printer = h("div", { class: "eerth-printer", style: printer_style })

  pre_style = line_style
  lines_pool = new_ui_pool("pre", capacity, { class: "eerth-printer-line", style: line_style })
  pre_diplay = lines_pool.list[0].style.display

  const style_sheet = new CSSStyleSheet()
  style_sheet.insertRule("div.eerth-printer{position:absolute;top:0;left:0;display:flex;flex-direction:column;}")
  style_sheet.insertRule("pre.eerth-printer-line{width:fit-content;font:16px/20px monospace;text-wrap:wrap;}")
  style_sheet.insertRule("pre.eerth-printer-btn{cursor:pointer;}")
  document.adoptedStyleSheets.push(style_sheet)

  parent.appendChild(printer)
  return printer
}


/** appends empty line */
const add_el = () => {
  last_line = ui_pool_get(lines_pool)
  if (hidden) last_line.style.display = "none"
  lines.push(last_line)
  printer.appendChild(last_line)
}
/** clears printer's content stack */
const clear_content = () => {
  for (const pre of lines) {
    pre.textContent = ""
    pre.style.display = pre_diplay
    pre.remove()
  }
  ui_pool_put(lines_pool, ...lines)
  last_line = null
}

const get_btn_style = (style: string) => ({
  class: "eerth-printer-line eerth-printer-btn",
  style: pre_style + style,
})


/** appends button to printer's stack, that clears it, and returns button */
export const printer_append_clear_btn = (label = "clear", callback?: Function | null, style = ""): HTMLPreElement => {
  clear_btn ??= h("pre", get_btn_style(style))
  clear_btn.textContent = `[ ${label} ]`
  callback ??= noop
  clear_btn.onclick = () => { printer_clear(); callback() }
  printer.appendChild(clear_btn)
  return clear_btn
}
/** appends button to printer's stack, that shows content stack, and returns button */
export const printer_append_show_btn = (label = "show", callback?: Function | null, style = ""): HTMLPreElement => {
  show_btn ??= h("pre", get_btn_style(style))
  show_btn.textContent = `[ ${label} ]`
  callback ??= noop
  show_btn.onclick = () => { printer_show_content(); callback() }
  printer.appendChild(show_btn)
  return show_btn
}
/** appends button to printer's stack, that hides content stack, and returns button */
export const printer_append_hide_btn = (label = "hide", callback?: Function | null, style = ""): HTMLPreElement => {
  hide_btn ??= h("pre", get_btn_style(style))
  hide_btn.textContent = `[ ${label} ]`
  callback ??= noop
  hide_btn.onclick = () => { printer_hide_content(); callback() }
  printer.appendChild(hide_btn)
  return hide_btn
}


let frame_count = 0
let frame_last_update = 0
/** appends fps meter to printer's stack,  */
export const printer_append_fps_meter = (style = ""): HTMLPreElement => {
  if (fps_meter) return fps_meter
  fps_meter = h("pre", { class: "eerth-printer-line", style: pre_style + style })
  printer.appendChild(fps_meter)
  return fps_meter
}
export const printer_update_fps_meter = (time: number): void => {
  if (fps_meter && time - frame_last_update > 1000) {
    fps_meter.textContent = frame_count + " fps"
    frame_count = 0
    frame_last_update = time
  }
  frame_count++
}


/** prints data separated by a 'space' to the last printed line */
export const prints = (...data: unknown[]): void => {
  if (!last_line) add_el()
  last_line!.textContent += data.join(" ") + " "
}
/** clears printer's content stack, then appends new line, then prints data separated by a 'space' */
export const cprints = (...data: unknown[]): void => {
  clear_content()
  add_el()
  last_line!.textContent = data.join(" ") + " "
}


/** appends new line to printer's content stack per data element */
export const printn = (...data: unknown[]): void => {
  for (const line of data) {
    add_el()
    last_line!.textContent = line as string
  }
}
/** clears printer's content stack, then appends new line per data element */
export const cprintn = (...data: unknown[]): void => {
  clear_content()
  printn(...data)
}

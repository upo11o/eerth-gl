declare module "*.glsl" {
  const content: string
  export default content
}

type Prettify<T> = { [K in keyof T]: T[K]} & {}

type Tuple<T, N extends number, R extends T[] = []> = R["length"] extends N ? R : Tuple<T, N, [ T, ...R ]>

type TypedArray =
| Int8Array
| Uint8Array
| Uint8ClampedArray
| Int16Array
| Uint16Array
| Int32Array
| Uint32Array
| Float16Array
| Float32Array
| Float64Array

type NumberArray = number[] | TypedArray

interface WebGLTexture           { WebGLTexture:           unknown }
interface WebGLShader            { WebGLShader:            unknown }
interface WebGLProgram           { WebGLProgram:           unknown }
interface WebGLBuffer            { WebGLBuffer:            unknown }
interface WebGLFramebuffer       { WebGLFramebuffer:       unknown }
interface WebGLRenderbuffer      { WebGLRenderbuffer:      unknown }
interface WebGLUniformLocation   { WebGLUniformLocation:   unknown }
interface WebGLSampler           { WebGLSampler:           unknown }
interface WebGLQuery             { WebGLQuery:             unknown }
interface WebGLVertexArrayObject { WebGLVertexArrayObject: unknown }
interface WebGLSync              { WebGLSync:              unknown }
interface WebGLTransformFeedback { WebGLTransformFeedback: unknown }

interface WebGL2RenderingContextOverloads {

  texSubImage2D(
    target:  GLenum,
    level:   GLint,
    xoffset: GLint,
    yoffset: GLint,
    width:   GLsizei,
    height:  GLsizei,
    format:  GLenum,
    type:    GLenum,
    source:  TexImageSource | ArrayBufferView<ArrayBufferLike> | null
  ): void

  texImage2D(
    target:  GLenum,
    level:   GLint,
    xoffset: GLint,
    yoffset: GLint,
    width:   GLsizei,
    height:  GLsizei,
    format:  GLenum,
    type:    GLenum,
    source:  TexImageSource | ArrayBufferView<ArrayBufferLike> | null
  ): void
}

interface ReadonlyArray<T> {
  includes(searchElement: any, fromIndex?: number): boolean
}

interface Array<T> {
  includes(searchElement: any, fromIndex?: number): boolean
  indexOf(searchElement: any, fromIndex?: number): number
}

declare function parseInt(string: any, radix?: number | undefined): number

interface CustomListener {
  (evt: CustomEvent): void
}

declare function addEventListener<K extends keyof WindowEventMap>(type: K, listener: (this: Window, ev: WindowEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
declare function addEventListener(type: string, listener: EventListenerOrEventListenerObject | CustomListener, options?: boolean | AddEventListenerOptions): void;

interface Element {
  setAttribute(qualifiedName: string, value: any): void
}

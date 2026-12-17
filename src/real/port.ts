// ======================================================================
// A USB cable to a real board, through the browser (Web Serial: Chrome and Edge on a computer).
// ======================================================================

// the parts of Web Serial we use (TypeScript does not know them yet)
export type UsbPort = {
  readable: ReadableStream<Uint8Array> | null
  writable: WritableStream<Uint8Array> | null
  connected?: boolean
  open: (o: { baudRate: number; bufferSize?: number }) => Promise<void>
  close: () => Promise<void>
  setSignals: (s: { dataTerminalReady?: boolean; requestToSend?: boolean }) => Promise<void>
  getInfo: () => { usbVendorId?: number; usbProductId?: number }
}
export type UsbPorts = EventTarget & {
  getPorts: () => Promise<UsbPort[]>
  requestPort: (o: { filters: { usbVendorId: number }[] }) => Promise<UsbPort>
}

export const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

// An open line to the board: everything it says goes to onData.
export class Line {
  private port: UsbPort
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null
  private loop: Promise<void> = Promise.resolve()
  private closing = false
  onData: (bytes: Uint8Array) => void = () => {}
  onLost: () => void = () => {} // the cable was pulled out

  private constructor(port: UsbPort) {
    this.port = port
  }

  static async open(port: UsbPort, baudRate: number): Promise<Line> {
    await port.open({ baudRate, bufferSize: 16384 })
    const line = new Line(port)
    line.loop = line.listen()
    return line
  }

  private async listen() {
    // noise on the line (e.g. while the board restarts) ends one stream, and the port gives a new one
    while (this.port.readable && !this.closing) {
      this.reader = this.port.readable.getReader()
      try {
        for (;;) {
          const { value, done } = await this.reader.read()
          if (done) break
          if (value) this.onData(value)
        }
      } catch {
        await pause(1) // go on with the next stream, if there is one
      } finally {
        this.reader.releaseLock()
        this.reader = null
      }
    }
    if (!this.closing) this.onLost()
  }

  async write(bytes: number[] | Uint8Array) {
    if (!this.port.writable) throw new Error('lost')
    const w = this.port.writable.getWriter()
    try {
      await w.write(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))
    } finally {
      w.releaseLock()
    }
  }

  // press the board's RESET button over the cable: its program starts again
  async restart() {
    await this.port.setSignals({ dataTerminalReady: false, requestToSend: false })
    await pause(250)
    await this.port.setSignals({ dataTerminalReady: true, requestToSend: true })
    await pause(50)
  }

  async close() {
    this.closing = true
    await this.reader?.cancel().catch(() => {})
    await this.loop
    await this.port.close().catch(() => {}) // already gone when the cable was pulled out
  }
}

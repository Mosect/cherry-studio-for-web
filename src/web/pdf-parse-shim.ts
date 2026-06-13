// Browser-compatible pdf-parse via server API
// The actual PDF parsing is done server-side via POST /api/pdf/extract

interface PDFParseOptions {
  url?: string
  data?: string | Uint8Array | ArrayBuffer
  path?: string
}

interface PDFParseResult {
  text: string
}

export class PDFParse {
  private disposed = false
  private _input: string

  constructor(private _options: PDFParseOptions) {
    if (_options.url) {
      this._input = _options.url
    } else if (_options.path) {
      this._input = _options.path
    } else {
      this._input = ''
    }
  }

  async getText(): Promise<PDFParseResult> {
    if (this.disposed) throw new Error('PDFParse instance has been destroyed')
    const text = await window.serverApi.pdf.extract(this._input)
    return { text }
  }

  async destroy(): Promise<void> {
    this.disposed = true
  }
}

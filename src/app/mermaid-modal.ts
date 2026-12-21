import {Component, input, output} from '@angular/core'
import {VisuallyJsDefaultJSON} from '@visuallyjs/browser-ui'
import {exportMermaid, importMermaid} from './mermaid-codec.js'

@Component({
  selector: 'mermaid-modal',
  templateUrl: './mermaid-modal.html'
})
export class MermaidModal {
  open = false
  importing = false
  dataset = input.required<VisuallyJsDefaultJSON>()
  imported = output<VisuallyJsDefaultJSON>()
  source = ''
  exported = ''
  feedback = ''

  show() {
    this.refreshExport()
    this.source = this.exported
    this.feedback = ''
    this.importing = false
    this.open = true
  }

  refreshExport() {
    this.exported = exportMermaid(this.dataset())
  }

  async copy() {
    try {
      await navigator.clipboard.writeText(this.exported)
      this.feedback = 'Copied'
    } catch {
      this.feedback = 'Clipboard unavailable. Select the text and copy manually.'
    }
  }

  download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([this.exported], {type: 'text/plain;charset=utf-8'}))
    link.download = 'sankey.mmd'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  async load(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    try {
      this.source = await file.text()
      this.feedback = ''
    } catch {
      this.feedback = 'Unable to read the selected file.'
    }
    input.value = ''
  }

  apply() {
    const {data, warnings} = importMermaid(this.source)
    if (!data.edges.length) {
      this.feedback = 'No valid flows found in the Mermaid input.'
      return
    }
    this.imported.emit(data)
    this.open = warnings.length > 0
    this.feedback = warnings.slice(0, 3).join('; ')
  }
}

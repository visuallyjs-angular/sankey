import {Component, signal} from '@angular/core'
import {SankeyOptions, VisuallyJsDefaultJSON} from '@visuallyjs/browser-ui'
import {VisuallyJsModule} from '@visuallyjs/browser-ui-angular'
import {MermaidModal} from './mermaid-modal'

@Component({
  selector: 'app-root',
  imports: [VisuallyJsModule, MermaidModal],
  templateUrl: './app.html'
})
export class App {
  pivot = 'transitMode'
  dataset = signal<VisuallyJsDefaultJSON | null>(null)
  failed = signal(false)
  options: SankeyOptions = {
    linkColorStrategy: 'source-target',
    labelProperty: 'name',
    labels: {padding: 5, backgroundColor: '#FFFFFF56'},
    tooltipSuffix: 'units'
  }

  constructor() {
    fetch('/dataset.json').then(res => res.json())
      .then(data => this.dataset.set(data)).catch(() => this.failed.set(true))
  }
}

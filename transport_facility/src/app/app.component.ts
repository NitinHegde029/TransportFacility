import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Transport Facility Management';
  activeTab: 'add' | 'available' = 'add';

  /**
   * Switch between tabs
   */
  switchTab(tab: 'add' | 'available'): void {
    this.activeTab = tab;
  }

  /**
   * Check if a tab is active
   */
  isActiveTab(tab: 'add' | 'available'): boolean {
    return this.activeTab === tab;
  }
}

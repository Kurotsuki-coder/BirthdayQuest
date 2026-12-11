import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { QUEST_CONTENT } from '../data/quest-content';

const STORAGE_KEY = 'birthday-quest-ngoma-progress';
const SPENT_KEY = 'birthday-quest-ngoma-spent';

@Injectable({ providedIn: 'root' })
export class QuestService {
  readonly content = QUEST_CONTENT;
  private progress = this.load();
  private spent = Number(localStorage.getItem(SPENT_KEY) || 0);

  constructor(private http: HttpClient) {
    // The former first attraction was Duck Fishing. Clear only that legacy completion
    // once so the new Magic Cups game remains playable after updating the project.
    if (this.progress.includes('duck') && !this.progress.includes('cups')) {
      this.progress = this.progress.filter(id => id !== 'duck');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    }
  }

  private load(): string[] {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as string[]; }
    catch { return []; }
  }

  isDone(id: string): boolean { return this.progress.includes(id); }
  get completedCount(): number { return this.progress.length; }
  get earnedTickets(): number { return this.progress.length * 3; }
  get tickets(): number { return Math.max(0, this.earnedTickets - this.spent); }
  redeemAllTickets(): number {
    const amount = this.tickets;
    this.spent += amount;
    localStorage.setItem(SPENT_KEY, String(this.spent));
    return amount;
  }
  complete(id: string): void {
    if (!this.isDone(id)) {
      this.progress = [...this.progress, id];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    }
  }
  reset(): void {
    this.progress = [];
    localStorage.removeItem(STORAGE_KEY);
    this.spent = 0;
    localStorage.removeItem(SPENT_KEY);
  }
  checkApi() { return this.http.get('/api/health'); }
}

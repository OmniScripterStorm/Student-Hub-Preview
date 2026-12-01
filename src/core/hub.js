/** Unified non-UI facade ("backend" API) for any Student Hub UI layer. */

import * as state from './state.js';
import * as sync from './sync.js';
import * as search from './search.js';
import * as router from './router.js';

export class StudentHub {
  constructor() {
    this.manifest = null;
    this.offline = false;
    this.updatedShards = [];
  }

  async init() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
    const result = await sync.syncManifest();
    this.manifest = result.manifest;
    this.offline = result.offline;
    this.updatedShards = result.updatedShards;
    if (this.updatedShards.includes('searchIndex')) {
      search.resetSearchIndexCache();
    }
    return {
      grade: state.getSelectedGrade(),
      theme: state.getTheme(),
      offline: this.offline,
      updatedShards: this.updatedShards,
      manifest: this.manifest,
    };
  }

  getSSLG() {
    return sync.loadSSLG(this.manifest);
  }

  getGradeData(grade = state.getSelectedGrade()) {
    return sync.loadGrade(grade, this.manifest);
  }

  pinOffline(grade = state.getSelectedGrade()) {
    return sync.pinGradeOffline(grade, this.manifest);
  }

  search(query, opts = {}) {
    return search.searchHub(query, opts, this.manifest);
  }
}

export { state, router };

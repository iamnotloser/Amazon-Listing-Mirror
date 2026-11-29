/* 历史记录本地存储：只保存在当前浏览器 localStorage，不上传服务器。
 * 记录里刻意不包含 ASIN 列表、关键词等搜索条件，避免泄露搜索行为。
 * 注意：清除浏览器数据或更换浏览器后，这些记录不可恢复。 */
const HistoryStore = (() => {
  const KEY = 'alm_history_v1';

  function read() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      return {
        collections: Array.isArray(d && d.collections) ? d.collections : [],
        analyses: Array.isArray(d && d.analyses) ? d.analyses : [],
      };
    } catch (e) {
      return { collections: [], analyses: [] };
    }
  }

  function write(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 存储满或被禁用时静默失败 */ }
  }

  function sortDesc(arr) {
    return arr.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  }

  return {
    listCollections() { return sortDesc(read().collections); },
    listAnalyses() { return sortDesc(read().analyses); },

    addCollection(rec) {
      if (!rec || !rec.collection_id) return;
      const d = read();
      d.collections = d.collections.filter(x => x.collection_id !== rec.collection_id);
      d.collections.push(rec);
      write(d);
    },

    addAnalysis(rec) {
      if (!rec || !rec.analysis_id) return;
      const d = read();
      d.analyses = d.analyses.filter(x => x.analysis_id !== rec.analysis_id);
      d.analyses.push(rec);
      write(d);
    },

    /* 删除采集记录时，连同其下的评分记录一起移除 */
    removeCollection(id) {
      const d = read();
      d.collections = d.collections.filter(x => x.collection_id !== id);
      d.analyses = d.analyses.filter(x => x.collection_id !== id);
      write(d);
    },

    removeAnalysis(id) {
      const d = read();
      d.analyses = d.analyses.filter(x => x.analysis_id !== id);
      write(d);
    },
  };
})();

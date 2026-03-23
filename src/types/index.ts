export interface CatalistFormData {
  purpose: string; // 目的（Why/意思決定の出口）
  strategy: string; // 戦略（勝ち方の選択/やらないこと）
  tactics: string; // 作戦・戦術（施策の優先順位/業務設計）
  execution: string; // 実行・体制（WBS/RACI/リソース/リスク管理）
}

export interface FeedbackResult {
  content: string;
  timestamp: string;
}

# NewsAPI MCP Server

NewsAPIを使用して最新のニュース記事を取得するためのMCP（Model Context Protocol）サーバーです。

## 概要

このMCPサーバーは、Claudeが世界中の80,000以上のニュースソースから記事を検索・取得できるようにします。NewsAPIの強力な検索機能とMCPプロトコルを組み合わせることで、Claudeとの対話の中で自然にニュース情報を取得できます。

## 機能

このMCPサーバーは以下の3つのツールを提供します：

### 1. get_top_headlines - トップヘッドラインの取得

各国・各カテゴリの最新トップニュースを取得します。速報や注目のニュースをすばやくチェックしたい時に最適です。

**パラメータ:**
- `country` (オプション): 国コード（2文字のISO 3166-1コード）
  - 例: `us`（アメリカ）, `jp`（日本）, `gb`（イギリス）, `de`（ドイツ）, `fr`（フランス）
  - デフォルト: `us`
- `category` (オプション): ニュースカテゴリ
  - `business` - ビジネス・経済
  - `entertainment` - エンターテインメント
  - `general` - 一般ニュース
  - `health` - 健康・医療
  - `science` - 科学・技術研究
  - `sports` - スポーツ
  - `technology` - テクノロジー・IT
- `q` (オプション): 検索キーワード（記事のタイトルや本文から検索）
- `pageSize` (オプション): 取得する記事数（1〜100）
  - デフォルト: 10

**使用例:**
```
「日本のテクノロジーニュースを5件教えて」
「アメリカのビジネスニュースで"AI"に関するものを探して」
```

### 2. search_everything - 全記事から詳細検索

80,000以上のソースから過去の記事を含めて詳細に検索します。特定のトピックや期間を指定した調査に最適です。

**パラメータ:**
- `q` (必須): 検索クエリ
  - ANDやORなどの演算子も使用可能
  - 例: `"人工知能" OR "AI"`, `bitcoin AND (price OR value)`
- `from` (オプション): 検索開始日（ISO 8601形式: YYYY-MM-DD）
  - 例: `2025-01-01`
- `to` (オプション): 検索終了日（ISO 8601形式: YYYY-MM-DD）
  - 例: `2025-01-31`
- `language` (オプション): 言語コード（2文字のISO 639-1コード）
  - 例: `en`（英語）, `ja`（日本語）, `es`（スペイン語）, `zh`（中国語）
- `sortBy` (オプション): ソート順
  - `relevancy` - 関連性（デフォルト）
  - `popularity` - 人気度
  - `publishedAt` - 公開日時
- `pageSize` (オプション): 取得する記事数（1〜100）
  - デフォルト: 10

**使用例:**
```
「2025年1月の"量子コンピュータ"に関する英語記事を人気順で10件探して」
「先週の"気候変動"に関する日本語記事を教えて」
```

### 3. get_sources - ニュースソース一覧の取得

利用可能なニュースソース（新聞社、メディア、ブログなど）の情報を取得します。

**パラメータ:**
- `category` (オプション): カテゴリでフィルタ（上記カテゴリと同じ）
- `language` (オプション): 言語コードでフィルタ
- `country` (オプション): 国コードでフィルタ

**使用例:**
```
「日本のテクノロジーメディアのリストを教えて」
「英語のビジネスニュースソースを教えて」
```

## セットアップ

### ステップ1: NewsAPI APIキーの取得

1. [NewsAPI公式サイト](https://newsapi.org/register)にアクセス
2. メールアドレスを入力してアカウントを作成
3. 登録完了後、APIキーが表示されます（このキーは後で使用します）

**料金プラン:**
- **Developer（無料）**: 1日100リクエスト、開発環境のみ
- **Business**: 月額$449、1日250,000リクエスト
- **Enterprise**: カスタム料金、無制限リクエスト

開発・学習目的であれば無料プランで十分です。

### ステップ2: プロジェクトのクローンまたはダウンロード

このプロジェクトを任意のディレクトリに配置します。

### ステップ3: 依存関係のインストール

プロジェクトディレクトリで以下を実行：

```bash
npm install
```

これにより、以下のパッケージがインストールされます：
- `@modelcontextprotocol/sdk` - MCPサーバーの実装に必要
- `axios` - NewsAPI へのHTTPリクエストに使用

### ステップ4: APIキーの設定（オプション）

環境変数ファイルを使用する場合：

```bash
cp .env.example .env
```

`.env`ファイルを編集してAPIキーを設定：

```env
NEWSAPI_KEY=ここにあなたのAPIキーを入力
```

**注意:** Claude CodeやClaude Desktopで使用する場合、この手順は省略できます（後述の設定でAPIキーを指定します）。

## 使い方

### Claude Codeでの使用（推奨）

#### 方法1: コマンドラインで設定

プロジェクトディレクトリで以下のコマンドを実行：

```bash
claude mcp add --transport stdio newsapi \
  --env NEWSAPI_KEY=あなたのAPIキー \
  -- node /絶対パス/to/newsapi-mcp-server/index.js
```

**パスの確認方法:**
```bash
pwd  # 現在のディレクトリの絶対パスを表示
```

#### 接続確認

```bash
claude mcp list
```

`newsapi` の横に ✓ マークが表示されれば成功です。

#### 使用開始

新しいClaude Codeセッションを起動：

```bash
claude
```

Claudeに以下のように話しかけてみてください：

```
日本の最新ニュースを5件教えて
```

```
AIに関する記事を英語で検索して、要約してください
```

```
昨日のテクノロジー関連のニュースで面白いものはある？
```

### Claude Desktopでの使用

Claude Desktopの設定ファイルを編集します。

**設定ファイルの場所:**
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

以下の設定を追加：

```json
{
  "mcpServers": {
    "newsapi": {
      "command": "node",
      "args": ["/絶対パス/to/newsapi-mcp-server/index.js"],
      "env": {
        "NEWSAPI_KEY": "あなたのAPIキー"
      }
    }
  }
}
```

**重要:** パスは必ず絶対パスで指定してください。

設定後、Claude Desktopを再起動すると、NewsAPI MCPサーバーが利用可能になります。

## 実際の使用例

### 例1: 日本の最新ニュース

**あなた:**
```
日本のトップニュースを3件教えてください
```

**Claude（内部でget_top_headlinesツールを使用）:**
```
日本の最新ニュースをお伝えします：

1. 【タイトル】東京で新技術イベント開催
   【概要】最新のAI技術が展示される...
   【ソース】TechCrunch Japan
   【URL】https://...

2. ...
```

### 例2: 特定トピックの調査

**あなた:**
```
2025年1月の"量子コンピュータ"に関する記事を英語で5件探して、
それぞれの主要なポイントをまとめてください
```

**Claude（内部でsearch_everythingツールを使用）:**
```
2025年1月の量子コンピュータ関連記事を検索しました：

1. 【タイトル】Google Achieves Quantum Supremacy Milestone
   【要点】
   - Googleが新しい量子プロセッサを発表
   - 古典コンピュータの10億倍高速
   ...
```

### 例3: ニュースソースの調査

**あなた:**
```
日本語で読めるテクノロジーメディアのリストを教えて
```

**Claude（内部でget_sourcesツールを使用）:**
```
日本語のテクノロジーメディア一覧：

1. TechCrunch Japan
2. ITmedia
3. CNET Japan
...
```

## 制限事項

### 無料プラン（Developer）の制限

- **リクエスト数**: 1日100リクエストまで
- **記事の取得期間**: 過去1ヶ月分の記事のみ
- **利用環境**: 開発環境のみ（商用利用不可）
- **レート制限**: 同時リクエスト数に制限あり
- **古い記事**: search_everythingで古い記事を検索する際、無料プランでは制限あり

### その他の注意事項

- 一部の記事は要約のみで本文が取得できない場合があります
- ニュースソースによっては更新頻度が異なります
- APIキーは公開しないよう注意してください（.gitignoreに.envが含まれていることを確認）

詳細は[NewsAPI公式ドキュメント](https://newsapi.org/docs)を参照してください。

## トラブルシューティング

### MCPサーバーに接続できない

**症状:** `claude mcp list` で ✗ Failed to connect と表示される

**解決方法:**

1. パスが正しいか確認
   ```bash
   # ファイルが存在するか確認
   ls /絶対パス/to/newsapi-mcp-server/index.js
   ```

2. Node.jsがインストールされているか確認
   ```bash
   node --version
   ```

3. 設定ファイルを確認
   ```bash
   cat ~/.claude.json | grep -A 10 newsapi
   ```

4. 手動でサーバーを起動してみる
   ```bash
   NEWSAPI_KEY=your_key node index.js
   ```

### "NEWSAPI_KEY環境変数が設定されていません" エラー

**原因:** APIキーが設定されていない、または設定方法が間違っている

**解決方法:**

1. `claude mcp add` コマンドで `--env NEWSAPI_KEY=...` を指定したか確認
2. 設定ファイル（~/.claude.json）でAPIキーが正しく設定されているか確認
3. APIキーに余計なスペースや引用符が含まれていないか確認

### "401 Unauthorized" エラー

**原因:** APIキーが無効または期限切れ

**解決方法:**

1. [NewsAPI Dashboard](https://newsapi.org/account)でAPIキーを確認
2. 新しいAPIキーを発行して再設定

### 記事が取得できない

**原因:** 検索条件が厳しすぎる、またはリクエスト上限に達した

**解決方法:**

1. 検索キーワードを変更してみる
2. 日付範囲を広げてみる
3. 1日のリクエスト数を確認（無料プランは100リクエスト/日）

## よくある質問（FAQ）

### Q1: 日本語の記事は取得できますか？

**A:** はい、可能です。`language: "ja"` を指定するか、`country: "jp"` で日本のニュースソースから取得できます。ただし、日本語の記事数は英語と比べて少ない場合があります。

### Q2: リアルタイムのニュースは取得できますか？

**A:** NewsAPIは数分〜数十分の遅延があります。完全なリアルタイムではありませんが、最新のニュースはget_top_headlinesで取得できます。

### Q3: 特定のメディア（例: BBC、CNN）だけから記事を取得できますか？

**A:** はい。search_everythingツールでは `sources` パラメータを指定できます（コード側での実装が必要）。または、get_sourcesで目的のソースIDを確認して、検索条件に含めることができます。

### Q4: 記事の本文全体を取得できますか？

**A:** NewsAPIは記事の要約（description）とURLを提供します。本文全体を取得するには、返されたURLにアクセスする必要があります。

### Q5: 商用利用は可能ですか？

**A:** 無料プランは開発環境のみです。商用利用にはBusinessプラン以上が必要です。詳細は[NewsAPI料金ページ](https://newsapi.org/pricing)を参照してください。

### Q6: 複数のMCPサーバーを同時に使用できますか？

**A:** はい、Claude CodeとClaude Desktopは複数のMCPサーバーを同時にサポートしています。他のMCPサーバーと併用可能です。

### Q7: APIキーのセキュリティは大丈夫ですか？

**A:** APIキーは以下の方法で保護されています：
- `.gitignore`で`.env`ファイルを除外
- 設定ファイル（~/.claude.json）はローカルにのみ保存
- ただし、APIキーをコードに直接書き込まないよう注意してください

## プロジェクト構成

```
newsapi-mcp-server/
├── index.js              # MCPサーバーのメインコード
├── package.json          # プロジェクト設定と依存関係
├── package-lock.json     # 依存関係のロックファイル
├── .env.example          # 環境変数のテンプレート
├── .gitignore            # Git除外設定
├── README.md             # このファイル
└── node_modules/         # インストールされたパッケージ
```

## 開発・カスタマイズ

### 新しいツールの追加

`index.js`の`setupHandlers()`メソッドでツールを追加できます：

```javascript
{
  name: 'your_new_tool',
  description: 'ツールの説明',
  inputSchema: {
    // パラメータ定義
  }
}
```

### デバッグモード

サーバーのログを確認したい場合：

```javascript
console.error('デバッグ情報:', data);
```

stdioトランスポートでは、`console.error`を使用してログを出力します（stdoutはMCP通信に使用されるため）。

## 参考リンク

- [NewsAPI公式サイト](https://newsapi.org/)
- [NewsAPI ドキュメント](https://newsapi.org/docs)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)
- [Claude Code ドキュメント](https://docs.claude.com/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## ライセンス

MIT

## 貢献

プルリクエストや Issue は歓迎します！

## サポート

問題が発生した場合は、以下を確認してください：
1. このREADMEのトラブルシューティングセクション
2. NewsAPI公式ドキュメント
3. Claude Code公式ドキュメント

それでも解決しない場合は、Issueを作成してください。

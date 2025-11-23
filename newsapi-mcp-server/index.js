#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';

const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const NEWSAPI_BASE_URL = 'https://newsapi.org/v2';

class NewsAPIServer {
  constructor() {
    this.server = new Server(
      {
        name: 'newsapi-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
    this.setupErrorHandling();
  }

  setupErrorHandling() {
    this.server.onerror = (error) => {
      console.error('[MCPエラー]', error);
    };

    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  setupHandlers() {
    // ツールのリスト定義
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'get_top_headlines',
          description: 'NewsAPIからトップヘッドラインを取得します。国、カテゴリ、または検索クエリでフィルタリングできます。',
          inputSchema: {
            type: 'object',
            properties: {
              country: {
                type: 'string',
                description: '国コード（例: us, jp, gb）。デフォルトは us です。',
              },
              category: {
                type: 'string',
                description: 'カテゴリ: business（ビジネス）, entertainment（エンタメ）, general（一般）, health（健康）, science（科学）, sports（スポーツ）, technology（テクノロジー）',
                enum: ['business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'],
              },
              q: {
                type: 'string',
                description: '検索クエリキーワード',
              },
              pageSize: {
                type: 'number',
                description: '取得する記事の数（最大100件）',
              },
            },
          },
        },
        {
          name: 'search_everything',
          description: '80,000以上のソースから数百万の記事を検索します。トップヘッドラインよりも強力な検索機能です。',
          inputSchema: {
            type: 'object',
            properties: {
              q: {
                type: 'string',
                description: '検索クエリ（必須）',
              },
              from: {
                type: 'string',
                description: '検索開始日（ISO 8601形式: YYYY-MM-DD）',
              },
              to: {
                type: 'string',
                description: '検索終了日（ISO 8601形式: YYYY-MM-DD）',
              },
              language: {
                type: 'string',
                description: '言語コード（例: en, ja）',
              },
              sortBy: {
                type: 'string',
                description: 'ソート順: relevancy（関連性）, popularity（人気）, publishedAt（公開日時）',
                enum: ['relevancy', 'popularity', 'publishedAt'],
              },
              pageSize: {
                type: 'number',
                description: '取得する記事の数（最大100件）',
              },
            },
            required: ['q'],
          },
        },
        {
          name: 'get_sources',
          description: 'NewsAPIで利用可能なニュースソースのリストを取得します。',
          inputSchema: {
            type: 'object',
            properties: {
              category: {
                type: 'string',
                description: 'カテゴリでフィルタリング',
                enum: ['business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'],
              },
              language: {
                type: 'string',
                description: '言語コードでフィルタリング（例: en, ja）',
              },
              country: {
                type: 'string',
                description: '国コードでフィルタリング（例: us, jp, gb）',
              },
            },
          },
        },
      ],
    }));

    // ツールの実行ハンドラー
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (!NEWSAPI_KEY) {
        return {
          content: [
            {
              type: 'text',
              text: 'エラー: NEWSAPI_KEY環境変数が設定されていません。https://newsapi.org/register からAPIキーを取得してください。',
            },
          ],
        };
      }

      try {
        switch (request.params.name) {
          case 'get_top_headlines':
            return await this.getTopHeadlines(request.params.arguments);
          case 'search_everything':
            return await this.searchEverything(request.params.arguments);
          case 'get_sources':
            return await this.getSources(request.params.arguments);
          default:
            throw new Error(`不明なツール: ${request.params.name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `エラー: ${error.message}`,
            },
          ],
        };
      }
    });
  }

  async getTopHeadlines(args) {
    const params = {
      apiKey: NEWSAPI_KEY,
      country: args.country || 'us',
      pageSize: args.pageSize || 10,
    };

    if (args.category) params.category = args.category;
    if (args.q) params.q = args.q;

    const response = await axios.get(`${NEWSAPI_BASE_URL}/top-headlines`, { params });

    if (response.data.status === 'error') {
      throw new Error(response.data.message);
    }

    const articles = response.data.articles.map((article) => ({
      title: article.title,
      description: article.description,
      url: article.url,
      source: article.source.name,
      publishedAt: article.publishedAt,
      author: article.author,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            totalResults: response.data.totalResults,
            articles,
          }, null, 2),
        },
      ],
    };
  }

  async searchEverything(args) {
    const params = {
      apiKey: NEWSAPI_KEY,
      q: args.q,
      pageSize: args.pageSize || 10,
    };

    if (args.from) params.from = args.from;
    if (args.to) params.to = args.to;
    if (args.language) params.language = args.language;
    if (args.sortBy) params.sortBy = args.sortBy;

    const response = await axios.get(`${NEWSAPI_BASE_URL}/everything`, { params });

    if (response.data.status === 'error') {
      throw new Error(response.data.message);
    }

    const articles = response.data.articles.map((article) => ({
      title: article.title,
      description: article.description,
      url: article.url,
      source: article.source.name,
      publishedAt: article.publishedAt,
      author: article.author,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            totalResults: response.data.totalResults,
            articles,
          }, null, 2),
        },
      ],
    };
  }

  async getSources(args) {
    const params = {
      apiKey: NEWSAPI_KEY,
    };

    if (args.category) params.category = args.category;
    if (args.language) params.language = args.language;
    if (args.country) params.country = args.country;

    const response = await axios.get(`${NEWSAPI_BASE_URL}/top-headlines/sources`, { params });

    if (response.data.status === 'error') {
      throw new Error(response.data.message);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data.sources, null, 2),
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('NewsAPI MCPサーバーがstdioで起動しました');
  }
}

const server = new NewsAPIServer();
server.run().catch(console.error);

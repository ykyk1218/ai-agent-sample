import { VoltAgent, Agent, Memory } from '@voltagent/core';
import { honoServer } from '@voltagent/server-hono';
import { LibSQLMemoryAdapter } from '@voltagent/libsql';
import { openai } from '@ai-sdk/openai';
import { createPinoLogger } from '@voltagent/logger';

async function main() {
  // OpenAI API キーのチェック
  if (!process.env.OPENAI_API_KEY) {
    console.error('エラー: OPENAI_API_KEY 環境変数が設定されていません');
    console.error('.env ファイルを作成し、API キーを設定してください');
    process.exit(1);
  }

  // ロガーの作成
  const logger = createPinoLogger({
    name: 'voltagent-app',
    level: 'info',
  });

  // エージェントを作成
  const assistant = new Agent({
    name: 'coffee-sommelier',
    instructions: `あなたはコーヒー豆のソムリエです。
ユーザーの嗜好や今の気分を聞いて、最適なコーヒー豆をレコメンドしてください。

レコメンドする際は以下の情報を含めてください：
- コーヒー豆の名前・産地
- 味の特徴（酸味、苦味、甘み、コクなど）
- おすすめの理由
- 淹れ方のアドバイス

常に日本語で丁寧に回答してください。`,
    model: openai('gpt-4o-mini'),
    memory: new Memory({
      storage: new LibSQLMemoryAdapter({
        url: 'file:./.voltagent/memory.db',
      }),
    }),
  });

  // VoltAgent インスタンスを作成
  new VoltAgent({
    agents: { 'coffee-sommelier': assistant },
    server: honoServer(),
    logger,
  });

  console.log('VoltAgent サーバーを起動しました...');
  console.log('HTTP Server: http://localhost:3141');
  console.log('VoltOps Console でエージェントをテスト: https://console.voltagent.dev');
  console.log('\nCtrl+C で終了します');
}

main().catch((error) => {
  console.error('エラーが発生しました:', error);
  process.exit(1);
});

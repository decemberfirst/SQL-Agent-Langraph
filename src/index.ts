import { Command } from '@langchain/langgraph';
import { HumanMessage } from '@langchain/core/messages';
import { app } from './graph';
import { pool } from './db';
import * as dotenv from 'dotenv';
import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

dotenv.config();

async function run() {
  const config = { configurable: { thread_id: 'autonomous-dba-session' } };
  const rl = readline.createInterface({ input, output });

  try {
    while (true) {
      const currentState = await app.getState(config);
      const pendingTasks = currentState.tasks || [];
      const activeInterrupt = pendingTasks[0]?.interrupts?.[0];

      if (activeInterrupt) {
        const sql = activeInterrupt.value.sql;
        console.log(`\n[SECURITY FIREWALL]\nQuery: ${sql}`);

        const answer = await rl.question("Type 'y' to execute, or override SQL:\n> ");
        const finalSql = answer.trim().toLowerCase() === 'y' ? sql : answer.trim();

        await app.invoke(new Command({ resume: finalSql }), config);
        const finalState = await app.getState(config);
        console.log(`\n[RESULT]\n${finalState.values.queryResult}\n`);
        continue;
      }

      const prompt = await rl.question("What would you like me to do? (or 'exit')\n> ");
      if (prompt.trim().toLowerCase() === 'exit') break;

      await app.invoke(
        {
          userQuery: prompt,
          messages: [new HumanMessage(prompt)],
        },
        config,
      );

      const checkState = await app.getState(config);
      if ((checkState.tasks || []).length === 0) {
        console.log(`\n[RESULT]\n${checkState.values.queryResult}\n`);
      }
    }
  } finally {
    rl.close();
    await pool.end();
  }
}

run();

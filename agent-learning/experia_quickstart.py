import asyncio
from experia import Memory, SQLiteStore, SimpleHeuristicEvaluator, Learner
from experia.memory.models import MemoryType

async def main():
    print("=== Experia (学習・失敗からの教訓抽出) 動作テスト ===")

    store = SQLiteStore()
    await store.initialize()
    evaluator = SimpleHeuristicEvaluator()
    learner = Learner(store=store, evaluator=evaluator)

    # 1. タスク失敗を記録 (エージェントの失敗経験)
    exp = await learner.record(
        task="Fetch user investment portfolio",
        action="Run query: SELECT * FROM portfolios WHERE user_id = 'test'",
        result="FAILED: Database connection PoolExhaustedError"
    )
    print("✓ 失敗経験を記録しました")
    await learner.flush()

    # 2. 成功（ルール追加後）を記録
    exp2 = await learner.record(
        task="Fetch user investment portfolio",
        action="Use exponential backoff retry on DB pool error",
        result="SUCCESS"
    )
    print("✓ 改善後の成功経験を記録しました")
    await learner.flush()

    # 3. 過去の失敗に基づく教訓の検索
    memory_records = await store.search_memories(query="DB connection")
    print(f"\n[検索結果: 次回タスク実行時にエージェントへ注入する記憶]")
    for mem in memory_records:
        print(f"- タスク: {mem.agent_role} | content: {mem.content[:60]}... | importance: {mem.importance}")

    await learner.aclose()

if __name__ == "__main__":
    asyncio.run(main())
